// Drives the vois-dropdown-menu story in a real browser and checks what the item adds to Radix for submenus: the safe
// polygon (lib/safe-polygon.ts) holds an item the pointer crosses on its way to the open submenu, however slowly, hands
// over to the item the pointer stops on after 50 ms, and lets go at once when the pointer turns away; and Escape in a
// submenu closes only the submenu. Needs the `playwright` package and a Chromium; without them the tests are skipped,
// not passed. It builds harness/dist, serves it on a free port, and stops the server at the end.
// Run: node registry/scripts/dropdown-menu.test.mjs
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


// Two trips through the event loop let React commit what a pointer event started; the short real wait is for the rest.
const flush = async (page) => {
  for (let i = 0; i < 2; i++) await page.evaluate(() => new Promise((done) => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
  await page.waitForTimeout(40);
};

// The pointer tests run on a clock the page cannot move by itself, so "after 50 ms" and "at once" are exact.
async function openMenu() {
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  await page.clock.install();
  await page.goto(`${base}/dropdown-menu?theme=light`);
  const trigger = page.getByRole("button", { name: "Options" }).first();
  await trigger.waitFor();
  const t = await trigger.boundingBox();
  await page.mouse.move(t.x + 10, t.y + 10);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForSelector('[data-slot="dropdown-menu-content"]');
  await page.clock.pauseAt(Date.now() + 5000);
  const box = (name) => page.locator(`[role^="menuitem"]`, { hasText: name }).first().boundingBox();
  const share = await box("Share");
  // Hover Share until its submenu opens (Radix waits 100 ms).
  await page.mouse.move(share.x + 10, share.y + share.height / 2);
  await flush(page);
  await page.clock.runFor(150);
  await page.waitForSelector('[data-slot="dropdown-menu-sub-content"]');
  await flush(page);
  const email = await page.locator('[data-slot="dropdown-menu-sub-content"] [role="menuitem"]', { hasText: "Email" }).boundingBox();
  const del = await box("Delete");
  return { page, trigger, share, email, del };
}
const shareState = (c) => c.page.locator('[data-slot="dropdown-menu-sub-trigger"]').getAttribute("data-state");
const focused = (c) => c.page.evaluate(() => document.activeElement?.textContent?.trim() ?? null);

// From the bottom of Share toward Email, which sits lower than Share's bottom edge, so the straight line runs through
// the Delete row while it is still inside the parent menu.
const start = (c) => ({ x: c.share.x + 10, y: c.share.y + c.share.height - 3 });
const target = (c) => ({ x: c.email.x + c.email.width / 2, y: c.email.y + c.email.height / 2 });
async function cross(c) {
  const s = start(c);
  await c.page.mouse.move(s.x, s.y);
  const e = target(c);
  // Stop partway, inside the Delete row, short of the parent's right edge.
  const mid = { x: c.share.x + c.share.width - 40, y: c.del.y + 6 };
  await c.page.mouse.move(mid.x, mid.y, { steps: 3 });
  return { s, e, mid };
}

test("diagonal: crossing Delete on the way to Email does not close the submenu or pick Delete", { skip }, async () => {
  const c = await openMenu();
  const { e } = await cross(c);
  await flush(c.page);
  assert.notEqual(await focused(c), "Delete", "Delete was not picked while the pointer crossed it");
  assert.equal(await shareState(c), "open", "the submenu is still open");
  await c.page.mouse.move(e.x, e.y, { steps: 6 });
  await flush(c.page);
  assert.equal(await shareState(c), "open");
  assert.equal(await focused(c), "Email", "the pointer arrived and Email responds");
  await c.page.close();
});

test("slow: a path that takes longer than Radix's 300 ms window is still held", { skip }, async () => {
  const c = await openMenu();
  const { mid, e } = await cross(c);
  // From inside the Delete row toward Email in small steps, 40 ms apart: 480 ms in all, and never 50 ms in one place.
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    await c.page.mouse.move(mid.x + (e.x - mid.x) * f * 0.6, mid.y + (e.y - mid.y) * f * 0.6);
    await c.page.clock.runFor(40);
    await flush(c.page);
    assert.notEqual(await focused(c), "Delete", `step ${i}: Delete was not picked`);
    assert.equal(await shareState(c), "open", `step ${i}: the submenu stayed open`);
  }
  await c.page.close();
});

test("stop: a pointer that stops on Delete inside the shape is held for 50 ms, then Delete responds", { skip }, async () => {
  const c = await openMenu();
  await cross(c);
  await flush(c.page);
  assert.notEqual(await focused(c), "Delete", "held at the stop");
  await c.page.clock.runFor(49);
  await flush(c.page);
  assert.notEqual(await focused(c), "Delete", "49 ms: still held");
  assert.equal(await shareState(c), "open");
  await c.page.clock.runFor(1);
  await c.page.waitForFunction(() => document.activeElement?.textContent?.trim() === "Delete");
  await c.page.clock.runFor(500);
  await flush(c.page);
  assert.equal(await focused(c), "Delete", "50 ms: Delete took over and keeps focus");
  assert.equal(await shareState(c), "closed", "the submenu closed because focus moved to Delete");
  await c.page.close();
});

test("a pointer that turns away on Delete switches at once, with no wait", { skip }, async () => {
  const c = await openMenu();
  const { mid } = await cross(c);
  assert.notEqual(await focused(c), "Delete", "held first");
  // Left and down, away from the submenu, still on Delete. The clock has not moved.
  await c.page.mouse.move(mid.x - 60, c.del.y + c.del.height - 4);
  await flush(c.page);
  assert.equal(await focused(c), "Delete");
  assert.equal(await shareState(c), "closed");
  await c.page.close();
});

test("Escape in a submenu closes only the submenu; a second Escape closes the menu", { skip }, async () => {
  const c = await openMenu();
  const e = target(c);
  await c.page.mouse.move(start(c).x, start(c).y);
  await c.page.mouse.move(e.x, e.y, { steps: 4 });
  await flush(c.page);
  await c.page.keyboard.press("Escape");
  await flush(c.page);
  assert.equal(await c.page.locator('[data-slot="dropdown-menu-content"]').count(), 1, "the menu is still there");
  assert.equal(await shareState(c), "closed", "the submenu closed");
  assert.equal(await focused(c), "Share", "focus went back to the item that opened it");
  // This one waits for the fade. The next test presses both Escapes with no wait.
  await c.page.waitForFunction(() => document.querySelector('[data-slot="dropdown-menu-sub-content"]') === null);
  await c.page.keyboard.press("Escape");
  await c.page.clock.runFor(500);
  await flush(c.page);
  await c.page.waitForFunction(() => document.querySelector('[data-slot="dropdown-menu-content"]') === null);
  assert.match(await focused(c), /Options$/, "the second Escape closed the menu and focus is on its trigger");
  await c.page.close();
});

test("two Escapes in a row, with no wait for the submenu to fade, close the submenu and then the menu", { skip }, async () => {
  const c = await openMenu();
  const e = target(c);
  await c.page.mouse.move(start(c).x, start(c).y);
  await c.page.mouse.move(e.x, e.y, { steps: 4 });
  await flush(c.page);
  await c.page.keyboard.press("Escape");
  await c.page.keyboard.press("Escape"); // the submenu is still mounted for its exit animation
  await c.page.clock.runFor(500);
  await flush(c.page);
  await c.page.waitForFunction(() => document.querySelector('[data-slot="dropdown-menu-content"]') === null);
  assert.match(await focused(c), /Options$/, "the menu closed and focus is on its trigger");
  await c.page.close();
});
