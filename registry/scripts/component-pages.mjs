// The data behind the component pages on registry.voisdesign.com (/components/<name>/). scripts/build-site.mjs renders
// them. Every page is built from files that already exist, so nothing on it is typed by hand and nothing can go stale:
//   registry.json                      name, summary, install command, source link
//   harness/src/stories                the live demo and its open states (harness/build.mjs, storyList())
//   ../vois-components/behaviors/*.json the behavior card: purpose, rules, notFor, anatomy, mistakes
//   vois/tokens/*.css                  the tokens the component's own files reference, with their light and dark values
//   a11y-baseline.json                 the known limits of the rendered accessibility check, per page
// pageModels() is pure, so the test can feed it small inputs. It returns problems instead of throwing, and the build
// fails on any problem.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const GROUPS = [
  { id: "interaction", title: "Interaction" },
  { id: "keyboard", title: "Keyboard" },
  { id: "focus", title: "Focus" },
  { id: "state", title: "State" },
  { id: "accessibility", title: "Accessibility" },
];

/** The card's support tag, in plain words for the page. */
export const SUPPORT = {
  native: "Built in",
  differs: "Works differently from the library",
  supply: "You add this",
  decide: "Your call",
  unchecked: "Not checked yet",
};

/**
 * Cards with no registry component yet, and why. Such a card gets no page. Once its component is in registry.json it
 * gets a page whether or not it is still listed here, so an entry can't hide a page.
 */
export const CARDS_WITHOUT_COMPONENT = {};

/**
 * The harness page a component's demo comes from, where the story with the component's own name is not it. Field has
 * no page of its own: the Input page shows it with a label, hint and error.
 */
export const PRIMARY_STORY = { "vois-field": "input" };

const COLOR_PREFIXES = ["action-", "text-", "bg-", "border-", "base-", "elevation-", "icon-", "status-", "chart-"];

/**
 * A token file's text without comments and without its `@media (prefers-contrast: more) { :root { ... } }` block: the
 * pages list the normal light and dark values. Only that exact shape is dropped, so any other @media block still fails.
 */
const plainText = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@media \(prefers-contrast: more\)\s*\{\s*:root\s*\{[^{}]*\}\s*\}/g, "")
  // The size-scaled shape roles (DS-SHAPE-010). The table shows their fallback, the base radius.
  .replace(/@supports \(width: calc\(1px \* tan\(atan2\(1px, 1px\)\)\)\)\s*\{\s*:root\s*\{[^{}]*\}\s*\}/g, "")
  // The chart series colors sit in `:root:root` and `.dark.dark`, to outrank shadcn's (build-tokens.mjs). They read as plain
  // light and dark. A block with any other token in it keeps its selector, and so still fails.
  .replace(/(:root|\.dark)\1(\s*\{(?:\s*--chart-[1-8]\s*:[^;{}]*;)+\s*\})/g, "$1$2");

/** Custom properties set in `selector { ... }` blocks of a CSS file. Comments are removed first. */
export function declarations(css, selector) {
  const out = new Map();
  const text = plainText(css);
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const block of text.matchAll(new RegExp(`(?:^|[\\s,}])${esc}\\s*\\{([^}]*)\\}`, "g"))) {
    for (const [, name, value] of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out.set(name, value.trim());
  }
  return out;
}

/** Follows var(--x) through `table` (and `fallback`) until it reaches a plain value. A loop or a missing name stops there. */
export function resolve(value, table, fallback = new Map(), seen = new Set()) {
  const m = /^var\((--[\w-]+)\)$/.exec(value);
  if (!m || seen.has(m[1])) return value;
  const next = table.get(m[1]) ?? fallback.get(m[1]);
  if (next === undefined) return value;
  return resolve(next, table, fallback, new Set([...seen, m[1]]));
}

/**
 * Problems with the shape of the token files: the table reads plain `:root` and `.dark` blocks only, so any other
 * block (a selector list, `.dark.dark`, a block inside @media) would be skipped or misread. It must fail instead.
 */
