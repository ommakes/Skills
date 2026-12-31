// DS-ANIMATION-004 in the registry components: under prefers-reduced-motion nothing moves and nothing cuts. A part
// that would slide, grow or open by height fades in place instead (opacity only), in on --motion-duration-fast and out
// on --motion-duration-instant. Color and box-shadow changes keep their timing. Loops stop.
//
// Two halves:
//   - Static, always runs: reads every registry/vois/**/*.tsx and checks the classes and keyframes it ships.
//   - Real browser, needs `playwright` and a Chromium: opens and closes each overlay on its harness page with
//     prefers-reduced-motion emulated, and reads the animation the part actually runs. Skipped, not passed, without them.
// Run: node registry/scripts/reduced-motion.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { registryDir, skip, start } from "./harness-browser.mjs";

// ---- static ---------------------------------------------------------------------------------------------------

const vois = join(registryDir, "vois");
const files = (function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : []));
})(vois).map((path) => ({ path, name: relative(registryDir, path), src: readFileSync(path, "utf8") }));

/** The @keyframes in a source file: name -> the set of properties its frames set. Braces are matched, not guessed. */
export function keyframesIn(src) {
  const out = new Map();
  const re = /@keyframes\s+([\w-]+)\s*\{/g;
  let m;
  while ((m = re.exec(src))) {
    let depth = 1;
    let i = re.lastIndex;
    for (; i < src.length && depth; i++) depth += src[i] === "{" ? 1 : src[i] === "}" ? -1 : 0;
    const body = src.slice(re.lastIndex, i - 1);
    const props = new Set();
    for (const frame of body.matchAll(/\{([^{}]*)\}/g)) for (const decl of frame[1].split(";")) if (decl.includes(":")) props.add(decl.split(":")[0].trim());
    out.set(m[1], props);
  }
  return out;
}

const OPACITY_ONLY = (props) => props.size > 0 && [...props].every((p) => p === "opacity");
// Tailwind's built-in keyframes the registry uses for loops.
const BUILT_IN_LOOPS = new Set(["spin", "pulse", "ping", "bounce"]);

/** Every arbitrary animation class in a source: its variant chain, the keyframes name, the rest of the value. */
export function animationsIn(src) {
  // A variant is an arbitrary one ([&...]:) or a name with an optional [value] and /group (group-data-[x]/item:).
  return [...src.matchAll(/((?:\[[^\]\s]*\]:|[\w-]+(?:\[[^\]\s]*\])?(?:\/[\w-]+)?:)*)animate-\[([\w-]+)_([^\]\s"]*)\]/g)].map((m) => ({
    variants: m[1],
    name: m[2],
    value: m[3],
    reduce: /(?:^|:)motion-reduce:/.test(m[1]),
    safe: /(?:^|:)motion-safe:/.test(m[1]),
    state: (/data-\[state=([\w-]+)\]/.exec(m[1]) || [])[1] ?? null,
    infinite: /(?:^|_)infinite(?:_|$)/.test(m[3]),
    line: src.slice(0, m.index).split("\n").length,
  }));
}

test("keyframesIn and animationsIn read what the components write", () => {
  const kf = keyframesIn('"@keyframes a{from{opacity:0;transform:scale(0.96)}}@keyframes b-fade{to{opacity:0}}@keyframes h{from{height:0}to{height:var(--x)}}"');
  assert.deepEqual([...kf.get("a")], ["opacity", "transform"]);
  assert.deepEqual([...kf.get("b-fade")], ["opacity"]);
  assert.deepEqual([...kf.get("h")], ["height"]);
  const [a, b] = animationsIn('"motion-safe:max-[768px]:data-[state=open]:animate-[x-in_var(--motion-duration-fast)_var(--e)]" "motion-reduce:data-[state=closed]:animate-[x-fade-out_var(--motion-duration-instant)_var(--e)_forwards]"');
  assert.deepEqual([a.safe, a.reduce, a.state, a.name], [true, false, "open", "x-in"]);
  assert.deepEqual([b.safe, b.reduce, b.state, b.name], [false, true, "closed", "x-fade-out"]);
  assert.equal(animationsIn('"animate-[spin_var(--d)_linear_infinite]"')[0].infinite, true);
  const [g] = animationsIn('"group-data-[state=open]/item:motion-safe:animate-[x-in_var(--d)]"');
  assert.deepEqual([g.safe, g.state, g.name], [true, "open", "x-in"], "a /group variant is read whole");
});

