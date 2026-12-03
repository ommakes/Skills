// Drives the vois-menubar story in a real browser and checks the three behaviors the item adds to Radix: Arrow Up
// opens a menu on its last item, Tab leaves the bar, and the safe polygon (lib/safe-polygon.ts) keeps the pointer from
// switching menus on its way to the open one, and hands over to a trigger it stops on after 50 ms. Needs the `playwright` package and a Chromium; without them the tests are skipped,
// not passed, as in vois-loop/scripts/render-check.test.mjs (private repo only). It builds harness/dist, serves it on a free port, and
// stops the server at the end.
// Run: node registry/scripts/menubar.test.mjs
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

async function open({ clock = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 900, height: 500 } });
  if (clock) await page.clock.install();
  await page.goto(`${base}/menubar`);
  const bar = page.locator('[data-slot="menubar"]').first();
  await bar.locator('[data-slot="menubar-trigger"]').first().waitFor();
  return { page, bar, triggers: bar.locator('[data-slot="menubar-trigger"]') };
}

test("Arrow Up on a trigger opens the menu on its last enabled item", { skip }, async () => {
  const { page, triggers } = await open();
  await triggers.nth(0).focus();
  await page.keyboard.press("ArrowUp");
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-slot") === "menubar-item");
  assert.equal(await triggers.nth(0).getAttribute("data-state"), "open");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Close all windows");
  // Arrow Down still opens it on the first item's side, so the new key did not replace the old one.
  await page.keyboard.press("Escape");
  await triggers.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(() => document.querySelector('[data-slot="menubar-content"]') !== null);
  assert.equal(await triggers.nth(0).getAttribute("data-state"), "open");
  await page.close();
});

test("Tab in an open menu closes it and leaves the bar, forward and back", { skip }, async () => {
  const { page, bar, triggers } = await open();
  // Open with Arrow Up so focus is inside the menu. (The File story sets onOpenAutoFocus, so Arrow Down leaves focus
  // on the trigger, and Tab there is the browser's own move, not the menu's.)
  await triggers.nth(0).focus();
  await page.keyboard.press("ArrowUp");
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-slot") === "menubar-item");
  await page.keyboard.press("Tab");
  await page.waitForFunction(() => document.querySelector('[data-slot="menubar-content"]') === null);
  const inFirstBar = () => bar.evaluate((el) => el.contains(document.activeElement));
  assert.equal(await inFirstBar(), false, "focus left the bar");
  assert.equal(await page.locator('[data-slot="menubar"]').nth(1).evaluate((el) => el.contains(document.activeElement)), true, "focus went to the next tab stop, the second bar");

  // Shift+Tab from a menu in the second bar goes back before that bar, which is the first bar's trigger.
  const second = page.locator('[data-slot="menubar"]').nth(1);
  await second.locator('[data-slot="menubar-trigger"]').first().focus();
  await page.keyboard.press("ArrowUp");
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-slot") === "menubar-item");
  await page.keyboard.press("Shift+Tab");
  await page.waitForFunction(() => document.querySelector('[data-slot="menubar-content"]') === null);
  assert.equal(await second.evaluate((el) => el.contains(document.activeElement)), false);
  assert.equal(await inFirstBar(), true, "Shift+Tab went to the stop before the second bar");
  await page.close();
});

// The pointer tests run on a clock the page cannot move by itself, so "after 50 ms" and "at once" are exact. Playwright's
// own waiting uses real time, so a short real wait lets React finish a state change without moving the page's clock.
// Two trips through the event loop let React commit what a pointer event started; the short wait is for the rest.
const flush = async (page) => {
  for (let i = 0; i < 2; i++) await page.evaluate(() => new Promise((done) => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
  await page.waitForTimeout(40);
};
const stateOf = (triggers, i) => triggers.nth(i).getAttribute("data-state");

async function openFileWithClock() {
  const ctx = await open({ clock: true });
  const { page, triggers } = ctx;
  const file = await triggers.nth(0).boundingBox();
  await page.mouse.move(file.x + 10, file.y + 16);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForSelector('[data-slot="menubar-content"]');
  await page.clock.pauseAt(Date.now() + 5000);
  const edit = await triggers.nth(1).boundingBox();
  const menu = await page.locator('[data-slot="menubar-content"]').first().boundingBox();
  return { ...ctx, file, edit, menu };
}

// Path 1 and the first half of path 2: from the File trigger, down across the Edit trigger and into the open menu.
async function toEdit(page, { file, edit }) {
  await page.mouse.move(file.x + file.width - 6, file.y + file.height - 4);
  await page.mouse.move(edit.x + 6, edit.y + edit.height - 2, { steps: 2 });
}

test("path 1, diagonal: crossing the Edit trigger on the way into the open menu does not switch menus, and never does later", { skip }, async () => {
  const c = await openFileWithClock();
  await toEdit(c.page, c);
  await c.page.mouse.move(c.edit.x + 10, c.menu.y + 40, { steps: 6 });
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 0), "open", "File stays open");
  assert.equal(await stateOf(c.triggers, 1), "closed", "Edit did not take over");
  await c.page.clock.runFor(1000);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 0), "open", "File stays open after the wait: the pointer left Edit, so nothing is handed over");
  assert.equal(await stateOf(c.triggers, 1), "closed");
  await c.page.close();
});

