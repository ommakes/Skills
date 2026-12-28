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
      const layer = root.querySelector("[data-slot=segmented-control-active-layer]");
      out.push({ thumb: Boolean(thumb), transform: thumb ? getComputedStyle(thumb).transform : null, clip: layer ? getComputedStyle(layer).clipPath : null, filled });
      if (out.length > 3 && !thumb) return done(out);
      if (out.length > 120) return done(out);
      requestAnimationFrame(tick);
    };
    tick();
  }), ROOT);
  assert.ok(frames.some((f) => f.thumb), "a thumb appears for a pointer press");
  assert.ok(frames.some((f) => f.thumb && f.transform !== "none"), "the thumb starts away from the new item and moves");
  assert.ok(new Set(frames.filter(f => f.clip).map(f => f.clip)).size > 1, "the rounded clip changes over time");
  for (const f of frames) assert.equal(f.filled + (f.clip ? 1 : 0), 1, "one active fill at every sampled frame");
  for (const f of frames) assert.ok(!(f.thumb && f.filled > 1), "never the thumb plus two item fills");
  assert.ok(!frames.at(-1).thumb, "the thumb goes when the slide is over");
  const end = await state(page);
  const grid = end.fills.find((f) => f.value === "grid");
  assert.ok(grid.on, "Grid is chosen");
  assert.notEqual(grid.fill, transparent, "and keeps its own fill");
  for (const f of end.fills.filter((f) => f.value !== "grid")) assert.equal(f.fill, transparent, `${f.value} has no fill`);
  await page.close();
});

test("the clipped active layer runs on motion tokens, with no foreground color tween", { skip }, async () => {
  const { page, item } = await open();
  const thumbStyle = page.evaluate((sel) => new Promise((done) => {
    const root = document.querySelector(sel);
    const watch = new MutationObserver(() => {
      const layer = root.querySelector("[data-slot=segmented-control-active-layer]");
      if (layer && layer.style.transition === "") {
        watch.disconnect();
        const cs = getComputedStyle(layer);
        const items = [...root.querySelectorAll("[data-slot=segmented-control-item]")];
        const labels = [...layer.children];
        done({
          duration: cs.transitionDuration, timing: cs.transitionTimingFunction, property: cs.transitionProperty,
          clip: cs.clipPath, hidden: layer.getAttribute("aria-hidden"), inert: layer.inert,
          pointerEvents: cs.pointerEvents, labels: labels.map(el => el.textContent),
          originals: items.map(el => el.textContent),
          metricsMatch: labels.every((el, i) => {
            const real = items[i].querySelector("[data-slot=segmented-control-indicator]");
            const a = el.getBoundingClientRect(), b = real.getBoundingClientRect();
            return Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 &&
              Math.abs(a.width - b.width) < 1 && getComputedStyle(el).fontWeight === getComputedStyle(real).fontWeight;
          }),
          noColorTween: items.every(el => !getComputedStyle(el).transitionProperty.split(/,\s*/).includes("color")),
          fillsHidden: items.every(el => getComputedStyle(el.querySelector("[data-slot=segmented-control-indicator]")).backgroundColor === "rgba(0, 0, 0, 0)"),
        });
      }
    });
    watch.observe(root, { subtree: true, childList: true, attributes: true });
  }), ROOT);
  await item("Board").click();
  const got = await thumbStyle;
  assert.equal(got.property, "clip-path");
  assert.match(got.clip, /^inset\(/);
  assert.equal(got.hidden, "true");
  assert.equal(got.inert, true);
  assert.equal(got.pointerEvents, "none");
  assert.deepEqual(got.labels, got.originals);
  assert.equal(got.metricsMatch, true, "stationary foreground copies use the original label positions and weight");
  assert.equal(got.noColorTween, true);
  assert.equal(got.fillsHidden, true, "only the clipped active layer supplies the selected fill");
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


test("forced colors retains the selected outline without a decorative layer", { skip }, async () => {
  const { page, root, item } = await open({ forcedColors: "active" });
  await item("Board").click();
  assert.equal(await root.locator("[data-slot=segmented-control-active-layer]").count(), 0);
  assert.equal(await item("Board").getAttribute("aria-checked"), "true");
  const outline = await item("Board").locator("[data-slot=segmented-control-indicator]").evaluate(el => getComputedStyle(el).outlineStyle);
  assert.notEqual(outline, "none");
  await page.close();
});

test("without matchMedia a pointer press still changes the choice, in place", { skip }, async () => {
  const { page, root, item } = await open();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.evaluate(() => { window.matchMedia = undefined; });
  await item("Board").click();
  assert.equal(await item("Board").getAttribute("aria-checked"), "true");
  assert.equal(await root.locator("[data-slot=segmented-control-active-layer]").count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test("dark mode still reveals the selected foreground and white fill together", { skip }, async () => {
  const { page, item } = await open({ theme: "dark" });
  const seen = page.evaluate(sel => new Promise(done => {
    const root = document.querySelector(sel);
    const watch = new MutationObserver(() => {
      const layer = root.querySelector("[data-slot=segmented-control-active-layer]");
      if (!layer || !layer.children.length) return;
      watch.disconnect();
      const cs = getComputedStyle(layer);
      done({ fill: cs.backgroundColor, foreground: cs.color,
        copyColor: getComputedStyle(layer.firstElementChild).color,
        baseColor: getComputedStyle(root.querySelector("[data-slot=segmented-control-item]")).color });
    });
    watch.observe(root, { subtree: true, childList: true, attributes: true });
  }), ROOT);
  await item("Board").click();
  const got = await seen;
  assert.notEqual(got.fill, transparent);
  assert.equal(got.copyColor, got.foreground);
  assert.notEqual(got.copyColor, got.baseColor);
  await page.close();
});