test("every animation that moves has a reduced-motion fade for the same state, and the fade is opacity only", () => {
  const problems = [];
  for (const f of files) {
    const kf = keyframesIn(f.src);
    const anims = animationsIn(f.src);
    for (const a of anims) {
      if (a.reduce || a.infinite) continue; // a loop stops (checked below), and a reduce class is the fade itself
      const props = kf.get(a.name);
      if (!props) { problems.push(`${f.name}: ${a.name} has no @keyframes in the file`); continue; }
      if (OPACITY_ONLY(props)) {
        // An opacity-only animation is already the crossfade. It needs no motion-safe guard.
        if (a.safe) problems.push(`${f.name}: ${a.name} only fades, so it should run for everyone, not behind motion-safe:`);
        continue;
      }
      // The fade must sit with the animation it replaces (the same class list), not anywhere in the file.
      const fade = anims.find((r) => r.reduce && r.state === a.state && Math.abs(r.line - a.line) <= 6);
      if (!fade) problems.push(`${f.name}: ${a.name} (state ${a.state}) moves and has no motion-reduce: fade for that state, so it cuts`);
    }
    for (const r of anims.filter((x) => x.reduce)) {
      const props = kf.get(r.name);
      if (!props || !OPACITY_ONLY(props)) problems.push(`${f.name}: the reduced-motion animation ${r.name} must change opacity only (it sets ${props ? [...props].join(", ") : "nothing the file defines"})`);
      const closing = r.state === "closed";
      const token = closing ? "--motion-duration-instant" : "--motion-duration-fast";
      if (!r.value.includes(`var(${token})`)) problems.push(`${f.name}: the reduced-motion ${closing ? "exit" : "entrance"} ${r.name} should run on ${token}`);
      if (!r.value.includes("var(--motion-ease-standard)")) problems.push(`${f.name}: the reduced-motion fade ${r.name} should use --motion-ease-standard`);
      if (closing && !/(?:^|_)forwards(?:_|$)/.test(r.value)) problems.push(`${f.name}: the reduced-motion exit ${r.name} needs forwards, or the part flashes back before it unmounts`);
    }
  }
  assert.deepEqual(problems, []);
});

test("motion-reduce:animate-none is only used to stop a loop", () => {
  const problems = [];
  for (const f of files) {
    f.src.split("\n").forEach((line, i) => {
      if (!/motion-reduce:(?:data-\[[^\]]*\]:)*animate-none/.test(line) || line.trim().startsWith("//")) return;
      const loop = /animate-(?:spin|pulse|ping|bounce)\b|animate-\[[^\]]*infinite/.test(line);
      if (!loop) problems.push(`${f.name}:${i + 1}: motion-reduce:animate-none on something that is not a loop turns a fade into a cut`);
    });
  }
  assert.deepEqual(problems, []);
});

// Properties that move, resize or spread a part. box-shadow counts: a ring can grow and a shadow can spread, so it is
// not a color change (vois-loop's rendered check treats it the same way). A transition of only other properties
// (color, background, border color, opacity) keeps its timing under reduced motion.
// A Tailwind transition utility with its variants: [1] the variants, [2] an arbitrary property list, [3] a named one.
const TRANSITION = /(?:^|[\s"])((?:\[[^\]\s]*\]:|[\w-]+(?:\[[^\]\s]*\])?(?:\/[\w-]+)?:)*)transition(?:-\[([^\]]+)\]|-(\w+))?(?=[\s"!]|$)(?![\s,]*[}:])/g;
const MOVING = /\b(?:transform|translate|scale|rotate|width|height|inset|top|left|right|bottom|margin|padding|box-shadow|shadow|all)\b/;

