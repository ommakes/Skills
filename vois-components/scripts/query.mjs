#!/usr/bin/env node
// Answers one design question with a small packet, from the retrieval index (see prds/jit-retrieval.md).
//   node vois-components/scripts/query.mjs Dialog                      build path: rules, card, registry item for one component
//   node vois-components/scripts/query.mjs Dialog Button               the same for several components, one packet after another
//   node vois-components/scripts/query.mjs --jobs                      the jobs to choose from, one line each
//   node vois-components/scripts/query.mjs --job JOB-CONFIRM-DESTRUCTIVE [--job ...]   pick path: decision trees, merged
//   node vois-components/scripts/query.mjs --id DS-MODAL-004           one rule, behavior row, lookalike or job; also a PATH-* node or a FIELD-* rule
//   node vois-components/scripts/query.mjs --patterns                  the top-level page and form patterns, and every pattern file with its node count
//   node vois-components/scripts/query.mjs --group table-interactions  every PATH node from one pattern file, one line each
//   node vois-components/scripts/query.mjs --fields                    the form field rules (FIELD-*), one line each
//   node vois-components/scripts/query.mjs --audit                     coverage and gaps
//   node vois-components/scripts/query.mjs --local <project dir> Button   the packet, led by what the project already has (inventory.mjs)
//   node vois-components/scripts/query.mjs --local <project dir>       every component the project has
// Flags: --full adds the card's rows and the job rationale. --json prints the same data as JSON. --no-ts (with --local) skips the
// project's own TypeScript and reads its files as text.
// Exit codes: 0 found, 2 ambiguous (candidates listed), 3 not found (nearest names listed), 1 bad usage or a broken index.
// With --local, 2 also means the project has two or more equally good components for the name: ask which, do not pick. A component
// the index knows but the project lacks is still 0: the packet is the answer, and `local.source` says to install the registry item.
// A component lookup starts with a short motion check, and names the survey or conversion guide when what was asked for needs it.
// It never falls back to reading the whole skill. What it cannot provide, it says.
//
// It reads the index (two files, see retrieval.mjs), the job file and the behavior cards, all inside vois-components, so an installed skill works alone.
// The index carries a copy of the vois-patterns and vois-fields rule text for the same reason.
import { readFileSync, existsSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { norm, byText } from "./retrieval.mjs";
import { buildInventory, findLocal, textInventory } from "./inventory.mjs";

/** An own key only, so "constructor" or "__proto__" never reads a built-in. */
const own = (obj, k) => (obj && Object.hasOwn(obj, k) ? obj[k] : undefined);

const here = dirname(fileURLToPath(import.meta.url));
const SKILL = join(here, "..");

export function loadAll(skill = SKILL) {
  const read = (rel) => JSON.parse(readFileSync(join(skill, rel), "utf8"));
  const { patterns, fields } = read("data/retrieval-copies.json");
  const index = { ...read("data/retrieval-index.json"), patterns, fields };
  const rules = read("data/components-rules.json");
  const card = (id) => {
    const p = join(skill, "behaviors", `${id}.json`);
    return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
  };
  return { index, jobs: rules.jobs || [], card };
}

/** Edit distance, for "did you mean". */
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Name -> { state, ids, near }. Matches whole names only: "dialog" finds Dialog, not AlertDialog. When a shared name is
 * one component's registry item and only another's shadcn file, the registry item wins: it is what the code imports. */
export function resolve(index, name) {
  const k = norm(name || "");
  if (!k) return { state: "no_match", ids: [], near: [] };
  const owners = own(index.aliases, k) || [];
  const reg = owners.filter((o) => o.kind === "registry");
  const chosen = owners.length > 1 && reg.length === 1 ? reg : owners;
  const ids = chosen.map((o) => o.component);
  if (ids.length === 1) return { state: "match", ids, near: [] };
  if (ids.length > 1) return { state: "ambiguous", ids, near: [] };
  const near = Object.keys(index.aliases)
    .map((a) => ({ a, d: distance(k, a) }))
    .filter((x) => x.d <= Math.max(2, Math.floor(k.length / 3)))
    .sort((x, y) => x.d - y.d || byText(x.a, y.a))
    .flatMap((x) => index.aliases[x.a].map((o) => o.component));
  return { state: "no_match", ids: [], near: [...new Set(near)].slice(0, 5) };
}

/** Several names in one command ("Card Button Alert Dialog"), or null when the words read as one name that is not in the index.
 * The longest run of words that is a known name wins, so "Alert Dialog" stays one. At least two parts, and one of them known:
 * otherwise the caller answers for the whole phrase, with its nearest names. */
export function splitNames(index, words) {
  const parts = []; let known = 0;
  for (let i = 0; i < words.length; ) {
    let n = 1;
    for (let k = Math.min(3, words.length - i); k > 1; k--) if (resolve(index, words.slice(i, i + k).join(" ")).state !== "no_match") { n = k; break; }
    const part = words.slice(i, i + n).join(" ");
    if (resolve(index, part).state !== "no_match") known++;
    parts.push(part); i += n;
  }
  return parts.length > 1 && known ? parts : null;
}

const compById = (index, id) => index.components.find((c) => c.id === id);

/** The build-path packet for one component, as data. */
export function componentPacket(all, id, { full = false } = {}) {
  const { index } = all;
  const c = compById(index, id);
  const rules = c.rules.map((r) => ({ id: r.rule, via: r.via, ...index.rules[r.rule] }));
  // A rule reached only because its text names the component is listed by id: it is usually a cross-cutting rule that
  // mentions the component in passing (an elevation or a token mapping rule). --id gives its text.
  const strong = (r) => r.via.some((v) => v !== "mentions");
  const decide = rules.filter((r) => r.verification !== "detector" && strong(r));
  const mentions = rules.filter((r) => r.verification !== "detector" && !strong(r)).map((r) => r.id);
  const validate = [
    ...rules.filter((r) => r.verification === "detector").map((r) => r.id),
    ...c.lookalikes.filter((l) => index.lookalikes[l] && index.lookalikes[l].verification === "detector"),
  ];
  const missing = [];
  if (!c.card) missing.push("no behavior card");
  if (!c.registry) missing.push(c.coveredBy ? `no registry item of its own (covered by ${c.coveredBy})` : "no registry item");
  if (!c.jobs.length) missing.push("no job names it");
  // The PATH nodes (from vois-patterns) whose text names this component as a whole word, so a lookup of Sheet leads to
  // PATH-B-ROW-OPEN. An index with no copy of the nodes gives none. Capped, so a common name stays one line.
  const named = new RegExp(`(?<![A-Za-z0-9])${c.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9])`);
  const patternIds = pathNodes(index).filter((n) => named.test(`${n.condition} ${n.outcome}`)).map((n) => n.id).sort(byText);
  // A component named by more than one job needs to say where each job puts it: the job titles alone do not tell a
  // rating Slider from a range Slider. One leaf per job, the first whose text names the component as a whole word.
  const placements = c.jobs.length < 2 ? [] : c.jobs.slice(0, 4).flatMap((jobId) => {
    const job = all.jobs.find((j) => j.id === jobId);
    const leaf = job && treeLeaves(job.decision_tree).find((l) => named.test(`${l.path.join(" ")} ${l.recommendation}`));
    return leaf ? [{ job: jobId, when: leaf.path.join(" > "), then: leaf.recommendation }] : [];
  });
  const packet = {
    kind: "component", state: "match", component: c.id, status: c.status, registry: c.registry,
    card: c.card, jobs: c.jobs, placements, patterns: patternIds.slice(0, 6), patternsMore: Math.max(0, patternIds.length - 6), decide, mentions, validate,
    lookalikes: c.lookalikes.map((l) => ({ id: l, ...index.lookalikes[l] })),
    global: index.counts.globalRules, missing,
  };
  for (const k of ["coveredBy", "composedFrom", "note"]) if (c[k] !== undefined) packet[k] = c[k];
  if (full && c.card) {
    const card = all.card(c.card.id);
    packet.rows = card ? [...(card.behaviors || []), ...(card.mistakes || [])].map((r) => ({ id: r.id, group: r.group, support: r.support, text: r.text, note: r.note })) : [];
  }
  return packet;
}

/** Every leaf of a decision tree as { path, recommendation }, where path is the conditions down to it. */
function treeLeaves(tree, trail = [], out = []) {
  for (const n of tree || []) {
    if (n.recommendation) out.push({ path: [...trail, n.condition], recommendation: n.recommendation });
    else treeLeaves(n.sub_branches, [...trail, n.condition], out);
  }
  return out;
}

function treeLines(tree, depth = 0, out = []) {
  for (const n of tree || []) {
    const pad = "  ".repeat(depth + 1);
    if (n.recommendation) out.push(`${pad}- ${n.condition} -> ${n.recommendation}`);
    else { out.push(`${pad}- ${n.condition}`); treeLines(n.sub_branches, depth + 1, out); }
  }
  return out;
}

/** The pick-path packet for one or more jobs. Components named by more than one job are listed once with every job. */
export function jobPacket(all, ids, { full = false } = {}) {
  const found = [];
  const unknown = [];
  for (const id of ids) {
    const up = String(id).trim().toUpperCase();
    const j = all.jobs.find((x) => x.id === up || x.id === `JOB-${up}`);
    if (j) { if (!found.includes(j)) found.push(j); } else unknown.push(id);
  }
  const byComp = new Map();
  for (const j of found) for (const c of all.index.components) if (c.jobs.includes(j.id)) byComp.set(c.id, [...(byComp.get(c.id) || []), j.id]);
  const components = [...byComp.entries()].sort(([a], [b]) => byText(a, b)).map(([id, jobs]) => {
    const c = compById(all.index, id);
    return { id, jobs, registry: c.registry, card: c.card ? c.card.id : null };
  });
  return {
    kind: "jobs",
    // Any unknown id is a miss the caller must see, so the exit code says not found even when other jobs resolved.
    state: unknown.length ? "no_match" : "match",
    jobs: found.map((j) => {
      // The PATH nodes (from vois-patterns) that list this job in builds_on, so a job leads to the page rules that use it.
      // An index with no copy of the nodes gives none. Up to 12 are listed; the rest are counted.
      const ids = pathNodes(all.index).filter((n) => Array.isArray(n.builds_on) && n.builds_on.includes(j.id)).map((n) => n.id).sort(byText);
      return { id: j.id, title: j.title, framing: j.framing, tree: j.decision_tree, patterns: ids.slice(0, 12), patternsMore: Math.max(0, ids.length - 12), rationale: full ? j.rationale : undefined };
    }),
    components,
    unknown,
  };
}

/** A line-length cut at a word edge, so a one-line list stays one line. */
const cut = (text, n = 110) => {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const head = t.slice(0, n - 3);
  const at = head.lastIndexOf(" ");
  return `${(at > n / 2 ? head.slice(0, at) : head).replace(/[ ,;:]+$/, "")}...`;
};

const pathNodes = (index) => Object.entries(own(index, "patterns") || {}).map(([id, n]) => ({ id, ...n }));

/** The top-level patterns, and each source file that holds cross-cutting rules with how many. */
export function patternsList(all) {
  const nodes = pathNodes(all.index);
  const groups = new Map();
  for (const n of nodes) groups.set(n.group, (groups.get(n.group) || 0) + 1);
  // An index with no copy of the nodes is a miss, not an empty list: an empty list would read as "no rule exists".
  return {
    kind: "patterns", state: nodes.length ? "match" : "no_match",
    top: nodes.filter((n) => n.kind === "top_level_pattern").map((n) => ({ id: n.id, name: n.name, condition: n.condition })),
    groups: [...groups.entries()].sort(([a], [b]) => byText(a, b)).map(([group, count]) => ({ group, count })),
  };
}

/** Every PATH node from one pattern file. The text packet stays within 40 lines (a header, at most 38 nodes, and a cutoff line) unless full is set. */
export function groupPacket(all, name, { full = false } = {}) {
  const nodes = pathNodes(all.index);
  const known = [...new Set(nodes.map((n) => n.group))].sort(byText);
  const hit = known.find((g) => norm(g) === norm(name || ""));
  if (!hit) return { kind: "group", state: "no_match", query: name, known };
  const inGroup = nodes.filter((n) => n.group === hit);
  const rows = full ? inGroup : inGroup.slice(0, 38);
  return { kind: "group", state: "match", group: hit, total: inGroup.length, rows: rows.map((n) => ({ id: n.id, kind: n.kind, name: n.name, condition: n.condition })) };
}

export function fieldsList(all) {
  const rules = Object.entries(own(all.index, "fields") || {});
  return { kind: "fields", state: rules.length ? "match" : "no_match", rules: rules.map(([id, r]) => ({ id, title: r.title, category: r.category })) };
}

/** One id: a rule the index carries, a behavior row, a lookalike, a job, a PATH node or a FIELD rule. */
export function idLookup(all, raw) {
  const { index } = all;
  const id = String(raw).trim().toUpperCase();
  if (own(index.rules, id)) return { kind: "rule", state: "match", id, ...index.rules[id], components: index.components.filter((c) => c.rules.some((r) => r.rule === id)).map((c) => c.id) };
  if (own(index.lookalikes, id)) return { kind: "lookalike", state: "match", id, ...index.lookalikes[id] };
  const node = own(own(index, "patterns"), id);
  if (node) return { ...node, nodeKind: node.kind, kind: "path", state: "match", id, children: pathNodes(index).filter((n) => n.parent === id).map((n) => ({ id: n.id, name: n.name, condition: n.condition })) };
  const field = own(own(index, "fields"), id);
  if (field) return { kind: "field", state: "match", id, ...field };
  const job = all.jobs.find((j) => j.id === id);
  if (job) return jobPacket(all, [id], { full: true });
  const m = /^BHV-(.+)-\d{3}$/.exec(id);
  if (m) {
    const owner = index.components.find((c) => c.card && norm(c.card.id) === norm(m[1]));
    const card = owner && all.card(owner.card.id);
    const row = card && [...(card.behaviors || []), ...(card.mistakes || [])].find((r) => r && r.id === id);
    if (row) return { kind: "behavior", state: "match", id, component: owner.id, ...row };
  }
  return { kind: "id", state: "no_match", id, note: /^DS-/.test(id) ? "No component links to this rule, so it is cross-cutting: read it in vois-tokens/data/vois-rules.json." : "No such id in the index." };
}

export function audit(all) {
  const { index } = all;
  const linked = new Set(index.components.flatMap((c) => c.jobs));
  return {
    kind: "audit", state: "match",
    counts: index.counts,
    jobsNamingNoComponent: all.jobs.map((j) => j.id).filter((id) => !linked.has(id)),
    componentsWithoutCard: index.components.filter((c) => !c.card).map((c) => c.id),
    componentsWithoutRegistry: index.components.filter((c) => !c.registry).map((c) => c.id),
    componentsNoJobNames: index.components.filter((c) => !c.jobs.length).map((c) => c.id),
  };
}

// ---------------- text output

function textComponent(p) {
  const L = [`VOIS PACKET  component: ${p.component}  (match)`];
  L.push(`registry   ${p.registry || "none"}${p.status ? `  [status: ${p.status}]` : ""}`);
  if (p.coveredBy) L.push(`covered by ${p.coveredBy}`);
  if (p.composedFrom) L.push(`compose    ${p.composedFrom.join(", ")}`);
  if (p.card) L.push(`card       behaviors/${p.card.id}.md  ${p.card.rows} rows: ${Object.entries(p.card.support).map(([k, v]) => `${v} ${k}`).join(", ")}`);
  L.push(`jobs       ${p.jobs.join(", ") || "none"}`);
  for (const pl of p.placements || []) L.push(`  ${pl.job}  when ${cut(pl.when, 90)} -> ${cut(pl.then, 70)}`);
  if (p.patterns && p.patterns.length) L.push(`patterns   ${p.patterns.join(", ")}${p.patternsMore ? ` (+${p.patternsMore} more)` : ""} (page rules that name it; --id for the text)`);
  if (p.decide.length) {
    L.push("rules");
    for (const r of p.decide) L.push(`  ${r.id}  [${r.via.join(", ")}] ${r.rule}`);
  }
  if (p.mentions.length) L.push(`also named ${p.mentions.join(", ")} (rules that name it in passing; --id for the text)`);
  if (p.lookalikes.length) {
    L.push("lookalikes");
    for (const l of p.lookalikes) L.push(`  ${l.id}  built: ${l.built}  instead: ${l.instead}`);
  }
  L.push(`validate   ${p.validate.join(", ") || "none"} (checked by detectors)`);
  L.push(`global     ${p.global} cross-cutting rules in vois-tokens apply as well`);
  L.push(`missing    ${p.missing.join("; ") || "none"}`);
  if (p.note) L.push(`note       ${p.note}`);
  if (p.rows) {
    L.push("card rows");
    for (const r of p.rows) L.push(`  ${r.id} [${r.group}, ${r.support}] ${r.text}${r.note ? `  Note: ${r.note}` : ""}`);
  }
  return L.join("\n");
}

function textJobs(p) {
  const L = [`VOIS PACKET  jobs: ${p.jobs.map((j) => j.id).join(", ") || "none"}  (${p.state})`];
  for (const j of p.jobs) {
    L.push(`${j.id}: ${j.title}`, `  ${j.framing}`, ...treeLines(j.tree));
    if (j.patterns && j.patterns.length) L.push(`  page rules that build on it: ${j.patterns.join(", ")}${j.patternsMore ? ` (+${j.patternsMore} more)` : ""} (--id for the text)`);
    if (j.rationale) for (const r of j.rationale) L.push(`  Q: ${r.question}`, `     ${r.answer}`);
  }
  L.push("components named");
  for (const c of p.components) L.push(`  ${c.id}  [${c.jobs.join(", ")}] registry: ${c.registry || "none"}, card: ${c.card || "none"}`);
  if (!p.components.length) L.push("  none");
  if (p.unknown.length) L.push(`unknown    ${p.unknown.join(", ")} (list them with --jobs)`);
  L.push("next       run query.mjs <component> for the one you pick");
  return L.join("\n");
}

function textOther(p) {
  if (p.kind === "audit") {
    return [
      "VOIS AUDIT",
      `counts     ${Object.entries(p.counts).map(([k, v]) => `${k} ${v}`).join(", ")}`,
      `jobs that name no known component: ${p.jobsNamingNoComponent.join(", ") || "none"}`,
      `components with no card (${p.componentsWithoutCard.length}): ${p.componentsWithoutCard.join(", ")}`,
      `components with no registry item (${p.componentsWithoutRegistry.length}): ${p.componentsWithoutRegistry.join(", ")}`,
      `components no job names (${p.componentsNoJobNames.length}): ${p.componentsNoJobNames.join(", ")}`,
    ].join("\n");
  }
  if ((p.kind === "patterns" || p.kind === "fields") && p.state !== "match") return `This index has no copy of the ${p.kind === "patterns" ? "PATH nodes" : "FIELD rules"}, so it cannot answer. Run node vois-components/scripts/retrieval.mjs --write, or read the skill file. This is not the same as there being no rule.`;
  if (p.kind === "patterns") {
    return [
      "VOIS PATTERNS  top-level patterns (run --id <ID> for one, with its sub-decisions)",
      ...p.top.map((n) => `${n.id}  ${n.name}. ${cut(n.condition)}`),
      "every PATH node, by pattern file (run --group <name> to list the ids)",
      ...p.groups.map((g) => `  ${g.group}  ${g.count} nodes`),
      "If no pattern fits, say the skills have no rule for this task.",
    ].join("\n");
  }
  if (p.kind === "group") {
    if (p.state !== "match") return `"${p.query}" is not a pattern file in the index. Groups: ${p.known.join(", ")}. If nothing fits, say the skills have no rule for it.`;
    const L = [`VOIS PATTERNS  group: ${p.group}  (${p.total} nodes; --id <ID> for the full text)`, ...p.rows.map((n) => `${n.id}  ${n.name ? `${n.name}. ` : ""}${cut(n.condition, 100)}`)];
    if (p.rows.length < p.total) L.push(`+${p.total - p.rows.length} more; add --full to list them all`);
    return L.join("\n");
  }
  if (p.kind === "fields") return ["VOIS FIELD RULES  (run --id <ID> for the full text; vois-fields)", ...p.rules.map((r) => `${r.id}  ${r.title}`), "If no field rule fits, say the skills have no rule for this task."].join("\n");
  if (p.state !== "match") return `${p.id}: not found. ${p.note}`;
  if (p.kind === "path") {
    const L = [`${p.id} [${p.group}${p.name ? `, ${p.name}` : ""}]`, `when: ${p.condition}`, `then: ${p.outcome}`];
    if (p.builds_on) L.push(`builds on ${p.builds_on.join(", ")}`);
    if (p.parent) L.push(`part of ${p.parent}`);
    if (p.children.length) { L.push("sub-decisions"); for (const c of p.children) L.push(`  ${c.id}  ${c.name ? `${c.name}. ` : ""}${cut(c.condition, 100)}`); }
    return L.join("\n");
  }
  if (p.kind === "field") return [`${p.id} [${p.category}, ${p.severity}] ${p.title}`, p.rule, ...(p.never.length ? [`never: ${p.never.join("; ")}`] : [])].join("\n");
  if (p.kind === "rule") return `${p.id} [${p.category}, ${p.severity}, ${p.verification}] ${p.rule}\ncomponents ${p.components.join(", ")}`;
  if (p.kind === "lookalike") return `${p.id} [${p.verification}] built: ${p.built}\ninstead: ${p.instead}`;
  if (p.kind === "behavior") return `${p.id} [${p.component}, ${p.group}, ${p.support}] ${p.text}${p.note ? `\nNote: ${p.note}` : ""}${p.evidence ? `\nEvidence: ${p.evidence}` : ""}`;
  return JSON.stringify(p, null, 2);
}

// ---------------- guides: what to open next to a packet

/** Every change gets this check, even one button. A short form of vois-patterns/references/motion.md, which has the rules: change them there first. */
const MOTION_GUIDE = "vois-patterns/references/motion.md";
const MOTION_CHECK = [
  "MOTION CHECK  (every change gets one; the rules are in vois-patterns/references/motion.md)",
  "  Ask: what changes on screen here? Something opens, closes, moves, saves, loads, reorders, or gets a new label, icon or number.",
  "  Nothing changes, or only what the component already does by itself: you are done. Add no motion that does no job.",
  "  Something changes: open vois-patterns/references/motion.md before you write it, and run its decision test.",
  "  A new screen, form, dialog or flow: open it either way.",
];
/** Guides that only some requests need. `words` are whole words of a name somebody looked up, so an ordinary form or dialog prints none of them. */
const GUIDES = [
  { id: "survey", words: ["survey", "questionnaire", "quiz", "poll", "likert"], files: ["vois-patterns/references/questionnaires.md", "vois-tokens/references/questionnaire-ui.md"],
    why: "People answer questions that someone else wrote." },
  { id: "conversion", words: ["paywall", "upgrade", "upsell", "pricing", "checkout", "trial", "referral"], files: ["conversion-patterns/SKILL.md", "conversion-patterns/data/conversion-rules.json"],
    why: "This asks people to pay, upgrade, start a trial or bring a friend." },
];
/** What the vois-questionnaire registry item exports besides PollResults. The index has no entry of their own for them. */
const SURVEY_PARTS = ["question", "choicegroup", "likertscale", "likertbattery", "taptorank"];
const SURVEY_JOBS = ["JOB-ANSWER-CHOICE-QUESTION", "JOB-ANSWER-SCALE-OR-RANK", "JOB-SHOW-POLL-RESULTS"];

/** The guides one result needs, in GUIDES order. A RadioGroup or a Slider can answer a survey, but it is no sign of one, so a component's own jobs don't count. */
function guidesFor(result, name = "") {
  const words = String(name).replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/);
  const survey = result.registry === "vois-questionnaire" || SURVEY_PARTS.includes(norm(name)) || /(^|[\\/])questionnaire[\\/]/.test(result.local?.selected?.file ?? "") || (result.kind === "jobs" && result.jobs.some((j) => SURVEY_JOBS.includes(j.id)));
  return GUIDES.filter((g) => (g.id === "survey" && survey) || g.words.some((w) => words.includes(w))).map(({ id, why, files }) => ({ id, why, files }));
}
const textGuide = (g) => `GUIDE  ${g.id}: ${g.why} Open ${g.files.join(" and ")} before you build.`;

