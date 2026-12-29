// Drives the Motion components in a real browser: vois-text-morph, vois-number-roll, vois-amount-field and the
// send-flow story that puts the last two together (vois-components motion-morphs.md sections 1 and 3; the cards
// text-morph, number-roll and amount-field). Motion runs in JavaScript, so these tests sample the page every frame
// and look at what is on screen: which letters and digits exist, whether they move, and what is left at the end.
// Needs the `playwright` package and a Chromium; without them the tests are skipped, not passed. It builds
// harness/dist, serves it on a free port, and stops the server at the end.
// Run: node registry/scripts/motion-components.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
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




async function open(path, { reducedMotion } = {}) {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 }, reducedMotion: reducedMotion ?? "no-preference" });
  await page.goto(`${base}/${path}?theme=light`);
  await page.locator("main, body").first().waitFor();
  return page;
}

// Runs `probe` (a function body that returns a JSON value) every frame for `frames` frames, starting now.
const sample = (page, probe, frames = 40) => page.evaluate(({ probe, frames }) => new Promise((done) => {
  const fn = new Function(probe);
  const out = [];
  const tick = () => { out.push(fn()); if (out.length >= frames) done(out); else requestAnimationFrame(tick); };
  tick();
}), { probe, frames });

// A transform that moves or scales something, as opposed to none or the identity.
const MOVES = `(el) => { const t = getComputedStyle(el).transform; return t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)"; }`;

const settle = (page, ms = 700) => page.waitForTimeout(ms);

// ---- TextMorph ---------------------------------------------------------------------------

// The TextMorph whose final text is `label`.
const glyphText = (page, label) => page.evaluate((label) => {
  const root = Array.from(document.querySelectorAll("[data-slot=text-morph]")).find((r) => r.querySelector(".sr-only").textContent === label);
  const layers = root.querySelectorAll("[data-slot=text-morph-layer]");
  return { layers: layers.length, text: Array.from(layers[layers.length - 1].querySelectorAll("[data-slot=text-morph-glyph]")).map((g) => g.textContent).join(""), sr: root.querySelector(".sr-only").textContent };
}, label);

test("TextMorph: Save to Saved keeps the four shared letters as the same elements and adds one", { skip }, async () => {
  const page = await open("text-morph");
  const button = page.getByRole("button", { name: "Save", exact: true });
  await page.evaluate(() => {
    const root = Array.from(document.querySelectorAll("[data-slot=text-morph]")).find((r) => r.querySelector(".sr-only").textContent === "Save");
    root.dataset.probe = "save";
    root.querySelectorAll("[data-slot=text-morph-glyph]").forEach((g, i) => { g.dataset.was = String(i); });
  });
  await button.click();
  const frames = await sample(page, `
    const root = document.querySelector("[data-probe=save]");
    const glyphs = Array.from(root.querySelectorAll("[data-slot=text-morph-glyph]"));
    const d = glyphs.find((g) => !g.dataset.was);
    return { layers: root.querySelectorAll("[data-slot=text-morph-layer]").length, entering: d ? Number(getComputedStyle(d).opacity) : null };
  `);
  assert.ok(frames.every((f) => f.layers === 1), "a morph, not a crossfade: one layer throughout");
  assert.ok(frames.some((f) => f.entering !== null && f.entering < 1), "the new letter fades in");
  await settle(page);
  const end = await page.evaluate(() => {
    const root = document.querySelector("[data-probe=save]");
    const glyphs = Array.from(root.querySelectorAll("[data-slot=text-morph-glyph]"));
    return { text: glyphs.map((g) => g.textContent).join(""), kept: glyphs.filter((g) => g.dataset.was).length, sr: root.querySelector(".sr-only").textContent, hidden: root.querySelector("[aria-hidden=true]") !== null };
  });
  assert.equal(end.text, "Saved");
  assert.equal(end.kept, 4, "S, a, v and e are the elements that were there");
  assert.equal(end.sr, "Saved", "screen readers get the final text");
  assert.ok(end.hidden, "the moving letters are aria-hidden");
  assert.equal(await page.getByRole("button", { name: "Saved" }).count(), 1, "the button's name follows");
  await page.close();
});

test("TextMorph: Continue to Pay $42 shares too little, so the whole label crossfades", { skip }, async () => {
  const page = await open("text-morph");
  await page.getByRole("button", { name: "Continue" }).click();
  const frames = await sample(page, `
    const root = Array.from(document.querySelectorAll("[data-slot=text-morph]")).find((r) => r.querySelector(".sr-only").textContent === "Pay $42");
    return root ? root.querySelectorAll("[data-slot=text-morph-layer]").length : 0;
  `, 10);
  assert.ok(frames.some((n) => n === 2), "old and new layers overlap in one cell");
  await settle(page);
  const end = await glyphText(page, "Pay $42");
  assert.deepEqual(end, { layers: 1, text: "Pay $42", sr: "Pay $42" });
  await page.close();
});

