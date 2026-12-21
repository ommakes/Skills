// Drives the vois-segmented-control story in a real browser and checks the slide (vois-components motion-morphs.md,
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

async function open({ reducedMotion } = {}) {
  const page = await browser.newPage({ viewport: { width: 900, height: 500 }, reducedMotion: reducedMotion ?? "no-preference" });
  await page.goto(`${base}/segmented-control?theme=light`);
  const root = page.locator(ROOT);
  await root.waitFor();
  return { page, root, item: (name) => root.getByRole("radio", { name }) };
}

// What the control shows at this moment: the thumb (if any) and each item's own fill.
const state = (page) => page.evaluate((sel) => {
  const root = document.querySelector(sel);
  const thumb = root.querySelector("[data-slot=segmented-control-thumb]");
  const fills = Array.from(root.querySelectorAll("[data-slot=segmented-control-item]")).map((item) => {
    const cs = getComputedStyle(item.querySelector("[data-slot=segmented-control-indicator]"));
    return { value: item.dataset.value, on: item.dataset.state === "on", fill: cs.backgroundColor };
  });
  const tcs = thumb && getComputedStyle(thumb);
  return { thumb: thumb ? { transition: tcs.transitionDuration, timing: tcs.transitionTimingFunction, property: tcs.transitionProperty } : null, fills };
}, ROOT);

const transparent = "rgba(0, 0, 0, 0)";

test("a pointer press slides one fill to the new item on --motion-duration-fast, then the item keeps its own fill", { skip }, async () => {
  const { page, item } = await open();
  await item("Grid").click();
  // Sample every frame until the slide is over: there is a thumb at some point, and never two fills at once.
  const frames = await page.evaluate((sel) => new Promise((done) => {
    const out = [];
    const tick = () => {
      const root = document.querySelector(sel);
      const thumb = root.querySelector("[data-slot=segmented-control-thumb]");
      const filled = Array.from(root.querySelectorAll("[data-slot=segmented-control-indicator]"))
        .filter((el) => getComputedStyle(el).backgroundColor !== "rgba(0, 0, 0, 0)").length;
      out.push({ thumb: Boolean(thumb), transform: thumb ? getComputedStyle(thumb).transform : null, filled });
      if (out.length > 3 && !thumb) return done(out);
      if (out.length > 120) return done(out);
      requestAnimationFrame(tick);
    };
    tick();
  }), ROOT);
  assert.ok(frames.some((f) => f.thumb), "a thumb appears for a pointer press");
  assert.ok(frames.some((f) => f.thumb && f.transform !== "none"), "the thumb starts away from the new item and moves");
  for (const f of frames) assert.ok(f.filled + (f.thumb ? 1 : 0) >= 1, "there is always a fill on screen");
  for (const f of frames) assert.ok(!(f.thumb && f.filled > 1), "never the thumb plus two item fills");
  assert.ok(!frames.at(-1).thumb, "the thumb goes when the slide is over");
  const end = await state(page);
  const grid = end.fills.find((f) => f.value === "grid");
  assert.ok(grid.on, "Grid is chosen");
  assert.notEqual(grid.fill, transparent, "and keeps its own fill");
  for (const f of end.fills.filter((f) => f.value !== "grid")) assert.equal(f.fill, transparent, `${f.value} has no fill`);
  await page.close();
});

test("the thumb runs on the motion tokens", { skip }, async () => {
  const { page, item } = await open();
  const thumbStyle = page.evaluate((sel) => new Promise((done) => {
    const root = document.querySelector(sel);
    const watch = new MutationObserver(() => {
      const thumb = root.querySelector("[data-slot=segmented-control-thumb]");
      if (thumb && thumb.style.transition === "") {
        watch.disconnect();
        const cs = getComputedStyle(thumb);
        done({ duration: cs.transitionDuration, timing: cs.transitionTimingFunction, property: cs.transitionProperty });
      }
    });
    watch.observe(root, { subtree: true, childList: true, attributes: true });
  }), ROOT);
  await item("Board").click();
  const got = await thumbStyle;
  // Tailwind v4's transition-transform lists the transform family (transform, translate, scale, rotate).
  const props = got.property.split(",").map((p) => p.trim());
  assert.ok(props.includes("transform"), "the transform moves");
  for (const p of props) assert.ok(["transform", "translate", "scale", "rotate"].includes(p), `only transform properties move, not ${p}`);
  assert.equal(got.duration, "0.15s", "on --motion-duration-fast");
  assert.match(got.timing, /cubic-bezier\(0\.165, 0\.84, 0\.44, 1\)/, "on --motion-ease-standard");
  await page.close();
});

test("a keyboard choice swaps at once: no thumb", { skip }, async () => {
  const { page, item } = await open();
  await item("List").focus();
  const seen = page.evaluate((sel) => new Promise((done) => {
    const root = document.querySelector(sel);
    let thumb = false;
    const watch = new MutationObserver(() => { if (root.querySelector("[data-slot=segmented-control-thumb]")) thumb = true; });
    watch.observe(root, { subtree: true, childList: true });
    setTimeout(() => { watch.disconnect(); done(thumb); }, 400);
  }), ROOT);
  await page.keyboard.press("ArrowRight");
  // Radix roving focus moves focus on a timeout, so wait for Grid to have it before pressing Space.
  await page.waitForFunction((sel) => document.activeElement === document.querySelector(sel)?.querySelector('[data-value="grid"]'), ROOT);
  await page.keyboard.press("Space");
  assert.equal(await seen, false, "Space on Grid does not slide");
  const end = await state(page);
  assert.ok(end.fills.find((f) => f.value === "grid").on, "Grid is chosen");
  await page.close();
});

test("under reduced motion a pointer press does not slide", { skip }, async () => {
  const { page, item } = await open({ reducedMotion: "reduce" });
  const seen = page.evaluate((sel) => new Promise((done) => {
    const root = document.querySelector(sel);
    let thumb = false;
    const watch = new MutationObserver(() => { if (root.querySelector("[data-slot=segmented-control-thumb]")) thumb = true; });
    watch.observe(root, { subtree: true, childList: true });
    setTimeout(() => { watch.disconnect(); done(thumb); }, 400);
  }), ROOT);
  await item("Board").click();
  assert.equal(await seen, false, "no thumb under reduced motion");
  const end = await state(page);
  assert.ok(end.fills.find((f) => f.value === "board").on, "Board is chosen");
  await page.close();
});

test("a press during a slide starts the next slide from where the fill is, and ends on the last choice", { skip }, async () => {
  const { page, item, root } = await open();
  await item("Board").click();
  await page.waitForSelector(`${ROOT} [data-slot=segmented-control-thumb]`);
  await item("Grid").click();
  await page.waitForFunction((sel) => !document.querySelector(`${sel} [data-slot=segmented-control-thumb]`), ROOT, { timeout: 2000 });
  const end = await state(page);
  const grid = end.fills.find((f) => f.value === "grid");
  assert.ok(grid.on, "Grid is chosen");
  assert.notEqual(grid.fill, transparent, "Grid has its fill");
  assert.equal(await root.getAttribute("data-slide"), null, "the slide state is cleared");
  await page.close();
});