/** What the project at `dir` already has for `name`, as one object: the match, where it is from, and what to do next. */
export function localLookup(all, name, r, dir, { noTs = false } = {}) {
  const inv = buildInventory(dir, noTs ? { typescript: null } : {});
  const own = new Set(r.state === "match" ? r.ids : []);
  const names = [name];
  const others = [];
  // Only the component's own names count as it: its id and its registry item. Search words such as "menu" or "radio" (kind inventory
  // or shadcn) and an alias two components share are not names, so a project's Radio is not taken for RadioGroup.
  for (const [alias, owners] of Object.entries(all.index.aliases)) {
    const mine = owners.filter((o) => own.has(o.component));
    if (!mine.length) others.push(alias);
    else if (owners.length === 1 && mine[0].kind !== "inventory" && mine[0].kind !== "shadcn") names.push(alias);
  }
  const res = findLocal(inv, { names, others });
  const item = r.state === "match" ? compById(all.index, r.ids[0]).registry : null;
  const source = res.state === "not_found" ? (item ? "registry" : "none") : "local";
  const next = res.state === "match" ? "Reuse it. Do not install the registry item or write another."
    : res.state === "ambiguous" ? "Ask which one the project means. Do not pick."
    : item ? `The project has none. Install the registry item ${item} (SKILL.md, Start From What Exists, step 3).${res.complete ? "" : " The scan was incomplete: check by hand first."}`
    : `The project has none and the registry has no item. Compose existing components. If none fits, ask the person before you build one.${res.complete ? "" : " The scan was incomplete: check by hand first."}`;
  const { root, engine, typescriptFrom, complete, problems, scanned, skipped } = inv;
  return { source, registryItem: source === "registry" ? item : null, next, ...res, scan: { root, engine, typescriptFrom, complete, problems, scanned, skipped } };
}