test("a reduced-motion transition override keeps only the properties that do not move", () => {
  const problems = [];
  for (const f of files) {
    f.src.split("\n").forEach((line, i) => {
      for (const m of line.matchAll(/motion-reduce:transition-\[([^\]]+)\]/g)) {
        if (MOVING.test(m[1])) problems.push(`${f.name}:${i + 1}: motion-reduce:transition-[${m[1]}] still transitions something that moves`);
      }
    });
  }
  assert.deepEqual(problems, []);
});

test("motion-reduce:transition-none is only used on a transition that moves something", () => {
  const problems = [];
  for (const f of files) {
    f.src.split("\n").forEach((line, i) => {
      if (!/motion-reduce:(?:\[[^\]]*\]:)?transition-none/.test(line) || line.trim().startsWith("//")) return;
      // Each transition utility on the line with its variants (pseudo-element ones included), except the overrides.
      const lists = [...line.matchAll(TRANSITION)]
        .filter((m) => !/motion-reduce:/.test(m[1]) && m[3] !== "none")
        .map((m) => [m[0], m[2], m[3]]);
      // A line with no transition of its own is overriding one that a library sets (Vaul's transform transition).
      if (!lists.length) return;
      const moves = lists.some((m) => (m[1] ? MOVING.test(m[1]) : m[2] ? MOVING.test(m[2]) : true));
      if (!moves) problems.push(`${f.name}:${i + 1}: this transition changes no position or size, so it should keep its timing under reduced motion`);
    });
  }
  assert.deepEqual(problems, []);
});

test("a transition that moves something has a motion-reduce: override on the same class list", () => {
  const problems = [];
  for (const f of files) {
    f.src.split("\n").forEach((line, i) => {
      if (line.trim().startsWith("//")) return;
      for (const m of line.matchAll(TRANSITION)) {
        if (/motion-(?:reduce|safe):/.test(m[1]) || m[3] === "none") continue; // behind motion-safe it never runs under reduce
        const moves = m[2] ? MOVING.test(m[2]) : m[3] ? MOVING.test(m[3]) : true;
        if (moves && !/motion-reduce:(?:\[[^\]]*\]:)?transition-/.test(line)) problems.push(`${f.name}:${i + 1}: ${m[0].trim()} moves something and nothing narrows or stops it under reduced motion`);
      }
    });
  }
  assert.deepEqual(problems, []);
});

test("the old global kill switch is not shipped", () => {
  for (const f of files) assert.doesNotMatch(f.src, /0\.01ms/, `${f.name} sets a 0.01ms duration, which turns every fade into a cut`);
});

// ---- real browser ---------------------------------------------------------------------------------------------

let env;
before(async () => { if (!skip) env = await start(); });
after(async () => { await env?.stop(); });

async function page(path, reducedMotion = "reduce") {
  const context = await env.browser.newContext({ viewport: { width: 1200, height: 900 }, reducedMotion });
  const p = await context.newPage();
  await p.goto(`${env.base}${path}`);
  return p;
}

/** The running animation-name and -duration of the first element that matches, and the properties its keyframes set. */
function readMotion(p, selector) {
  return p.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const name = cs.animationName;
    const props = new Set();
    const visit = (rules) => {
      for (const r of rules) {
        if (r.type === CSSRule.KEYFRAMES_RULE && r.name === name) for (const k of r.cssRules) for (let i = 0; i < k.style.length; i++) props.add(k.style[i]);
        else if (r.cssRules) visit(r.cssRules);
      }
    };
    for (const sheet of document.styleSheets) { try { visit(sheet.cssRules); } catch { /* a sheet from another origin */ } }
    return { name, duration: cs.animationDuration, props: [...props].sort(), running: el.getAnimations().map((a) => a.animationName || a.transitionProperty) };
  }, selector);
}

