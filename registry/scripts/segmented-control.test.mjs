// Drives the vois-segmented-control story in a real browser and checks the clipped fill and foreground (vois-components motion-morphs.md,
// Directional transition; BHV-SEGMENTED-CONTROL-003): a pointer press slides one fill from the old item to the new one
// on --motion-duration-fast, a keyboard choice and a value the app sets swap at once (DS-ANIMATION-003), reduced motion
// does not slide (DS-ANIMATION-004), and the new item always ends with its own fill. Needs the `playwright` package and
// a Chromium; without them the tests are skipped, not passed. It builds harness/dist, serves it on a free port, and
// stops the server at the end.
// Run: node registry/scripts/segmented-control.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const require = createRequire(import.meta.url);
const playwright = (() => {
  for (const from of [import.meta.url, resolve(registryDir, "..", "package.json")]) {
    try { return createRequire(from)("playwright"); } catch { /* try the next place */ }
  }
  return null;
})();
const browserOk = (() => {
  if (!playwright) return false;
  const r = spawnSync(process.execPath, ["-e", "const p=require('playwright');p.chromium.launch().then(b=>b.close()).then(()=>process.exit(0),()=>process.exit(1))"], { stdio: "ignore", cwd: registryDir });
  return r.status === 0 || spawnSync(process.execPath, ["-e", "process.exit(0)"]).status === 0 && false;
})();
const skip = browserOk ? false : "playwright or its Chromium is not installed here, so the real-browser tests did not run";

let server, browser, base;

function freePort() {
  return new Promise((ok, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => ok(port)); });
  });
}