function textLocal(l) {
  const L = [`LOCAL  ${l.scan.root}  (${l.scan.engine} scan${l.scan.typescriptFrom ? ` using ${l.scan.typescriptFrom}` : ""}, ${l.scan.scanned.files} files in ${l.scan.scanned.dirs.join(", ") || "no folder"}${l.scan.complete ? "" : ", INCOMPLETE"})`];
  for (const p of l.scan.problems) L.push(`problem    ${p}`);
  L.push(`state      ${l.state}`, `source     ${l.source}${l.registryItem ? `  ${l.registryItem}` : ""}`);
  if (l.selected) L.push(`use        ${l.selected.import || `${l.selected.name} from ${l.selected.file} (no path alias reaches it: use a relative import)`}`, `where      ${l.selected.file}  [${l.selected.via}]`, `declared   ${l.selected.declaration}`);
  for (const c of l.candidates) L.push(`candidate  ${c.name}  ${c.file}  [${c.via}]`);
  for (const w of l.also) L.push(`also       ${w.name}  ${w.file}  (renders <${w.renders}>)`);
  if (l.similar.length) L.push(`similar    ${l.similar.map((s) => `${s.name} (${s.file})`).join(", ")}  (named alike, renders none of it; not a match)`);
  L.push(`why        ${l.rationale}`, `next       ${l.next}`);
  return L.join("\n");
}