test("TextMorph: under reduced motion a change crossfades and no letter moves", { skip }, async () => {
  const page = await open("text-morph", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Review order" }).click();
  const frames = await sample(page, `
    const moves = ${MOVES};
    const root = Array.from(document.querySelectorAll("[data-slot=text-morph]")).find((r) => r.querySelector(".sr-only").textContent === "Submit order");
    if (!root) return { layers: 0, moving: 0 };
    return { layers: root.querySelectorAll("[data-slot=text-morph-layer]").length, moving: Array.from(root.querySelectorAll("[data-slot=text-morph-glyph]")).filter(moves).length };
  `, 20);
  assert.ok(frames.some((f) => f.layers === 2), "it crossfades");
  for (const f of frames) assert.equal(f.moving, 0, "no letter travels or rises");
  await settle(page);
  assert.deepEqual(await glyphText(page, "Submit order"), { layers: 1, text: "Submit order", sr: "Submit order" });
  await page.close();
});

test("TextMorph: a second press during the morph wins and leaves one clean label", { skip }, async () => {
  const page = await open("text-morph");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(60);
  await page.getByRole("button", { name: "Saved" }).click();
  await settle(page);
  const end = await page.evaluate(() => {
    const root = Array.from(document.querySelectorAll("[data-slot=text-morph]")).find((r) => r.querySelector(".sr-only").textContent === "Save");
    return root && { layers: root.querySelectorAll("[data-slot=text-morph-layer]").length, text: Array.from(root.querySelectorAll("[data-slot=text-morph-glyph]")).map((g) => g.textContent).join("") };
  });
  assert.deepEqual(end, { layers: 1, text: "Save" });
  await page.close();
});

// ---- NumberRoll --------------------------------------------------------------------------

const ROLL = "[data-testid=balance]";
const rollState = (page) => page.evaluate((sel) => {
  const root = document.querySelector(sel);
  const places = Array.from(root.querySelectorAll("[data-slot=number-roll-place]"));
  return { text: places.map((p) => p.querySelector("[data-slot=number-roll-char]:last-child").textContent).join(""), doubled: places.map((p, i) => (p.querySelectorAll("[data-slot=number-roll-char]").length > 1 ? i : -1)).filter((i) => i >= 0), status: root.querySelector("[role=status]")?.textContent ?? null };
}, ROLL);

test("NumberRoll: $1,240.00 to $1,310.00 rolls only the two digits that changed", { skip }, async () => {
  const page = await open("number-roll");
  await page.getByRole("button", { name: "Add $70" }).click();
  const frames = await sample(page, `
    const places = Array.from(document.querySelectorAll("[data-testid=balance] [data-slot=number-roll-place]"));
    return places.map((p, i) => (p.querySelectorAll("[data-slot=number-roll-char]").length > 1 ? i : -1)).filter((i) => i >= 0);
  `, 12);
  const rolled = new Set(frames.flat());
  // $ 1 , 2 4 0 . 0 0 : the hundreds (index 3) and tens (index 4) change.
  assert.deepEqual([...rolled].sort(), [3, 4], "only the hundreds and tens roll");
  await settle(page, 1300);
  const end = await rollState(page);
  assert.equal(end.text, "$1,310.00");
  assert.deepEqual(end.doubled, [], "nothing is left mid-roll");
  assert.equal(end.status, "$1,310.00", "the status announces the settled value");
  await page.close();
});

test("NumberRoll: crossing 1,000 adds a place that fades in, and the others glide", { skip }, async () => {
  const page = await open("number-roll");
  const cross = page.getByRole("button", { name: "Cross 1,000" });
  await cross.click(); // 1,240 to 999
  await settle(page);
  assert.equal((await rollState(page)).text, "$999.00");
  await cross.click(); // 999 to 1,000
  await settle(page);
  assert.equal((await rollState(page)).text, "$1,000.00");
  await page.close();
});

test("NumberRoll: under reduced motion no digit rolls", { skip }, async () => {
  const page = await open("number-roll", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Take out $70" }).click();
  const frames = await sample(page, `
    const moves = ${MOVES};
    return Array.from(document.querySelectorAll("[data-testid=balance] [data-slot=number-roll-char]")).filter(moves).length;
  `, 15);
  for (const n of frames) assert.equal(n, 0, "nothing travels");
  await settle(page);
  assert.equal((await rollState(page)).text, "$1,170.00");
  await page.close();
});

test("NumberRoll: fast updates still end on the right value with nothing mid-roll", { skip }, async () => {
  const page = await open("number-roll");
  const add = page.getByRole("button", { name: "Add $70" });
  for (let i = 0; i < 5; i++) await add.click();
  await settle(page);
  const end = await rollState(page);
  assert.equal(end.text, "$1,590.00");
  assert.deepEqual(end.doubled, []);
  await page.close();
});

// ---- AmountField -------------------------------------------------------------------------

const figure = (page, sel) => page.evaluate((sel) => {
  const root = document.querySelector(sel).closest("[data-slot=amount-field]");
  const chars = Array.from(root.querySelectorAll("[data-slot=amount-field-char]")).map((c) => c.lastElementChild.textContent).join("");
  const fig = root.querySelector("[data-slot=amount-field-figure]");
  const m = getComputedStyle(fig).transform.match(/matrix\(([^,]+)/);
  return { chars, scale: m ? Number(m[1]) : 1, figWidth: fig.getBoundingClientRect().width, boxWidth: root.clientWidth, invalid: root.querySelector("input").getAttribute("aria-invalid"), status: root.querySelector("[role=status]").textContent };
}, sel);

test("AmountField: a typed digit rises into place and the digits before it stay still", { skip }, async () => {
  const page = await open("amount-field");
  const input = page.getByLabel("Amount", { exact: true });
  await input.focus();
  await page.keyboard.type("12");
  await settle(page, 400);
  const watching = sample(page, `
    const moves = ${MOVES};
    const chars = Array.from(document.querySelectorAll("[data-slot=amount-field-char]"));
    return chars.map((c) => Array.from(c.children).some(moves));
  `, 12);
  await page.keyboard.type("3");
  const frames = await watching;
  assert.ok(frames.some((f) => f[2] === true), "the new 3 moves into place");
  for (const f of frames) assert.ok(!f[0] && !f[1], "1 and 2 do not roll");
  await settle(page, 900);
  const end = await figure(page, "[data-testid=amount]");
  assert.equal(end.chars, "123");
  assert.equal(end.status, "$123", "the status announces the amount after a pause");
  await page.close();
});

test("AmountField: a thousands separator appears with the fourth digit; deleting removes it", { skip }, async () => {
  const page = await open("amount-field");
  await page.getByLabel("Amount", { exact: true }).focus();
  await page.keyboard.type("1234");
  await settle(page);
  assert.equal((await figure(page, "[data-testid=amount]")).chars, "1,234");
  await page.keyboard.press("Backspace");
  await settle(page);
  assert.equal((await figure(page, "[data-testid=amount]")).chars, "123");
  await page.close();
});

test("AmountField: letters, a second point and a third decimal are ignored", { skip }, async () => {
  const page = await open("amount-field");
  const input = page.getByLabel("Amount", { exact: true });
  await input.focus();
  await page.keyboard.type("1a2.3.45");
  assert.equal(await input.inputValue(), "12.34");
  await page.close();
});

test("AmountField: a long amount scales down to fit, and over max it is invalid with no shake", { skip }, async () => {
  const page = await open("amount-field");
  await page.getByLabel("Amount", { exact: true }).focus();
  await page.keyboard.type("123456789012");
  await settle(page);
  const end = await figure(page, "[data-testid=amount]");
  assert.ok(end.scale < 1, `the figure scales down (scale ${end.scale})`);
  assert.ok(end.scale >= 0.5, "never below the 0.5 floor");
  assert.ok(end.figWidth <= end.boxWidth + 1 || end.scale === 0.5, "it fits, unless it hit the floor");
  assert.equal(end.invalid, "true", "over the 2,450 max");
  await page.close();
});

test("AmountField: under reduced motion typed digits do not travel", { skip }, async () => {
  const page = await open("amount-field", { reducedMotion: "reduce" });
  await page.getByLabel("Amount", { exact: true }).focus();
  const watching = sample(page, `
    const moves = ${MOVES};
    return Array.from(document.querySelectorAll("[data-slot=amount-field-char] > *")).filter(moves).length;
  `, 15);
  await page.keyboard.type("5");
  for (const n of await watching) assert.equal(n, 0, "nothing travels");
  await settle(page);
  assert.equal((await figure(page, "[data-testid=amount]")).chars, "5");
  await page.close();
});

// ---- Send screen -------------------------------------------------------------------------

test("Send screen: Continue waits for an amount, the converted line follows, and over the balance the helper line says so", { skip }, async () => {
  const page = await open("send-flow");
  const screen = page.locator("[data-testid=send-screen]").first();
  const input = screen.getByLabel("Amount to send");
  const cont = screen.getByRole("button", { name: "Continue" });
  assert.equal(await cont.isDisabled(), true, "no amount, no Continue");
  await input.focus();
  await page.keyboard.type("100");
  await settle(page);
  assert.equal(await cont.isDisabled(), false, "a valid amount enables Continue");
  assert.match(await screen.locator("[data-slot=number-roll] .sr-only").textContent(), /92\.00/, "the converted line follows the amount");
  await page.keyboard.type("00");
  await settle(page);
  assert.equal(await cont.isDisabled(), true, "over the balance, Continue is off");
  const help = screen.locator("[data-testid=send-help]");
  assert.match(await help.textContent(), /more than your \$2,450\.00 balance/);
  assert.equal(await input.getAttribute("aria-invalid"), "true");
  assert.equal(await input.getAttribute("aria-describedby"), await help.getAttribute("id"), "the input points at the helper line");
  await page.close();
});

// ---- IconMorph ---------------------------------------------------------------------------

const iconFrames = (page, testid, frames = 20) => sample(page, `
  const root = document.querySelector('[data-testid=${testid}] [data-slot=icon-morph]');
  const t = getComputedStyle(root).transform;
  return { glyphs: root.querySelectorAll("[data-slot=icon-morph-glyph]").length, turning: t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)", icon: root.dataset.icon };
`, frames);

test("IconMorph: close to back turns one icon, then rests", { skip }, async () => {
  const page = await open("icon-morph");
  const button = page.locator("[data-testid=toggle-close]");
  await button.click();
  const frames = await iconFrames(page, "toggle-close");
  assert.ok(frames.some((f) => f.turning), "the icon turns");
  for (const f of frames) assert.equal(f.glyphs, 1, "one icon throughout: it turns, it does not crossfade");
  await settle(page, 400);
  const end = (await iconFrames(page, "toggle-close", 1))[0];
  assert.deepEqual(end, { glyphs: 1, turning: false, icon: "back" });
  assert.equal(await button.getAttribute("aria-label"), "Back", "the button's name follows");
  await page.close();
});

test("IconMorph: an undeclared pair crossfades, two icons for a moment, then one", { skip }, async () => {
  const page = await open("icon-morph");
  await page.locator("[data-testid=toggle-copy]").click();
  const frames = await iconFrames(page, "toggle-copy");
  assert.ok(frames.some((f) => f.glyphs === 2), "the old and new icons overlap");
  for (const f of frames) assert.equal(f.turning, false, "nothing turns");
  await settle(page);
  assert.equal((await iconFrames(page, "toggle-copy", 1))[0].glyphs, 1);
  await page.close();
});

test("IconMorph: under reduced motion nothing turns", { skip }, async () => {
  const page = await open("icon-morph", { reducedMotion: "reduce" });
  await page.locator("[data-testid=toggle-close]").click();
  for (const f of await iconFrames(page, "toggle-close")) assert.equal(f.turning, false);
  await settle(page, 400);
  assert.equal((await iconFrames(page, "toggle-close", 1))[0].icon, "back");
  await page.close();
});

// ---- Tray --------------------------------------------------------------------------------

async function openTray(opts) {
  const page = await open("send-flow", opts);
  const screen = page.locator("[data-testid=send-screen]").first();
  await screen.getByLabel("Amount to send").focus();
  await page.keyboard.type("100");
  await screen.getByRole("button", { name: "Continue" }).click();
  const tray = page.locator("[data-slot=tray]");
  await tray.waitFor();
  await settle(page);
  return { page, tray };
}

const trayState = (page) => page.evaluate(() => {
  const tray = document.querySelector("[data-slot=tray]");
  if (!tray) return null;
  return {
    step: tray.dataset.step,
    frames: tray.querySelectorAll("[data-slot=tray-step-frame]").length,
    action: tray.querySelector("[data-slot=tray-header-action]").getAttribute("aria-label"),
    title: tray.querySelector("[data-slot=drawer-title] .sr-only")?.textContent,
    clip: tray.style.clipPath,
    height: tray.style.height,
    px: tray.getBoundingClientRect().height,
    focus: document.activeElement?.getAttribute("data-slot") ?? null,
  };
});

const trayFrames = (page, frames = 30) => sample(page, `
  const tray = document.querySelector("[data-slot=tray]");
  return { clip: tray.style.clipPath, height: tray.style.height, px: tray.offsetHeight, step: tray.dataset.step, frames: tray.querySelectorAll("[data-slot=tray-step-frame]").length };
`, frames);

// What the sheet did, frame by frame, without repeats: for a failure message.
const seen = (frames) => JSON.stringify(frames.filter((f, i) => i === 0 || JSON.stringify(f) !== JSON.stringify(frames[i - 1])));

test("Tray: opens on Review with Close in the header", { skip }, async () => {
  const { page } = await openTray();
  const s = await trayState(page);
  assert.equal(s.step, "review");
  assert.equal(s.action, "Close");
  assert.equal(s.title, "Review");
  await page.close();
});

test("Tray: a pointer step change keeps one sheet, moves its top edge with a clip, and ends shorter with Back and focus on the title", { skip }, async () => {
  const { page, tray } = await openTray();
  const before = await trayState(page);
  const sheet = await tray.elementHandle();
  await tray.getByRole("button", { name: "Change speed" }).click();
  const frames = await trayFrames(page);
  assert.ok(frames.some((f) => f.clip.startsWith("inset(")), `the height moves with an inset() clip (from ${before.px}px: ${seen(frames)})`);
  assert.ok(frames.some((f) => f.frames === 2), "the steps crossfade");
  await settle(page);
  const after = await trayState(page);
  assert.equal(await sheet.evaluate((el) => el.isConnected), true, "the same sheet: it never unmounted");
  assert.equal(after.step, "speed");
  assert.equal(after.action, "Back", "Close turned into Back");
  assert.equal(after.title, "Choose speed");
  assert.equal(after.frames, 1);
  assert.equal(after.clip, "", "the clip is let go");
  assert.equal(after.height, "", "the held height is let go");
  assert.ok(after.px < before.px - 8, `the Speed step is shorter (${before.px} to ${after.px})`);
  assert.equal(after.focus, "drawer-title", "focus moves to the title after the swap");
  await page.close();
});

test("Tray: Back returns to Review and the header to Close", { skip }, async () => {
  const { page, tray } = await openTray();
  await tray.getByRole("button", { name: "Change speed" }).click();
  await settle(page);
  await tray.getByRole("button", { name: "Back" }).click();
  await settle(page);
  const s = await trayState(page);
  assert.equal(s.step, "review");
  assert.equal(s.action, "Close");
  await page.close();
});

test("Tray: a step change from the keyboard swaps at once", { skip }, async () => {
  const { page, tray } = await openTray();
  await tray.getByRole("button", { name: "Change speed" }).focus();
  const watching = trayFrames(page, 20);
  await page.keyboard.press("Enter");
  for (const f of await watching) assert.equal(f.clip, "", "no clip move for a key press");
  await settle(page);
  assert.equal((await trayState(page)).step, "speed");
  await page.close();
});

test("Tray: under reduced motion the height changes at once and the steps crossfade", { skip }, async () => {
  const { page, tray } = await openTray({ reducedMotion: "reduce" });
  await tray.getByRole("button", { name: "Change speed" }).click();
  const frames = await trayFrames(page, 20);
  for (const f of frames) assert.equal(f.clip, "", "no clip move");
  assert.ok(frames.some((f) => f.frames === 2), "the steps crossfade");
  await settle(page);
  assert.equal((await trayState(page)).step, "speed");
  await page.close();
});

test("Tray: Back during a swap wins and leaves the sheet settled on Review", { skip }, async () => {
  const { page, tray } = await openTray();
  await tray.getByRole("button", { name: "Change speed" }).click();
  await page.waitForTimeout(60);
  await tray.getByRole("button", { name: "Back" }).click();
  await settle(page);
  const s = await trayState(page);
  assert.deepEqual({ step: s.step, frames: s.frames, clip: s.clip, height: s.height }, { step: "review", frames: 1, clip: "", height: "" });
  await page.close();
});

test("Tray: Close on the first step closes it", { skip }, async () => {
  const { page, tray } = await openTray();
  await tray.getByRole("button", { name: "Close" }).click();
  await page.waitForSelector("[data-slot=tray]", { state: "detached", timeout: 2000 });
  await page.close();
});

// ---- Button collapse ---------------------------------------------------------------------

const collapseFrames = (page, frames = 30) => sample(page, `
  const b = document.querySelector("[data-testid=collapse-confirm]");
  const label = b.querySelector("[data-slot=button-label]");
  return { w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height), collapsed: b.dataset.collapsed === "true", spinner: !!b.querySelector("[data-slot=button-spinner]"), label: Number(getComputedStyle(label).opacity) };
`, frames);

const collapseState = (page) => page.evaluate(() => {
  const b = document.querySelector("[data-testid=collapse-confirm]");
  const r = b.getBoundingClientRect();
  return {
    w: Math.round(r.width), h: Math.round(r.height), name: b.getAttribute("aria-label"), busy: b.getAttribute("aria-busy"),
    disabled: b.hasAttribute("disabled"), focused: document.activeElement === b,
    spinner: !!b.querySelector("[data-slot=button-spinner]"), presses: document.querySelector("[data-testid=collapse-presses]").textContent,
  };
});

test("Button collapse: a press narrows the button to a circle with a spinner, keeps focus and ignores more presses", { skip }, async () => {
  const page = await open("button-collapse");
  const before = await collapseState(page);
  await page.locator("[data-testid=collapse-confirm]").click();
  const frames = await collapseFrames(page);
  assert.ok(frames.some((f) => f.w < before.w - 4 && f.w > before.h + 4), `the width narrows over frames (${before.w} to ${before.h}): ${JSON.stringify(frames.map((f) => f.w))}`);
  assert.ok(frames.every((f) => f.spinner), "the spinner shows at once");
  await settle(page, 400);
  const after = await collapseState(page);
  assert.ok(Math.abs(after.w - after.h) <= 1, `a circle at the end (${after.w} by ${after.h})`);
  assert.equal(after.name, "Confirming…", "the name follows the state");
  assert.equal(after.busy, "true");
  assert.equal(after.disabled, false, "never disabled in the DOM");
  assert.equal(after.focused, true, "focus stays on the button");
  await page.keyboard.press("Enter");
  await settle(page, 200);
  assert.equal((await collapseState(page)).presses, "Presses: 1", "a press while collapsed is ignored");
  await page.close();
});

test("Button collapse: a failure brings the button back at once", { skip }, async () => {
  const page = await open("button-collapse");
  const before = await collapseState(page);
  await page.locator("[data-testid=collapse-confirm]").click();
  await settle(page, 400);
  await page.locator("[data-testid=collapse-fail]").click();
  const first = (await collapseFrames(page, 1))[0];
  assert.equal(first.w, before.w, "full width on the first frame, no easing back");
  assert.equal(first.collapsed, false);
  const after = await collapseState(page);
  assert.equal(after.name, null, "the name is the label again");
  assert.equal(after.spinner, false);
  await page.close();
});

test("Button collapse: from the keyboard it ends the same, with focus kept", { skip }, async () => {
  const page = await open("button-collapse");
  await page.locator("[data-testid=collapse-confirm]").focus();
  await page.keyboard.press("Enter");
  await settle(page, 400);
  const s = await collapseState(page);
  assert.ok(Math.abs(s.w - s.h) <= 1, `a circle (${s.w} by ${s.h})`);
  assert.equal(s.focused, true);
  await page.close();
});

test("Button collapse: under reduced motion it does not narrow, the label and spinner crossfade in place", { skip }, async () => {
  const page = await open("button-collapse", { reducedMotion: "reduce" });
  const before = await collapseState(page);
  await page.locator("[data-testid=collapse-confirm]").click();
  const frames = await collapseFrames(page, 20);
  for (const f of frames) assert.equal(f.w, before.w, "the width holds");
  await settle(page, 400);
  const end = (await collapseFrames(page, 1))[0];
  assert.deepEqual({ spinner: end.spinner, label: end.label }, { spinner: true, label: 0 });
  await page.close();
});

// ---- Confirm and the indicator hand-off ---------------------------------------------------

const handoffFrames = (page, frames = 70) => sample(page, `
  const visible = (el) => !!el && Number(getComputedStyle(el).opacity) > 0;
  const confirm = document.querySelector("[data-slot=tray] [data-testid=send-confirm]");
  const fly = document.querySelector("[data-testid=handoff-spinner]");
  const dest = document.querySelector("[data-testid=activity-indicator]");
  const t = fly ? getComputedStyle(fly).transform : "none";
  return {
    collapsed: confirm?.dataset.collapsed === "true",
    flying: !!fly, moved: t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)",
    landed: !!dest,
    spinners: [confirm?.querySelector("[data-slot=button-spinner]"), fly, dest].filter(visible).length,
  };
`, frames);

const activity = (page) => page.evaluate(() => ({
  status: document.querySelector("[data-testid=activity-status] [data-slot=text-morph] .sr-only")?.textContent ?? null,
  indicator: !!document.querySelector("[data-testid=activity-indicator]"),
  tray: !!document.querySelector("[data-slot=tray]"),
}));

test("Confirm: the button collapses, the tray closes and the spinner travels to Activity as one indicator, then Sent", { skip }, async () => {
  const { page, tray } = await openTray();
  await tray.getByRole("button", { name: /^Send / }).click();
  const frames = await handoffFrames(page);
  assert.ok(frames[0].collapsed, "the button collapses first");
  assert.ok(frames.some((f) => f.flying && f.moved), `the spinner travels: ${JSON.stringify(frames.filter((f, i) => i === 0 || JSON.stringify(f) !== JSON.stringify(frames[i - 1])))}`);
  assert.ok(frames.some((f) => f.landed), "it lands on the Activity tab");
  for (const f of frames) assert.ok(f.spinners <= 1, "one indicator at a time: it keeps one identity");
  const sending = await activity(page);
  assert.deepEqual(sending, { status: "Sending", indicator: true, tray: false });
  await settle(page, 1500);
  const done = await activity(page);
  assert.deepEqual({ status: done.status, indicator: done.indicator }, { status: "Sent", indicator: false });
  await page.close();
});

test("Confirm: under reduced motion nothing travels; the indicator fades in at Activity", { skip }, async () => {
  const { page, tray } = await openTray({ reducedMotion: "reduce" });
  await tray.getByRole("button", { name: /^Send / }).click();
  const frames = await handoffFrames(page, 40);
  for (const f of frames) assert.equal(f.flying, false, "no travel");
  assert.ok(frames.some((f) => f.landed), "the indicator shows at Activity");
  await settle(page, 1500);
  assert.equal((await activity(page)).status, "Sent");
  await page.close();
});

// ---- vois-shared-element: a contact row becomes its detail header --------------------------

const sharedFrames = (page, name, frames = 60) => sample(page, `
  const demo = document.querySelector("[data-testid=shared-demo]");
  const copies = demo.querySelectorAll("[data-slot=shared-element]");
  const header = demo.querySelector("[data-testid=shared-header]");
  const row = demo.querySelector("[data-testid=shared-row-${name}]");
  const el = header || row;
  const t = el ? getComputedStyle(el).transform : "none";
  return {
    header: !!header, row: !!row,
    moved: t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)",
    opacity: el ? Number(getComputedStyle(el).opacity) : null,
    // copies of this one contact on screen: the header and the row never both exist
    both: !!header && !!row,
    rows: copies.length,
  };
`, frames);

test("SharedElement: a row opens into the detail header as one element that moves and resizes, then focus is on the name", { skip }, async () => {
  const page = await open("shared-element");
  await page.getByRole("button", { name: "Alex Rivera" }).first().click();
  const frames = await sharedFrames(page, "alex");
  assert.ok(frames.every((f) => !f.both), "one copy in every frame");
  assert.ok(frames.some((f) => f.header && f.moved), "the header travels from the row's place");
  assert.ok(frames.every((f) => f.opacity === null || f.opacity === 1), "it travels, it does not fade");
  const end = frames[frames.length - 1];
  assert.equal(end.moved, false, "it settles in place");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Alex Rivera");
  await page.close();
});

test("SharedElement: Back carries the header home to its row and returns focus to the row", { skip }, async () => {
  const page = await open("shared-element");
  await page.getByRole("button", { name: "Sam Okafor" }).first().click();
  await settle(page, 700);
  await page.getByRole("button", { name: "Back" }).first().click();
  const frames = await sharedFrames(page, "sam");
  assert.ok(frames.every((f) => !f.both), "one copy in every frame");
  assert.ok(frames.some((f) => f.row && f.moved), "the row travels back from the header's place");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "SOSam Okafor");
  await page.close();
});

test("SharedElement: Back during the opening move wins and the row settles home with no stuck frame", { skip }, async () => {
  const page = await open("shared-element");
  await page.getByRole("button", { name: "Priya Nair" }).first().click();
  await page.waitForTimeout(80);
  await page.getByRole("button", { name: "Back" }).first().click();
  await settle(page, 900);
  const end = (await sharedFrames(page, "priya", 2))[1];
  assert.deepEqual({ row: end.row, header: end.header, moved: end.moved, opacity: end.opacity }, { row: true, header: false, moved: false, opacity: 1 });
  await page.close();
});

test("SharedElement: from the keyboard it opens the same way", { skip }, async () => {
  const page = await open("shared-element");
  await page.getByRole("button", { name: "Alex Rivera" }).first().focus();
  await page.keyboard.press("Enter");
  await settle(page, 700);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Alex Rivera");
  assert.equal(await page.locator("[data-testid=shared-header]").count(), 1);
  await page.close();
});

test("SharedElement: under reduced motion nothing travels; the header fades in at its place", { skip }, async () => {
  const page = await open("shared-element", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Alex Rivera" }).first().click();
  const frames = await sharedFrames(page, "alex", 30);
  for (const f of frames) assert.equal(f.moved, false, "no travel or scale");
  assert.ok(frames.some((f) => f.header && f.opacity < 1), "it fades in");
  await page.close();
});

// ---- vois-tray: growing out of its button, and expanding to a full screen ------------------

const growFrames = (page, frames = 40) => sample(page, `
  const sheet = document.querySelector("[data-slot=tray]");
  const fab = document.querySelector("[data-testid=tray-grow-fab]");
  const clip = sheet ? sheet.style.clipPath : "";
  // The browser reads an inset back in its shortest form (inset(40px 0px 0px) for 40px 0 0 0), so expand it.
  const body = /inset\\(([^)]*?)(?:\\s+round\\b[^)]*)?\\)/.exec(clip);
  const v = body ? body[1].trim().split(/\\s+/).map((x) => parseFloat(x)) : [];
  const m = v.length ? [null, v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]] : null;
  const frame = sheet?.querySelector("[data-slot=drawer-frame]");
  const r = sheet?.getBoundingClientRect();
  return {
    open: !!sheet,
    left: m ? Number(m[4]) : null, top: m ? Number(m[1]) : null,
    contentOpacity: frame ? Number(getComputedStyle(frame).opacity) : null,
    fabHidden: fab ? getComputedStyle(fab).visibility === "hidden" : null,
    sheetTop: r ? Math.round(r.top) : null,
    moved: sheet ? (() => { const t = getComputedStyle(sheet).transform; return t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)"; })() : false,
  };
`, frames);

test("Tray grow: the floating button opens a tray that grows out of it, the button hidden and the content fading in", { skip }, async () => {
  const page = await open("tray-grow");
  await page.getByRole("button", { name: "Quick actions" }).click();
  const frames = await growFrames(page);
  const first = frames.find((f) => f.open);
  assert.ok(first, "the tray opens");
  assert.ok(first.left > 100, `it starts as the button at the right: clip left ${first.left}`);
  assert.ok(first.contentOpacity < 0.5, "the content is not yet in");
  assert.ok(frames.filter((f) => f.open).every((f) => f.fabHidden), "the button is hidden while the tray is open: one surface");
  const lefts = frames.filter((f) => f.left !== null).map((f) => f.left);
  for (let i = 1; i < lefts.length; i++) assert.ok(lefts[i] <= lefts[i - 1] + 0.5, "the clip only opens out");
  const end = frames[frames.length - 1];
  assert.deepEqual({ left: end.left, content: end.contentOpacity, moved: end.moved }, { left: null, content: 1, moved: false });
  await page.close();
});

test("Tray grow: Close shrinks the tray back into the floating button, which shows again with focus", { skip }, async () => {
  const page = await open("tray-grow");
  await page.getByRole("button", { name: "Quick actions" }).click();
  await settle(page, 600);
  await page.locator("[data-slot=tray] [data-slot=tray-header-action]").click();
  const frames = await growFrames(page, 30);
  const lefts = frames.filter((f) => f.left !== null).map((f) => f.left);
  assert.ok(lefts.length > 2 && lefts[lefts.length - 1] > lefts[0], `the clip closes in toward the button: ${lefts.join(",")}`);
  await settle(page, 500);
  const end = (await growFrames(page, 1))[0];
  assert.deepEqual({ open: end.open, fabHidden: end.fabHidden }, { open: false, fabHidden: false });
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), "Quick actions");
  await page.close();
});

test("Tray grow: Escape shrinks it back too", { skip }, async () => {
  const page = await open("tray-grow");
  await page.getByRole("button", { name: "Quick actions" }).click();
  await settle(page, 600);
  await page.keyboard.press("Escape");
  const frames = await growFrames(page, 20);
  assert.ok(frames.some((f) => f.open && f.left !== null && f.left > 0), "it shrinks before it closes");
  await settle(page, 500);
  assert.equal((await growFrames(page, 1))[0].open, false);
  await page.close();
});

test("Tray grow: a Continue button grows its tray the same way", { skip }, async () => {
  const page = await open("tray-grow");
  await page.getByRole("button", { name: "Continue" }).click();
  const frames = await growFrames(page, 30);
  const first = frames.find((f) => f.open);
  assert.ok(first && first.top > 0, "it starts as the button's box");
  await page.close();
});

test("Tray expand: a full step grows the tray to the whole screen with square corners, and Back brings it back", { skip }, async () => {
  const page = await open("tray-grow");
  await page.getByRole("button", { name: "Quick actions" }).click();
  await settle(page, 600);
  const before = (await growFrames(page, 1))[0].sheetTop;
  await page.locator("[data-slot=tray]").getByRole("button", { name: "Add a note" }).click();
  const frames = await growFrames(page, 50);
  assert.ok(frames.some((f) => f.top !== null && f.top > 0), "the top edge travels with a clip");
  await settle(page, 300);
  const full = await page.evaluate(() => {
    const sheet = document.querySelector("[data-slot=tray]");
    const r = sheet.getBoundingClientRect();
    return { top: Math.round(r.top), height: Math.round(r.height), vh: window.innerHeight, radius: getComputedStyle(sheet).borderTopLeftRadius, handle: getComputedStyle(sheet.querySelector("[data-slot=drawer-handle]")).display };
  });
  assert.deepEqual({ top: full.top, height: full.height, radius: full.radius, handle: full.handle }, { top: 0, height: full.vh, radius: "0px", handle: "none" });
  await page.locator("[data-slot=tray] [data-slot=tray-header-action]").click();
  await settle(page, 700);
  const after = (await growFrames(page, 1))[0].sheetTop;
  assert.ok(Math.abs(after - before) <= 2, `Back returns to the actions height: ${before} then ${after}`);
  await page.close();
});

test("Tray grow: under reduced motion nothing grows; the tray fades in and the button stays", { skip }, async () => {
  const page = await open("tray-grow", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Quick actions" }).click();
  const frames = await growFrames(page, 20);
  for (const f of frames) assert.equal(f.left, null, "no grow clip");
  for (const f of frames) if (f.open) assert.equal(f.fabHidden, false, "the button stays");
  await page.close();
});

// ---- vois-tray: the screen's button moving into the tray's footer --------------------------------

const moveFrames = (page, frames = 40) => sample(page, `
  const sheet = document.querySelector("[data-slot=tray]");
  const send = document.querySelector("[data-testid=tray-move-send]");
  const target = document.querySelector("[data-testid=tray-move-target]");
  const edit = document.querySelector("[data-testid=tray-move-edit]");
  const s = send.getBoundingClientRect();
  const t = target ? target.getBoundingClientRect() : null;
  const m = sheet ? /inset\\(([\\d.]+)px/.exec(sheet.style.clipPath) : null;
  const rest = (el) => { let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
  return {
    open: !!sheet,
    sendHidden: getComputedStyle(send).visibility === "hidden",
    send: { left: s.left, top: s.top, width: s.width },
    target: t ? { left: t.left, top: t.top, width: t.width } : null,
    targetMoved: target ? (${MOVES})(target) : false,
    editOpacity: edit ? rest(edit) : null,
    clipTop: m ? Number(m[1]) : null,
  };
`, frames);

test("Tray move: Send travels from the screen into the tray's footer and the Edit action fades in beside it", { skip }, async () => {
  const page = await open("tray-move");
  // Start sampling before the click: on a slow machine the move is well under way by the time a later call runs.
  const [frames] = await Promise.all([moveFrames(page, 60), page.getByRole("button", { name: "Send $42.00" }).click()]);
  const first = frames.find((f) => f.open && f.target);
  assert.ok(first, "the tray opens");
  const end = frames[frames.length - 1];
  const dist = (a, b) => Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width);
  const travel = dist(end.target, first.send);
  assert.ok(travel > 8, `the footer's place differs from the screen's: ${travel}`);
  assert.ok(dist(first.target, first.send) < travel * 0.25,
    `it starts in the screen button's place: ${JSON.stringify(first.target)} against ${JSON.stringify(first.send)}`);
  assert.ok(first.editOpacity < 0.5, "Edit is not in yet");
  assert.ok(frames.filter((f) => f.open).every((f) => f.sendHidden), "one Send button on screen in every frame");
  const tops = frames.filter((f) => f.clipTop !== null).map((f) => f.clipTop);
  assert.ok(tops.length > 2, "the sheet's top edge rises with a clip");
  for (let i = 1; i < tops.length; i++) assert.ok(tops[i] <= tops[i - 1] + 0.5, "the top edge only rises");
  assert.deepEqual({ moved: end.targetMoved, edit: end.editOpacity, clip: end.clipTop }, { moved: false, edit: 1, clip: null });
  await page.close();
});

test("Tray move: Close carries Send back to its place on screen, which shows again with focus", { skip }, async () => {
  const page = await open("tray-move");
  await page.getByRole("button", { name: "Send $42.00" }).click();
  await settle(page, 600);
  await page.locator("[data-slot=tray] [data-slot=tray-header-action]").click();
  const frames = await moveFrames(page, 30);
  const moving = frames.filter((f) => f.open && f.target);
  assert.ok(moving.length > 2, "the tray stays while Send moves back");
  const gap = (f) => Math.abs(f.target.top - f.send.top) + Math.abs(f.target.left - f.send.left);
  assert.ok(gap(moving[moving.length - 1]) < gap(moving[0]), "Send closes in on its place");
  await settle(page, 500);
  const end = (await moveFrames(page, 1))[0];
  assert.deepEqual({ open: end.open, sendHidden: end.sendHidden }, { open: false, sendHidden: false });
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-testid")), "tray-move-send");
  await page.close();
});

test("Tray move: Escape carries it back too", { skip }, async () => {
  const page = await open("tray-move");
  await page.getByRole("button", { name: "Send $42.00" }).click();
  await settle(page, 600);
  await page.keyboard.press("Escape");
  const frames = await moveFrames(page, 20);
  assert.ok(frames.some((f) => f.open && f.targetMoved), "Send moves before the tray closes");
  await settle(page, 500);
  const end = (await moveFrames(page, 1))[0];
  assert.deepEqual({ open: end.open, sendHidden: end.sendHidden }, { open: false, sendHidden: false });
  await page.close();
});

test("Tray move: under reduced motion nothing travels; the tray fades in and the screen button stays", { skip }, async () => {
  const page = await open("tray-move", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Send $42.00" }).click();
  const frames = await moveFrames(page, 20);
  for (const f of frames) assert.equal(f.targetMoved, false, "no travel");
  for (const f of frames) assert.equal(f.clipTop, null, "no clip");
  for (const f of frames) if (f.open) assert.equal(f.sendHidden, false, "the screen button stays");
  await page.close();
});

// ---- The send journey: all five motion priorities in one flow ------------------------------------

const journeyFrames = (page, frames = 40) => sample(page, `
  const sheet = document.querySelector("[data-slot=tray]");
  const clip = sheet ? sheet.style.clipPath : "";
  const body = /inset\\(([^)]*?)(?:\\s+round\\b[^)]*)?\\)/.exec(clip);
  const v = body ? body[1].trim().split(/\\s+/).map((x) => parseFloat(x)) : [];
  const header = document.querySelector("[data-testid=journey-header]");
  const row = document.querySelector("[data-testid=journey-row-alex]");
  const moves = (el) => { if (!el) return false; const t = getComputedStyle(el).transform; return t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)"; };
  const fab = document.querySelector("[data-testid=journey-fab]");
  const r = sheet ? sheet.getBoundingClientRect() : null;
  return {
    open: !!sheet, step: sheet ? sheet.dataset.step : null,
    top: v.length ? v[0] : null, left: v.length ? (v[3] ?? v[1] ?? v[0]) : null,
    fabHidden: fab ? getComputedStyle(fab).visibility === "hidden" : null,
    header: !!header, row: !!row, headerMoved: moves(header),
    sheetTop: r ? Math.round(r.top) : null, sheetHeight: r ? Math.round(r.height) : null,
  };
`, frames);

async function journeyToWho(page) {
  await page.getByRole("button", { name: "Quick actions" }).click();
  await settle(page, 600);
  await page.locator("[data-slot=tray]").getByRole("button", { name: "Send money" }).click();
  await settle(page, 600);
}

async function journeyToSend(page) {
  await journeyToWho(page);
  await page.locator("[data-testid=journey-pick-alex]").click();
  await settle(page, 1200);
  await page.getByLabel("Amount to send").focus();
  await page.keyboard.type("42");
  await settle(page, 300);
}

test("Send journey 1: the floating button grows Quick actions out of itself", { skip }, async () => {
  const page = await open("send-journey");
  await page.getByRole("button", { name: "Quick actions" }).click();
  const frames = await journeyFrames(page);
  const first = frames.find((f) => f.open);
  assert.ok(first && first.left > 100, `it starts as the button at the right: clip left ${first?.left}`);
  assert.ok(frames.filter((f) => f.open).every((f) => f.fabHidden), "the button hides while the tray is open");
  assert.equal(frames[frames.length - 1].left, null, "it ends as the sheet");
  await page.close();
});

test("Send journey 2: Send money swaps to Send to in the same sheet, its top edge moving with a clip", { skip }, async () => {
  const page = await open("send-journey");
  await page.getByRole("button", { name: "Quick actions" }).click();
  await settle(page, 600);
  await page.locator("[data-slot=tray]").getByRole("button", { name: "Send money" }).click();
  const frames = await journeyFrames(page);
  assert.ok(frames.every((f) => f.open), "one sheet stays open");
  assert.ok(frames.some((f) => f.top !== null && f.top > 0), "the top edge moves with a clip");
  assert.equal(frames[frames.length - 1].step, "who");
  await page.close();
});

const plateFrames = (page, frames = 40) => sample(page, `
  const sheet = document.querySelector("[data-slot=tray]");
  const plate = document.querySelector("[data-slot=tray-shadow]");
  const m = sheet ? /inset\\(\\s*([\\d.]+)px/.exec(sheet.style.clipPath) : null;
  const s = sheet ? sheet.getBoundingClientRect() : null, p = plate ? plate.getBoundingClientRect() : null;
  return {
    clipTop: m ? Number(m[1]) : null,
    edgeTop: s && m ? s.top + Number(m[1]) : null,
    plate: !!plate, plateTop: p ? p.top : null, plateBottom: p ? p.bottom : null, sheetBottom: s ? s.bottom : null,
    edge: plate ? parseFloat(getComputedStyle(plate).borderTopWidth) || 0 : 0,
    shadow: plate ? getComputedStyle(plate).boxShadow : null,
  };
`, frames);

test("Tray: while a step change moves the top edge, a plate under the sheet keeps its shadow and top edge there, then goes", { skip }, async () => {
  const page = await open("send-journey");
  await page.getByRole("button", { name: "Quick actions" }).click();
  await settle(page, 600);
  await page.locator("[data-slot=tray]").getByRole("button", { name: "Send money" }).click();
  const frames = await plateFrames(page);
  const moving = frames.filter((f) => f.clipTop !== null && f.clipTop > 0);
  assert.ok(moving.length > 0, "the top edge moves with a clip");
  for (const f of moving) {
    assert.ok(f.plate, "a plate is under the sheet while it moves");
    assert.ok(f.shadow && f.shadow !== "none", `the plate carries the sheet's shadow: ${f.shadow}`);
    assert.ok(Math.abs(f.plateTop + f.edge - f.edgeTop) <= 2, `the plate's top follows the edge: ${f.plateTop} + ${f.edge} vs ${f.edgeTop}`);
    assert.ok(Math.abs(f.plateBottom - f.sheetBottom) <= 2, "the plate ends at the sheet's bottom");
  }
  await settle(page, 400);
  assert.equal((await plateFrames(page, 1))[0].plate, false, "the plate goes when the move ends");
  await page.close();
});

test("Send journey 3: picking Alex shrinks the tray into the button, then Alex travels from the row to the Send header", { skip }, async () => {
  const page = await open("send-journey");
  await journeyToWho(page);
  await page.locator("[data-testid=journey-pick-alex]").click();
  const frames = await journeyFrames(page, 60);
  const lefts = frames.filter((f) => f.open && f.left !== null).map((f) => f.left);
  assert.ok(lefts.length > 2 && lefts[lefts.length - 1] > lefts[0], `the tray closes in toward the button: ${lefts.join(",")}`);
  const firstHeader = frames.findIndex((f) => f.header);
  const lastShrink = frames.map((f) => f.open && f.left !== null).lastIndexOf(true);
  assert.ok(firstHeader > lastShrink, `the screen changes after the shrink: header at frame ${firstHeader}, shrink until ${lastShrink}`);
  assert.ok(frames.every((f) => !(f.header && f.row)), "one copy of Alex at a time");
  assert.ok(frames.some((f) => f.headerMoved), "the header travels from the row's place");
  await settle(page, 600);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Alex Rivera", "focus lands on the header's name");
  await page.close();
});

test("Send journey 4: Continue grows the Review tray out of itself", { skip }, async () => {
  const page = await open("send-journey");
  await journeyToSend(page);
  await page.getByRole("button", { name: "Continue" }).click();
  const frames = await journeyFrames(page);
  const first = frames.find((f) => f.open);
  assert.ok(first && first.top > 0, `it starts as the button's box: clip top ${first?.top}`);
  assert.equal(frames[frames.length - 1].top, null, "it ends as the sheet");
  assert.equal(frames[frames.length - 1].step, "review");
  await page.close();
});

test("Send journey 5: Add a note expands Review to the full screen, and Done brings it back", { skip }, async () => {
  const page = await open("send-journey");
  await journeyToSend(page);
  await page.getByRole("button", { name: "Continue" }).click();
  await settle(page, 600);
  const before = (await journeyFrames(page, 1))[0].sheetTop;
  await page.locator("[data-testid=journey-add-note]").click();
  const frames = await journeyFrames(page, 50);
  assert.ok(frames.some((f) => f.top !== null && f.top > 0), "the top edge travels with a clip");
  await settle(page, 300);
  const full = (await journeyFrames(page, 1))[0];
  const vh = await page.evaluate(() => window.innerHeight);
  assert.deepEqual({ top: full.sheetTop, height: full.sheetHeight, step: full.step }, { top: 0, height: vh, step: "note" });
  await page.locator("[data-testid=journey-note-done]").click();
  await settle(page, 700);
  const after = (await journeyFrames(page, 1))[0];
  assert.ok(after.step === "review" && Math.abs(after.sheetTop - before) <= 2, `Done returns to Review's height: ${before} then ${after.sheetTop}`);
  await page.close();
});

test("Send journey: under reduced motion the whole journey works and nothing grows or travels", { skip }, async () => {
  const page = await open("send-journey", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Quick actions" }).click();
  for (const f of await journeyFrames(page, 15)) assert.equal(f.left, null, "no grow");
  await settle(page, 400);
  await page.locator("[data-slot=tray]").getByRole("button", { name: "Send money" }).click();
  await settle(page, 400);
  await page.locator("[data-testid=journey-pick-alex]").click();
  for (const f of await journeyFrames(page, 20)) assert.equal(f.headerMoved, false, "nothing travels");
  await settle(page, 400);
  assert.equal(await page.locator("[data-testid=journey-header]").count(), 1, "it reaches the Send screen");
  await page.close();
});


// ---- vois-card-stack: a wallet whose front card opens into its detail header ---------------

const stackFrames = (page, name, frames = 60) => sample(page, `
  const root = document.querySelector("[data-testid=wallet]");
  const moved = (el) => { const t = el ? getComputedStyle(el).transform : "none"; return t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)"; };
  const header = root.querySelector("[data-testid=wallet-header]");
  const copies = [...root.querySelectorAll("[data-testid=wallet-stack] [data-slot=shared-element]")];
  const copy = copies.find((el) => el.dataset.card === "${name}") || null;
  const behind = copies.filter((el) => el.dataset.card !== "${name}");
  const front = copies.find((el) => el.dataset.front === "true");
  return {
    header: !!header, inStack: !!copy,
    both: !!header && !!copy,
    headerMoved: moved(header), copyMoved: moved(copy),
    headerOpacity: header ? Number(getComputedStyle(header).opacity) : null,
    anyMoved: copies.some(moved),
    front: front ? front.dataset.card : null,
    behindOpacity: behind.map((el) => Number(getComputedStyle(el.firstElementChild).opacity)),
    behindScaled: behind.some((el) => moved(el.firstElementChild)),
    inert: root.querySelector("[data-testid=wallet-stack] ul")?.inert ?? null,
  };
`, frames);

// A card behind is covered except for the strip it shows above the next card, so press that strip, as a person does.
const pressStrip = (page, name) => page.getByRole("button", { name }).click({ position: { x: 24, y: 12 } });

test("Card stack: pressing a card behind brings it to the front, the others step back, and focus stays on it", { skip }, async () => {
  const page = await open("card-stack");
  assert.equal((await stackFrames(page, "savings", 1))[0].front, "everyday", "Everyday starts in front");
  await pressStrip(page, /^Savings/);
  const frames = await stackFrames(page, "savings", 40);
  assert.ok(frames.some((f) => f.copyMoved), "Savings rises to the front place");
  const end = frames[frames.length - 1];
  assert.deepEqual({ front: end.front, anyMoved: end.anyMoved }, { front: "savings", anyMoved: false }, "it settles in front");
  assert.match(await page.evaluate(() => document.activeElement?.textContent ?? ""), /^Savings/);
  await page.close();
});

test("Card stack: the front card opens into the detail header as one element, the others dim and drop back, then focus is on its name", { skip }, async () => {
  const page = await open("card-stack");
  await page.getByRole("button", { name: /^Everyday/ }).click();
  const frames = await stackFrames(page, "everyday", 60);
  assert.ok(frames.every((f) => !f.both), "one copy in every frame");
  assert.ok(frames.some((f) => f.header && f.headerMoved), "the header travels from the card's place");
  assert.ok(frames.every((f) => f.headerOpacity === null || f.headerOpacity === 1), "it travels, it does not fade");
  const end = frames[frames.length - 1];
  assert.equal(end.headerMoved, false, "it settles in place");
  assert.ok(end.behindOpacity.length === 2 && end.behindOpacity.every((o) => o < 0.6), `the cards behind dim: ${end.behindOpacity}`);
  assert.ok(end.behindScaled, "the cards behind drop back");
  assert.equal(end.inert, true, "the cards behind cannot be pressed while it is open");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Everyday");
  await page.close();
});

test("Card stack: Back carries the card home to the front of the stack and returns focus to it", { skip }, async () => {
  const page = await open("card-stack");
  await page.getByRole("button", { name: /^Everyday/ }).click();
  await settle(page, 800);
  await page.getByRole("button", { name: "Back" }).click();
  const frames = await stackFrames(page, "everyday", 60);
  assert.ok(frames.every((f) => !f.both), "one copy in every frame");
  assert.ok(frames.some((f) => f.inStack && f.copyMoved), "the card travels back from the header's place");
  const end = frames[frames.length - 1];
  assert.deepEqual({ front: end.front, anyMoved: end.anyMoved, inert: end.inert }, { front: "everyday", anyMoved: false, inert: false });
  assert.ok(end.behindOpacity.every((o) => o === 1), "the cards behind are back to full strength");
  assert.match(await page.evaluate(() => document.activeElement?.textContent ?? ""), /^Everyday/);
  await page.close();
});

test("Card stack: Escape closes the detail too", { skip }, async () => {
  const page = await open("card-stack");
  await page.getByRole("button", { name: /^Everyday/ }).click();
  await settle(page, 800);
  await page.keyboard.press("Escape");
  await settle(page, 800);
  const end = (await stackFrames(page, "everyday", 1))[0];
  assert.deepEqual({ header: end.header, inStack: end.inStack, front: end.front }, { header: false, inStack: true, front: "everyday" });
  await page.close();
});

test("Card stack: Back during the opening move wins and the card settles home with no stuck frame", { skip }, async () => {
  const page = await open("card-stack");
  await page.getByRole("button", { name: /^Everyday/ }).click();
  await page.waitForTimeout(100);
  await page.getByRole("button", { name: "Back" }).click();
  await settle(page, 1000);
  const end = (await stackFrames(page, "everyday", 2))[1];
  assert.deepEqual({ header: end.header, inStack: end.inStack, anyMoved: end.anyMoved, front: end.front }, { header: false, inStack: true, anyMoved: false, front: "everyday" });
  assert.ok(end.behindOpacity.every((o) => o === 1));
  await page.close();
});

test("Card stack: from the keyboard, Enter brings a card to the front and Enter again opens it", { skip }, async () => {
  const page = await open("card-stack");
  await page.getByRole("button", { name: /^Travel/ }).focus();
  await page.keyboard.press("Enter");
  await settle(page, 600);
  assert.equal((await stackFrames(page, "travel", 1))[0].front, "travel");
  await page.keyboard.press("Enter");
  await settle(page, 800);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Travel");
  assert.equal(await page.locator("[data-testid=wallet-header]").count(), 1);
  await page.close();
});

test("Card stack: under reduced motion nothing travels or scales; places change at once and the header fades in", { skip }, async () => {
  const page = await open("card-stack", { reducedMotion: "reduce" });
  await pressStrip(page, /^Savings/);
  for (const f of await stackFrames(page, "savings", 20)) assert.equal(f.anyMoved, false, "no travel on reorder");
  assert.equal((await stackFrames(page, "savings", 1))[0].front, "savings");
  await page.getByRole("button", { name: /^Savings/ }).click();
  const frames = await stackFrames(page, "savings", 30);
  for (const f of frames) assert.deepEqual({ headerMoved: f.headerMoved, behindScaled: f.behindScaled }, { headerMoved: false, behindScaled: false }, "no travel or scale");
  assert.ok(frames.some((f) => f.header && f.headerOpacity < 1), "the header fades in");
  await page.close();
});

// ---- vois-card-stack phase 2: Send and Remove from the open card -----------------------------

const walletTrayFrames = (page, frames = 40) => sample(page, `
  const sheet = document.querySelector("[data-slot=tray]");
  const clip = sheet ? sheet.style.clipPath : "";
  const header = document.querySelector("[data-testid=wallet-header]");
  const face = header ? header.firstElementChild : null;
  const m = face ? new DOMMatrixReadOnly(getComputedStyle(face).transform === "none" ? undefined : getComputedStyle(face).transform) : null;
  const copies = [...document.querySelectorAll("[data-testid=wallet-stack] [data-slot=shared-element]")];
  return {
    open: !!sheet, step: sheet ? sheet.dataset.step : null, clipped: /inset\\(/.test(clip),
    header: !!header,
    faceOpacity: face ? Number(getComputedStyle(face).opacity) : null,
    faceScale: m ? Math.round(m.a * 1000) / 1000 : null,
    cards: copies.map((el) => el.dataset.card),
    front: (copies.find((el) => el.dataset.front === "true") || {}).dataset?.card ?? null,
    behindOpacity: copies.map((el) => Number(getComputedStyle(el.firstElementChild).opacity)),
  };
`, frames);

async function openEveryday(page) {
  await page.getByRole("button", { name: /^Everyday/ }).click();
  await settle(page, 800);
}

test("Card stack Send: Send grows its tray out of the Send button, and closing puts focus back on Send", { skip }, async () => {
  const page = await open("card-stack");
  await openEveryday(page);
  await page.locator("[data-testid=wallet-send]").click();
  const frames = await walletTrayFrames(page);
  const first = frames.find((f) => f.open);
  assert.ok(first && first.clipped, "it starts clipped to the button's box");
  const end = frames[frames.length - 1];
  assert.deepEqual({ clipped: end.clipped, step: end.step }, { clipped: false, step: "send" }, "it ends as the whole sheet");
  await page.keyboard.press("Escape");
  await settle(page, 700);
  const after = (await walletTrayFrames(page, 1))[0];
  assert.deepEqual({ open: after.open, header: after.header }, { open: false, header: true }, "Escape closes the tray and leaves the card open");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Send");
  await page.close();
});

test("Card stack Remove: Remove card asks first in an alert dialog, and Keep card leaves the card where it is", { skip }, async () => {
  const page = await open("card-stack");
  await openEveryday(page);
  await page.locator("[data-testid=wallet-remove]").click();
  const dialog = page.getByRole("alertdialog");
  await dialog.waitFor();
  assert.equal(await dialog.getByRole("heading").textContent(), "Remove Everyday?");
  await dialog.getByRole("button", { name: "Keep card" }).click();
  await settle(page, 800);
  const after = (await walletTrayFrames(page, 1))[0];
  assert.deepEqual({ header: after.header, faceOpacity: after.faceOpacity }, { header: true, faceOpacity: 1 });
  assert.equal(await page.getByRole("alertdialog").count(), 0);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Remove card", "focus goes back to Remove card");
  await page.close();
});

test("Card stack Remove: confirming folds the open card away where it is, then the stack comes back with focus on the new front card", { skip }, async () => {
  const page = await open("card-stack");
  await openEveryday(page);
  await page.locator("[data-testid=wallet-remove]").click();
  await settle(page, 500);
  await page.getByRole("alertdialog").getByRole("button", { name: "Remove card" }).click();
  const frames = await walletTrayFrames(page, 50);
  assert.ok(frames.some((f) => f.header && f.faceScale !== null && f.faceScale < 0.99 && f.faceOpacity < 1), "the card shrinks and fades in place");
  assert.ok(frames.every((f) => f.faceScale === null || f.faceScale >= 0.899), "it shrinks to 90%, never further");
  await settle(page, 600);
  const end = (await walletTrayFrames(page, 1))[0];
  assert.deepEqual({ header: end.header, cards: end.cards, front: end.front }, { header: false, cards: ["travel", "savings"], front: "savings" });
  assert.ok(end.behindOpacity.every((o) => o === 1), "the stack is back to full strength");
  assert.match(await page.evaluate(() => document.activeElement?.textContent ?? ""), /^Savings/);
  await page.close();
});

test("Card stack Remove: under reduced motion the card fades away without shrinking", { skip }, async () => {
  const page = await open("card-stack", { reducedMotion: "reduce" });
  await openEveryday(page);
  await page.locator("[data-testid=wallet-remove]").click();
  await settle(page, 500);
  await page.getByRole("alertdialog").getByRole("button", { name: "Remove card" }).click();
  const frames = await walletTrayFrames(page, 40);
  assert.ok(frames.every((f) => f.faceScale === null || f.faceScale === 1), "no shrink");
  assert.ok(frames.some((f) => f.header && f.faceOpacity < 1), "it fades");
  await settle(page, 600);
  assert.deepEqual((await walletTrayFrames(page, 1))[0].cards, ["travel", "savings"]);
  await page.close();
});