export function tokenFileProblems(files) {
  const out = [];
  for (const { name, css } of files) {
    const text = plainText(css);
    for (const m of text.matchAll(/([^{}]*)\{/g)) {
      const selector = m[1].trim();
      if (selector !== ":root" && selector !== ".dark") out.push(`${name}: the block "${selector}" is not plain :root or .dark, so the component pages can't read its tokens`);
    }
  }
  return out;
}

/** The token table: name -> { file, light, dark }. `files` is [{ name, css }]. */
export function tokenTable(files) {
  const root = new Map();
  const dark = new Map();
  const fileOf = new Map();
  for (const { name, css } of files) {
    for (const [k, v] of declarations(css, ":root")) { root.set(k, v); fileOf.set(k, name); }
    for (const [k, v] of declarations(css, ".dark")) dark.set(k, v);
  }
  const table = new Map();
  for (const [k, v] of root) {
    const light = resolve(v, root);
    const darkValue = resolve(dark.get(k) ?? v, dark, root);
    table.set(k, { file: fileOf.get(k), light, dark: darkValue });
  }
  return table;
}

function tokenGroup(name, file) {
  if (/motion/.test(file)) return "Motion";
  if (/shape/.test(file)) return "Shape";
  if (COLOR_PREFIXES.some((p) => name.startsWith(`--${p}`))) return "Color";
  return "Size and type";
}

/** The plain words for a baseline check id. */
export function checkName(check) {
  if (check === "focus-visible") return "Focus ring";
  if (check.startsWith("axe:")) return `${check.slice(4).replace(/-/g, " ")} (axe)`;
  return check;
}

/**
 * One model per registry:ui item.
 *   registry: registry.json
 *   stories:  [{ id, title, items, states }] from storyList()
 *   cards:    [{ file, card }]
 *   tokens:   tokenTable(), and tokenProblems: tokenFileProblems() for the same files
 *   sources:  item name -> the text of its .ts/.tsx files, joined
 *   baseline: a11y-baseline.json
 */
export function pageModels({ registry, stories, cards, tokens, tokenProblems = [], sources, baseline, withoutComponent = CARDS_WITHOUT_COMPONENT }) {
  const problems = [...tokenProblems];
  const ui = registry.items.filter((i) => i.type === "registry:ui");
  const uiNames = new Set(ui.map((i) => i.name));
  const cardById = new Map();
  for (const { file, card } of cards) {
    if (!card || typeof card.id !== "string") { problems.push(`${file}: a card has no id`); continue; }
    if (cardById.has(card.id)) problems.push(`${file}: duplicate card id ${card.id}`);
    cardById.set(card.id, card);
    // Every card is checked here, also one whose page fails for another reason, so no problem hides behind another.
    for (const b of [...(card.behaviors ?? []), ...(card.mistakes ?? [])]) {
      if (b.group !== "mistake" && !GROUPS.some((g) => g.id === b.group)) problems.push(`card ${card.id}: ${b.id} has group ${JSON.stringify(b.group)}, which the page has no section for`);
      if (!Object.hasOwn(SUPPORT, b.support)) problems.push(`card ${card.id}: ${b.id} has support ${JSON.stringify(b.support)}, which the page has no words for`);
    }
    if (!uiNames.has(`vois-${card.id}`) && !Object.hasOwn(withoutComponent, card.id)) {
      problems.push(`card ${card.id} has no registry component vois-${card.id}. Add the component, or list the card in CARDS_WITHOUT_COMPONENT with the reason`);
    }
  }

  const known = (baseline?.known ?? []).map((k) => k.split("|"));
  const pages = [];
  for (const item of ui) {
    const slug = item.name.replace(/^vois-/, "");
    const preferred = PRIMARY_STORY[item.name];
    if (preferred && !stories.some((s) => s.id === preferred && s.items.includes(item.name))) problems.push(`PRIMARY_STORY names ${preferred} for ${item.name}, but that harness page does not show it`);
    const story =
      stories.find((s) => s.id === preferred && s.items.includes(item.name)) ??
      stories.find((s) => s.id === slug && s.items.includes(item.name)) ??
      stories.find((s) => s.items.includes(item.name));
    if (!story) { problems.push(`${item.name} is on no harness page, so its component page has no demo`); continue; }
    const card = cardById.get(slug) ?? null;

    let groups = [];
    let mistakes = [];
    if (card) {
      const lines = [...(card.behaviors ?? []), ...(card.mistakes ?? [])];
      const seen = new Set();
      const unique = lines
        .filter((b) => (seen.has(b.id) ? false : (seen.add(b.id), true)))
        .map((b) => ({ id: b.id, group: b.group, text: b.text, note: b.note ?? null, support: SUPPORT[b.support] ?? b.support }));
      groups = GROUPS.map((g) => ({ ...g, lines: unique.filter((b) => b.group === g.id) })).filter((g) => g.lines.length);
      mistakes = unique.filter((b) => b.group === "mistake");
    }

    const used = [...new Set([...(sources.get(item.name) ?? "").matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))].filter((n) => tokens.has(n)).sort();
    const tokenGroups = {};
    for (const name of used) {
      const t = tokens.get(name);
      const group = tokenGroup(name, t.file);
      (tokenGroups[group] ??= []).push({ name, light: t.light, dark: t.dark });
    }

    // Baseline keys are check|page|state|viewport. One row per check and state, both viewports together.
    const limits = [];
    for (const [check, page, state] of known) {
      // The demo page, and any other harness page whose main subject is this item: card-disabled is a Card page,
      // step-slider a Slider page. A page that only uses the item (Select uses Field) keeps its limits to itself.
      if (page !== story.id && !stories.some((s) => s.id === page && s.items[0] === item.name)) continue;
      const row = { check: checkName(check), page, state: state === "default" ? null : state };
      if (!limits.some((l) => l.check === row.check && l.page === row.page && l.state === row.state)) limits.push(row);
    }

    pages.push({
      slug,
      name: item.name,
      title: card?.name ?? item.title ?? slug,
      purpose: card?.purpose ?? item.description ?? "",
      summary: (item.description ?? "").split(/(?<=\.)\s+(?=[A-Z])/)[0],
      story: { id: story.id, title: story.title, states: Object.keys(story.states ?? {}) },
      card: card && {
        basis: card.basis ?? null,
        notFor: card.notFor ?? [],
        anatomy: card.anatomy ?? [],
        groups,
        mistakes,
        lineCount: groups.reduce((n, g) => n + g.lines.length, 0) + mistakes.length,
      },
      // Other registry components this one installs and builds on, so a page with few tokens says where the rest are.
      builtOn: (item.registryDependencies ?? [])
        .map((d) => /\/r\/(vois-[\w-]+)\.json$/.exec(d)?.[1])
        .filter((n) => n && uiNames.has(n))
        .map((n) => n.replace(/^vois-/, "")),
      tokens: ["Color", "Size and type", "Shape", "Motion"].filter((g) => tokenGroups[g]).map((g) => ({ title: g, tokens: tokenGroups[g] })),
      limits,
    });
  }
  return { pages, problems };
}

/** Reads every input from disk. `componentsDir` is vois-components, next to registry/. */
export function readInputs(registryDir, componentsDir) {
  const registry = JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8"));
  const cardsDir = join(componentsDir, "behaviors");
  if (!existsSync(cardsDir)) throw new Error(`The behavior cards are missing at ${cardsDir}. The component pages need them, so the build stops here.`);
  const cards = readdirSync(cardsDir).filter((f) => f.endsWith(".json")).sort()
    .map((file) => ({ file, card: JSON.parse(readFileSync(join(cardsDir, file), "utf8")) }));
  const tokenFiles = ["vois-tokens.css", "motion-tokens.css", "shape-tokens.css"]
    .map((name) => ({ name, css: readFileSync(join(registryDir, "vois", "tokens", name), "utf8") }));
  const sources = new Map();
  for (const item of registry.items) {
    if (item.type !== "registry:ui") continue;
    sources.set(item.name, (item.files ?? []).filter((f) => /\.tsx?$/.test(f.path)).map((f) => readFileSync(join(registryDir, f.path), "utf8")).join("\n"));
  }
  const baseline = JSON.parse(readFileSync(join(registryDir, "a11y-baseline.json"), "utf8"));
  return { registry, cards, tokens: tokenTable(tokenFiles), tokenProblems: tokenFileProblems(tokenFiles), sources, baseline };
}