/** The answer, with the guides to open printed once, however many names were asked for. They go on top, because agents often cut a long answer with `head`. */
export function main(argv, all = loadAll()) {
  const { guides = [], motion = false, ...r } = answer(argv, all);
  if (r.code === 1 || argv.includes("--json")) return r; // --json has them in each packet
  const unique = guides.filter((g, i) => guides.findIndex((x) => x.id === g.id) === i);
  const top = [...unique.map(textGuide), ...(motion ? MOTION_CHECK : [])];
  return top.length ? { code: r.code, out: `${top.join("\n")}\n\n${r.out}` } : r;
}

function answer(argv, all) {
  const has = (f) => argv.includes(f);
  const USAGE = "usage: query.mjs <component> [<component> ...] | --jobs | --job <JOB-ID> [--job ...] | --id <id> | --patterns | --group <name> | --fields | --audit  [--local <project dir> [--no-ts]] [--full] [--json]";
  const KNOWN = new Set(["--job", "--id", "--group", "--jobs", "--patterns", "--fields", "--audit", "--full", "--json", "--local", "--no-ts"]);
  const flagArgs = new Set(["--job", "--id", "--group", "--local"]);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--") && !KNOWN.has(argv[i])) return { code: 1, out: `unknown flag ${argv[i]}\n${USAGE}` };
    if (flagArgs.has(argv[i]) && (argv[i + 1] === undefined || argv[i + 1].startsWith("--"))) return { code: 1, out: `${argv[i]} needs a value\n${USAGE}` };
  }
  const values = (f) => argv.flatMap((a, i) => (a === f ? [argv[i + 1]] : []));
  const positional = argv.filter((a, i) => !a.startsWith("--") && !flagArgs.has(argv[i - 1]));
  const localDir = values("--local")[0];
  const listing = localDir !== undefined && !positional.length;
  const modes = [has("--jobs"), has("--patterns"), has("--fields"), has("--audit"), values("--group").length > 0, values("--id").length > 0, values("--job").length > 0, positional.length > 0, listing].filter(Boolean).length;
  if (modes > 1) return { code: 1, out: `pick one mode: a component name, --jobs, --job, --id, --patterns, --group, --fields, --audit or --local alone\n${USAGE}` };
  if (values("--local").length > 1) return { code: 1, out: `--local takes one folder\n${USAGE}` };
  if (has("--no-ts") && localDir === undefined) return { code: 1, out: `--no-ts goes with --local\n${USAGE}` };
  const noTs = has("--no-ts");
  const full = has("--full");
  let result;
  if (listing) {
    const inv = buildInventory(localDir, noTs ? { typescript: null } : {});
    if (inv.problems.length === 1 && /: not a folder$/.test(inv.problems[0])) return { code: 1, out: inv.problems[0] };
    result = { kind: "local-list", state: "match", inventory: inv };
  } else if (has("--jobs")) result = { kind: "joblist", state: "match", jobs: all.jobs.map((j) => ({ id: j.id, title: j.title, framing: j.framing })), lookalikes: Object.entries(all.index.lookalikes).map(([id, l]) => ({ id, short: l.short ?? cut(l.built, 80) })) };
  else if (has("--patterns")) result = patternsList(all);
  else if (has("--fields")) result = fieldsList(all);
  else if (values("--group").length) result = groupPacket(all, values("--group")[0], { full });
  else if (has("--audit")) result = audit(all);
  else if (values("--id").length) result = idLookup(all, values("--id")[0]);
  else if (values("--job").length) result = jobPacket(all, values("--job"), { full });
  else if (positional.length) {
    const name = positional.join(" ");
    const r = resolve(all.index, name);
    const local = localDir === undefined || r.state === "ambiguous" ? null : localLookup(all, name, r, localDir, { noTs });
    if (local && local.scan.problems.length === 1 && /: not a folder$/.test(local.scan.problems[0])) return { code: 1, out: local.scan.problems[0] };
    // Several names: one packet each. Not when the whole phrase is a component the project has ("Policy Card").
    const parts = r.state === "no_match" && (!local || local.state === "not_found") ? splitNames(all.index, positional) : null;
    if (parts) {
      const rest = argv.filter((a, i) => a.startsWith("--") || flagArgs.has(argv[i - 1]));
      const each = parts.map((p) => answer([p, ...rest], all));
      const json = has("--json") && each.every((e) => e.code !== 1);
      return { code: Math.max(...each.map((e) => e.code)), out: json ? JSON.stringify(each.map((e) => JSON.parse(e.out)), null, 2) : each.map((e) => e.out).join("\n\n"), guides: each.flatMap((e) => e.guides ?? []), motion: true };
    }
    if (r.state === "match") { result = componentPacket(all, r.ids[0], { full }); if (local) result.local = local; }
    else if (local && local.state !== "not_found") result = { kind: "component", state: local.state, query: name, candidates: [], near: r.near, local, productOnly: true };
    else result = { kind: "component", state: r.state, query: name, candidates: r.ids, near: r.near, ...(local ? { local } : {}) };
  } else return { code: 1, out: USAGE };

  const guides = positional.length ? guidesFor(result, positional.join(" ")) : result.kind === "jobs" ? guidesFor(result) : [];
  const motion = positional.length > 0;
  if (motion) result.motion = MOTION_GUIDE;
  if (guides.length) result.guides = guides;
  let code = result.state === "match" ? 0 : result.state === "ambiguous" ? 2 : 3;
  if (result.local && result.local.state === "ambiguous") code = 2;
  if (has("--json")) return { code, out: JSON.stringify(result, null, 2) };
  let out;
  if (result.kind === "joblist") out = ["Pick the job IDs that fit, then run --job <ID> for each. If no job fits, say the skills have no rule for this task. Do not use the nearest job, and ask the person before you build a new component.", ...result.jobs.map((j) => `${j.id}  ${j.title}. ${j.framing}`), "Landing, marketing, pricing or any page layout, and tables, forms and dialogs: run --patterns, and read the page's group before you build. For form field types and sensitive data run --fields. Before you write markup for any of the shortcuts below, use the component instead (--id LOOKALIKE-<n> for the row):", ...result.lookalikes.map((l) => `  ${l.id.replace("LOOKALIKE-", "")}  ${l.short}`)].join("\n");
  else if (result.kind === "local-list") out = textInventory(result.inventory);
  else if (result.productOnly) out = `${textLocal(result.local)}\nnote       "${result.query}" is not in the Vois index: it is the project's own component.`;
  else if (result.kind === "component" && result.state === "match") out = `${result.local ? `${textLocal(result.local)}\n` : ""}${textComponent(result)}`;
  else if (result.kind === "component" && result.state === "ambiguous" && !result.candidates.length) out = textLocal(result.local);
  else if (result.kind === "component" && result.state === "ambiguous") out = `"${result.query}" names more than one component: ${result.candidates.join(", ")}. Run query.mjs with one of them.`;
  else if (result.kind === "component") out = `${result.local ? `${textLocal(result.local)}\n` : ""}"${result.query}" is not a component in the index.${result.near.length ? ` Nearest: ${result.near.join(", ")}.` : ""} To choose by need instead, run --jobs. If nothing fits, say the skills have no rule for it, and ask the person before you build a new component.`;
  else if (result.kind === "jobs") out = textJobs(result);
  else out = textOther(result);
  return { code, out, guides, motion };
}

// realpath on both sides: a symlinked skill install gives argv[1] the link path but import.meta.url the real one.
// An argv[1] that does not resolve (an import from `node -e` with arguments) is not this script, so main() stays off.
const isEntry = (() => { let arg; try { arg = process.argv[1] && realpathSync(process.argv[1]); } catch { return false; } if (!arg) return false; try { return realpathSync(fileURLToPath(import.meta.url)) === arg; } catch { return true; } })();
if (isEntry) {
  let r;
  try { r = main(process.argv.slice(2)); } catch (e) { r = { code: 1, out: `query: ${e.message}. Run node vois-components/scripts/retrieval.mjs to check the index.` }; }
  (r.code === 1 ? console.error : console.log)(r.out);
  process.exit(r.code);
}