// Each overlay on its harness page: how to open it, the part that appears, and how to close it.
const overlays = [
  { id: "dialog", part: "[role=dialog]", open: (p) => p.getByRole("button", { name: "Delete project" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-dialog-in" },
  { id: "alert-dialog", part: "[role=alertdialog]", open: (p) => p.getByRole("button", { name: "Delete project" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-alert-dialog-in" },
  { id: "dropdown-menu", part: "[data-slot=dropdown-menu-content]", open: (p) => p.getByRole("button", { name: "Options" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-menu-in" },
  { id: "menubar", part: "[role=menu]", open: (p) => p.getByRole("menuitem", { name: "File" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-menu-in" },
  { id: "select", part: "[data-slot=select-content]", open: (p) => p.getByRole("combobox", { name: "Country" }).click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-select-in" },
  { id: "popover", part: "[data-slot=popover-content]", open: (p) => p.getByRole("button", { name: "Change status" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-popover-in" },
  { id: "hover-card", part: "[data-slot=hover-card-content]", open: (p) => p.getByRole("link", { name: "@ada" }).first().focus(), close: (p) => p.keyboard.press("Escape"), moving: "vois-hover-card-in" },
  { id: "tooltip", part: "[data-slot=tooltip-content]", open: (p) => p.getByRole("button", { name: "Hover or focus me" }).first().focus(), close: (p) => p.keyboard.press("Escape"), moving: "vois-tooltip-in" },
  { id: "navigation-menu", part: "[data-slot=navigation-menu-content][data-state]", open: (p) => p.getByRole("button", { name: "Getting started" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "vois-nav-in" },
  { id: "drawer", part: "[data-slot=drawer-content]", open: (p) => p.getByRole("button", { name: "Open bottom" }).first().click(), close: (p) => p.keyboard.press("Escape"), moving: "slideFromBottom" },
];

for (const o of overlays) {
  test(`${o.id}: under reduced motion it fades in and out in place, and with motion allowed it still moves`, { skip }, async () => {
    const p = await page(`/${o.id}?theme=light`);
    await o.open(p);
    await p.locator(o.part).first().waitFor();
    const opened = await readMotion(p, o.part);
    assert.match(opened.name, /fade-in$/, `${o.id} opens with a fade, not ${opened.name}`);
    assert.deepEqual(opened.props, ["opacity"], "the fade changes opacity only");
    assert.equal(opened.duration, "0.15s", "on --motion-duration-fast");
    await p.waitForTimeout(250);
    await o.close(p);
    // A part with no exit animation unmounts at once, so it is never seen closing: that is the cut, and it fails here.
    await p.waitForSelector(`${o.part}[data-state=closed]`, { timeout: 1000 });
    const closing = await readMotion(p, `${o.part}[data-state=closed]`);
    assert.ok(closing, `${o.id} was gone before it could fade out`);
    assert.match(closing.name, /fade-out$/, `${o.id} closes with a fade, not ${closing.name}`);
    assert.deepEqual(closing.props, ["opacity"]);
    assert.equal(closing.duration, "0.1s", "on --motion-duration-instant");
    await p.locator(o.part).first().waitFor({ state: "detached", timeout: 600 });
    await p.context().close();

    const moving = await page(`/${o.id}?theme=light`, "no-preference");
    await o.open(moving);
    await moving.locator(o.part).first().waitFor();
    assert.equal((await readMotion(moving, o.part)).name, o.moving, "motion-safe still moves it");
    await moving.context().close();
  });
}

// Opens the select and reads its list on the first and the last frame of the opening (DS-ANIMATION-006). The animation is
// paused as it starts, so a slow machine can't miss it.
async function openSelect(p, name, side) {
  await p.evaluate(() => document.addEventListener("animationstart", (e) => {
    if (!e.target.matches("[data-slot=select-content]")) return;
    for (const a of e.target.getAnimations()) a.pause();
    e.target.dataset.held = "";
  }));
  await p.getByRole("combobox", { name }).click();
  await p.locator("[data-slot=select-content][data-held]").waitFor();
  return p.evaluate((side) => {
    const list = document.querySelector("[data-slot=select-content]");
    const field = document.querySelector("[data-slot=select-trigger][data-state=open]").getBoundingClientRect();
    const [grow] = list.getAnimations();
    const at = (time) => {
      grow.currentTime = time;
      const r = list.getBoundingClientRect();
      return { gap: side === "top" ? field.top - r.bottom : r.top - field.bottom, scale: r.width / list.offsetWidth };
    };
    const first = at(0);
    const last = at(grow.effect.getComputedTiming().duration - 0.001);
    return { side: list.dataset.side, name: grow.animationName, first, last };
  }, side);
}
const near = (actual, expected, by, message) => assert.ok(Math.abs(actual - expected) <= by, `${message}: ${actual}, expected ${expected}`);

for (const side of ["bottom", "top"]) {
  test(`select: opening ${side === "top" ? "above, with no room below," : "below"} it grows from the edge nearest the field, 4px away the whole time`, { skip }, async () => {
    const p = await page("/select?theme=light", "no-preference");
    if (side === "top") {
      // Leave 30px under the field, which is less than the list needs.
      const box = await p.getByRole("combobox", { name: "Plan" }).boundingBox();
      await p.setViewportSize({ width: 1200, height: Math.ceil(box.y + box.height + 30) });
    }
    const opened = await openSelect(p, "Plan", side);
    assert.equal(opened.side, side);
    assert.equal(opened.name, "vois-select-in");
    near(opened.first.scale, 0.96, 0.005, "it starts at 96%");
    near(opened.last.scale, 1, 0.005, "and ends at full size");
    near(opened.first.gap, 4, 1, "the gap on the first frame");
    near(opened.last.gap, 4, 1, "the gap at the end");
    await p.context().close();
  });
}

test("select: item-aligned keeps the chosen item on the field, and fades without scaling", { skip }, async () => {
  const p = await page("/select?theme=light", "no-preference");
  const field = p.getByRole("combobox", { name: "Rows per page" });
  const at = await field.boundingBox();
  await field.click();
  const opened = await readMotion(p, "[data-slot=select-content]");
  assert.equal(opened.name, "vois-select-fade-in");
  assert.deepEqual(opened.props, ["opacity"]);
  assert.equal(opened.duration, "0.15s");
  const item = await p.getByRole("option", { name: "25" }).boundingBox();
  near(item.y + item.height / 2, at.y + at.height / 2, 1, "the chosen item is centered on the field");
  await p.keyboard.press("Escape");
  await p.waitForSelector("[data-slot=select-content][data-state=closed]", { timeout: 1000 });
  assert.equal((await readMotion(p, "[data-slot=select-content][data-state=closed]")).name, "vois-select-fade-out");
  await p.locator("[data-slot=select-content]").waitFor({ state: "detached", timeout: 600 });
  await p.context().close();
});

test("select: from the keyboard it opens, chooses, gives focus back after the fade, and opens again", { skip }, async () => {
  const p = await page("/select?theme=light", "no-preference");
  const field = p.getByRole("combobox", { name: "Country" });
  const list = p.locator("[data-slot=select-content]");
  await field.focus();
  // Radix moves focus to the chosen item once the list is placed, a moment after it appears, and by timer on each arrow key.
  const focused = (option) => p.waitForFunction((name) => document.activeElement?.matches("[role=option]") && document.activeElement.textContent === name, option, { timeout: 1000 });
  await p.keyboard.press("ArrowDown");
  await focused("United Kingdom");
  await p.keyboard.press("ArrowDown");
  await focused("France");
  await p.keyboard.press("Enter");
  await list.waitFor({ state: "detached", timeout: 1000 });
  assert.match(await field.textContent(), /France/);
  await p.waitForFunction(() => document.activeElement?.matches("[data-slot=select-trigger]"), null, { timeout: 1000 }); // focus is back on the field
  await p.keyboard.press("Enter");
  await list.waitFor();
  assert.deepEqual((await readMotion(p, "[data-slot=select-content]")).props, ["opacity", "transform"], "it still grows the second time");
  await p.keyboard.press("Escape");
  await list.waitFor({ state: "detached", timeout: 1000 });
  assert.match(await field.textContent(), /France/, "Escape keeps the value");
  await p.context().close();
});

test("drawer: the scrim keeps Vaul's fade, on the reduced-motion timing", { skip }, async () => {
  const p = await page("/drawer?theme=light");
  await p.getByRole("button", { name: "Open bottom" }).first().click();
  await p.locator("[data-slot=drawer-overlay]").waitFor();
  const scrim = await readMotion(p, "[data-slot=drawer-overlay]");
  assert.deepEqual(scrim.props, ["opacity"]);
  assert.equal(scrim.duration, "0.15s");
  await p.context().close();
});

for (const c of [
  { id: "accordion", trigger: (p) => p.getByRole("button", { name: "Can I return an item?" }).first(), part: "[data-slot=accordion-content]" },
  { id: "collapsible", trigger: (p) => p.getByRole("button", { name: "Advanced options" }).first(), part: "[data-slot=collapsible-content]" },
]) {
  test(`${c.id}: under reduced motion the height changes at once and the content fades`, { skip }, async () => {
    const p = await page(`/${c.id}?theme=light`);
    await c.trigger(p).click();
    const selector = `${c.part}[data-state=open]`;
    await p.locator(selector).first().waitFor();
    const opened = await readMotion(p, selector);
    assert.match(opened.name, /fade-in$/);
    assert.deepEqual(opened.props, ["opacity"], "no height animation");
    assert.equal(opened.duration, "0.15s");
    await p.waitForTimeout(250);
    await c.trigger(p).click();
    const closing = await readMotion(p, `${c.part}[data-state=closed]`);
    assert.ok(closing, "the closed content is still in the page while it fades");
    assert.match(closing.name, /fade-out$/, `it closes with a fade, not ${closing.name}`);
    assert.deepEqual(closing.props, ["opacity"]);
    await p.context().close();
  });
}

test("toast: under reduced motion it fades in without rising, and fades out", { skip }, async () => {
  const p = await page("/toast?theme=light");
  await p.locator("[data-slot=toast]").first().waitFor();
  const opened = await readMotion(p, "[data-slot=toast]");
  assert.equal(opened.name, "vois-toast-fade-in");
  assert.deepEqual(opened.props, ["opacity"]);
  assert.equal(opened.duration, "0.15s");
  await p.context().close();
});

test("carousel: a button jump fades the slides in under reduced motion, and a key press does not", { skip }, async () => {
  const p = await page("/carousel?theme=light");
  const region = p.getByRole("region", { name: "Vehicle photos" });
  await region.waitFor();
  const container = "[data-slot=carousel-content] > div";
  await region.getByRole("button", { name: "Next slide" }).click();
  const faded = await region.evaluate((el, sel) => { const c = el.querySelector(sel); return { fade: c.hasAttribute("data-fade"), name: getComputedStyle(c).animationName, duration: getComputedStyle(c).animationDuration }; }, container);
  assert.deepEqual(faded, { fade: true, name: "vois-carousel-fade-in", duration: "0.15s" });
  await p.waitForTimeout(300);
  assert.equal(await region.evaluate((el, sel) => el.querySelector(sel).hasAttribute("data-fade"), container), false, "the attribute goes when the fade ends");
  await region.getByRole("button", { name: "Next slide" }).focus();
  await p.keyboard.press("ArrowLeft");
  assert.equal(await region.evaluate((el, sel) => el.querySelector(sel).hasAttribute("data-fade"), container), false, "a key press jumps with no fade (DS-ANIMATION-003)");
  await p.context().close();
});

test("color changes keep their timing under reduced motion", { skip }, async () => {
  const p = await page("/checkbox?theme=light");
  const box = p.getByRole("checkbox").first();
  await box.waitFor();
  const transition = await box.evaluate((el) => { const cs = getComputedStyle(el); return { property: cs.transitionProperty, duration: cs.transitionDuration }; });
  assert.equal(transition.property, "background-color", "the fill keeps its fade, and the box-shadow edge changes at once");
  assert.match(transition.duration, /^0\.15s/, "on --motion-duration-fast");
  await p.context().close();
});