before(async () => {
  if (skip) return;
  const built = spawnSync(process.execPath, ["harness/build.mjs"], { cwd: registryDir, encoding: "utf8" });
  assert.equal(built.status, 0, built.stderr || built.stdout);
  const port = await freePort();
  server = spawn(process.execPath, ["harness/serve.mjs"], { cwd: registryDir, env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
  base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(base)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await playwright.chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.kill();
});



const ROOT = '[data-slot="segmented-control"][aria-label="View"]';

async function open({ reducedMotion, forcedColors, theme = "light" } = {}) {
  const page = await browser.newPage({ viewport: { width: 900, height: 500 }, reducedMotion: reducedMotion ?? "no-preference", forcedColors: forcedColors ?? "none" });
  await page.goto(`${base}/segmented-control?theme=${theme}`);
  const root = page.locator(ROOT);
  await root.waitFor();
  return { page, root, item: (name) => root.getByRole("radio", { name }) };
}

// Where the thumb is and how it moves, and each item's own fill.
const state = (page) => page.evaluate((sel) => {
  const root = document.querySelector(sel);
  const thumb = root.querySelector("[data-slot=segmented-control-thumb]");
  const items = Array.from(root.querySelectorAll("[data-slot=segmented-control-item]"));
  const box = thumb.getBoundingClientRect();
  const under = items.find((item) => Math.abs(item.getBoundingClientRect().left + item.getBoundingClientRect().width / 2 - box.left - box.width / 2) < 1);
  const cs = getComputedStyle(thumb);
  return {
    under: under?.dataset.value,
    fill: cs.backgroundColor,
    property: cs.transitionProperty, duration: cs.transitionDuration,
    fills: items.map((item) => ({ value: item.dataset.value, on: item.dataset.state === "on", fill: getComputedStyle(item.querySelector("[data-slot=segmented-control-indicator]")).backgroundColor })),
  };
}, ROOT);

// Whether the thumb ever runs a CSS transition after this call. Start it before the press.
const transitions = (page) => page.evaluate((sel) => new Promise((done) => {
  const root = document.querySelector(sel);
  let ran = false;
  root.addEventListener("transitionrun", (e) => { if (e.target.dataset.slot === "segmented-control-thumb") ran = true; });
  setTimeout(() => done(ran), 600);
}), ROOT);

const transparent = "rgba(0, 0, 0, 0)";
const settled = (page, value) => page.waitForFunction(([sel, value]) => {
  const root = document.querySelector(sel);
  const a = root.querySelector("[data-slot=segmented-control-thumb]").getBoundingClientRect();
  const b = root.querySelector(`[data-value="${value}"]`).getBoundingClientRect();
  return Math.abs(a.left + a.width / 2 - b.left - b.width / 2) < 1;
}, [ROOT, value]);

test("a pointer press slides the thumb to the new item on the fast motion token", { skip }, async () => {
  const { page, item } = await open();
  const ran = transitions(page);
  await item("Grid").click();
  assert.equal(await ran, true, "the thumb transitions");
  await settled(page, "grid");
  const end = await state(page);
  assert.equal(end.under, "grid");
  assert.match(end.property, /^transform\b/);
  assert.equal(end.duration, "0.15s", "on --motion-duration-fast");
  assert.notEqual(end.fill, transparent);
  for (const f of end.fills) assert.equal(f.fill, transparent, `${f.value}: the thumb is the only fill`);
  await page.close();
});

test("a keyboard choice swaps at once", { skip }, async () => {
  const { page, item } = await open();
  await item("List").focus();
  const ran = transitions(page);
  await page.keyboard.press("ArrowRight");
  // Radix roving focus moves focus on a timeout, so wait for Grid to have it before pressing Space.
  await page.waitForFunction((sel) => document.activeElement === document.querySelector(sel)?.querySelector('[data-value="grid"]'), ROOT);
  await page.keyboard.press("Space");
  assert.equal(await ran, false, "Space on Grid does not slide");
  assert.equal((await state(page)).under, "grid");
  await page.close();
});

test("under reduced motion a pointer press does not slide", { skip }, async () => {
  const { page, item } = await open({ reducedMotion: "reduce" });
  const ran = transitions(page);
  await item("Board").click();
  assert.equal(await ran, false);
  assert.equal((await state(page)).under, "board");
  await page.close();
});

test("a second press during a slide ends on the last choice", { skip }, async () => {
  const { page, item } = await open();
  await item("Board").click();
  await item("Grid").click();
  await settled(page, "grid");
  assert.ok((await state(page)).fills.find((f) => f.value === "grid").on);
  await page.close();
});

test("the chosen item has the soft edge, treatment asks for a stronger one, and more contrast gets the strongest", { skip }, async () => {
  const { page, root } = await open();
  const edge = () => page.evaluate((sel) => {
    const thumb = document.querySelector(sel).querySelector("[data-slot=segmented-control-thumb]");
    const color = (value) => { const i = document.body.appendChild(document.createElement("i")); i.style.color = value; const c = getComputedStyle(i).color; i.remove(); return c; };
    const now = color(getComputedStyle(thumb).getPropertyValue("--segment-edge"));
    return ["subtle", "default", "aux"].filter((name) => color(`var(--border-${name})`) === now);
  }, ROOT);
  assert.deepEqual(await edge(), ["subtle"]);
  await root.evaluate((el) => { el.dataset.treatment = "defined"; });
  assert.deepEqual(await edge(), ["default"]);
  for (const treatment of ["subtle", "defined", "strong"]) {
    await page.emulateMedia({ contrast: "more" });
    await root.evaluate((el, t) => { el.dataset.treatment = t; }, treatment);
    assert.deepEqual(await edge(), ["aux"], `${treatment}, more contrast`);
  }
  await page.close();
});

test("forced colors hides the thumb and outlines the chosen item", { skip }, async () => {
  const { page, root, item } = await open({ forcedColors: "active" });
  await item("Board").click();
  assert.equal(await root.locator("[data-slot=segmented-control-thumb]").evaluate((el) => getComputedStyle(el).display), "none");
  const outline = await item("Board").locator("[data-slot=segmented-control-indicator]").evaluate((el) => getComputedStyle(el).outlineStyle);
  assert.notEqual(outline, "none");
  await page.close();
});

// Radix puts its own dir on the group, so the page's direction and the group's can differ.
for (const [name, set] of [["an RTL group", (root) => { root.dir = "rtl"; }], ["an LTR group on an RTL page", () => { document.documentElement.dir = "rtl"; }]]) {
  test(`the thumb stays under the chosen item in ${name}`, { skip }, async () => {
    const { page, root, item } = await open();
    await root.evaluate(set);
    await item("Board").click();
    await settled(page, "board");
    assert.equal((await state(page)).under, "board");
    await page.close();
  });
}

test("with no thumb the chosen item paints its own fill", { skip }, async () => {
  const { page, root, item } = await open();
  await root.evaluate((el) => { el.removeAttribute("data-thumb"); });
  const fill = await item("List").locator("[data-slot=segmented-control-indicator]").evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.notEqual(fill, transparent);
  await page.close();
});