test("path 2, stop: a pointer that stops on Edit on the way is held for 50 ms, then Edit responds", { skip }, async () => {
  const c = await openFileWithClock();
  await toEdit(c.page, c);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "closed", "held at the stop");
  await c.page.clock.runFor(49);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "closed", "49 ms: still held");
  assert.equal(await stateOf(c.triggers, 0), "open");
  await c.page.clock.runFor(1);
  await c.page.waitForFunction(() => document.querySelectorAll('[data-slot="menubar-trigger"]')[1].getAttribute("data-state") === "open");
  assert.equal(await stateOf(c.triggers, 0), "closed", "50 ms: the menu switched to Edit");
  await c.page.clock.runFor(1000);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open", "Edit stays open once File has finished closing");
  assert.equal(await c.page.evaluate(() => document.activeElement?.closest('[data-slot="menubar-content"]') !== null), true, "and focus is still inside the Edit menu, not pulled back to the File trigger");
  await c.page.close();
});

test("a pointer that turns away on Edit switches at once, with no wait", { skip }, async () => {
  const c = await openFileWithClock();
  await toEdit(c.page, c);
  assert.equal(await stateOf(c.triggers, 1), "closed", "held first");
  // Along the bar, away from the menu, and still on Edit. The clock has not moved.
  await c.page.mouse.move(c.edit.x + 20, c.edit.y + c.edit.height - 2);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open", "Edit took over with the clock paused");
  assert.equal(await stateOf(c.triggers, 0), "closed");
  await c.page.close();
});

test("a move along the bar is not held", { skip }, async () => {
  const c = await openFileWithClock();
  await c.page.mouse.move(c.file.x + c.file.width - 2, c.file.y + c.file.height / 2);
  await c.page.mouse.move(c.edit.x + c.edit.width / 2, c.edit.y + c.edit.height / 2, { steps: 6 });
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open", "switched with the clock paused");
  await c.page.close();
});

test("a held trigger the pointer leaves for the page is not handed over", { skip }, async () => {
  const c = await openFileWithClock();
  await toEdit(c.page, c);
  assert.equal(await stateOf(c.triggers, 1), "closed", "held");
  // One jump out of the bar to the right, above the open menu, so the first event after the stop is the pointer leaving Edit.
  await c.page.mouse.move(c.edit.x + c.edit.width + 300, c.edit.y + c.edit.height - 2);
  await c.page.clock.runFor(1000);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "closed", "the pointer is no longer on Edit, so it does not open");
  await c.page.close();
});

// Both switches below used to close the whole bar: the menu that was closing stayed mounted for its exit animation,
// and when focus entered the next menu it dismissed itself, which closed the bar. Run with motion on, as users have it.
test("an arrow key from an open menu to the next menu leaves the next menu open once the first has finished closing", { skip }, async () => {
  const c = await open({ clock: true });
  await c.triggers.nth(0).focus();
  await c.page.keyboard.press("ArrowUp");
  await c.page.waitForFunction(() => document.activeElement?.getAttribute("data-slot") === "menubar-item");
  await c.page.keyboard.press("ArrowRight");
  await flush(c.page);
  await c.page.clock.runFor(1000);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open", "Edit is open");
  assert.equal(await stateOf(c.triggers, 0), "closed", "File is closed");
  await c.page.close();
});

test("Escape in the open menu still closes the bar, and a click outside still closes it", { skip }, async () => {
  const { page, triggers } = await open();
  await triggers.nth(0).focus();
  await page.keyboard.press("ArrowUp");
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-slot") === "menubar-item");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.querySelector('[data-slot="menubar-content"]') === null);
  assert.equal(await stateOf(triggers, 0), "closed");
  await triggers.nth(0).click();
  await page.waitForSelector('[data-slot="menubar-content"]');
  // Radix attaches its outside-press listener one timer tick after the menu mounts. A click before that is ignored,
  // so wait for a tick queued after Radix's own.
  await page.evaluate(() => new Promise((r) => setTimeout(r, 0)));
  await page.mouse.click(5, 480);
  await page.waitForFunction(() => document.querySelector('[data-slot="menubar-content"]') === null);
  assert.equal(await stateOf(triggers, 0), "closed");
  await page.close();
});

test("a click on the held trigger during the hold opens it, and the timer later does not pull focus out of its menu", { skip }, async () => {
  const c = await openFileWithClock();
  await toEdit(c.page, c);
  assert.equal(await stateOf(c.triggers, 1), "closed", "held");
  await c.page.mouse.down();
  await c.page.mouse.up();
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open", "the click opened Edit");
  const inMenu = () => c.page.evaluate(() => document.activeElement?.closest('[data-slot="menubar-content"]') !== null);
  await c.page.clock.runFor(1000);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open");
  assert.equal(await inMenu(), true, "focus is still in the Edit menu, not pulled back to the trigger");
  await c.page.close();
});

test("a pointer that left the bar and comes back is not drawn from where it left", { skip }, async () => {
  const c = await openFileWithClock();
  await c.page.mouse.move(c.file.x + c.file.width - 6, c.file.y + c.file.height - 4);
  await c.page.mouse.move(850, 450); // out of the bar and its menu, to the page
  await flush(c.page);
  // From the File trigger's lower edge this point on Edit would be inside the shape. Coming from the page it is not.
  await c.page.mouse.move(c.edit.x + 6, c.edit.y + c.edit.height - 2);
  await flush(c.page);
  assert.equal(await stateOf(c.triggers, 1), "open", "Edit took over at once, with the clock paused");
  await c.page.close();
});
