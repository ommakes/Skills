// Drives vois-field's error shake (errorMotionEvent, DS-ANIMATION-010) in a real browser. It builds a small page from the real
// registry files, so it needs no harness story: the Field is shown with a FieldError, with the `invalid` prop, with a ref, in an
// InputGroup, disabled, and in a host with no shake tokens. Needs the `playwright` package and a Chromium; without them the
// tests are skipped, not passed. Run: node registry/scripts/field.test.mjs
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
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
  return spawnSync(process.execPath, ["-e", "const p=require('playwright');p.chromium.launch().then(b=>b.close()).then(()=>process.exit(0),()=>process.exit(1))"], { stdio: "ignore", cwd: registryDir }).status === 0;
})();
const skip = browserOk ? false : "playwright or its Chromium is not installed here, so the real-browser tests did not run";

const ENTRY = `
import * as React from "react"
import { createRoot } from "react-dom/client"
import { Field, FieldControl, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"

// Each case has a button that bumps the counter the way a submit handler would, and one that makes the field invalid.
function Case({ name, mode = "error", initiallyInvalid = false, ...field }) {
  const [n, setN] = React.useState(0)
  const [bad, setBad] = React.useState(initiallyInvalid)
  const fieldProps = mode === "error" ? {} : { invalid: bad }
  // In a group, FieldControl wraps the input and the group around it owns the visible border.
  const control = mode === "group" ? <InputGroup><FieldControl><InputGroupInput /></FieldControl></InputGroup> : <FieldControl><Input /></FieldControl>
  return (
    <div data-case={name}>
      <Field errorMotionEvent={n} {...fieldProps} {...field}>
        <FieldLabel>{name}</FieldLabel>
        {control}
        {mode === "error" && <FieldError>{bad ? "Wrong." : null}</FieldError>}
      </Field>
      <button data-act="reject" onClick={() => { setBad(true); setN((x) => x + 1) }}>reject</button>
      <button data-act="bump-only" onClick={() => setN((x) => x + 1)}>bump</button>
      <button data-act="invalidate" onClick={() => setBad(true)}>invalidate</button>
    </div>
  )
}
function WithRef() {
  const ref = React.useRef(null)
  window.__fieldRef = ref
  return <Case name="ref" mode="prop" ref={ref} />
}
createRoot(document.getElementById("root")).render(
  <>
    <Case name="error" />
    <Case name="prop" mode="prop" />
    <Case name="group" mode="group" />
    <Case name="disabled" mode="prop" />
    <Case name="initial" mode="prop" initiallyInvalid />
    <WithRef />
    <div style={{ "--motion-duration-shake": "initial" }}><Case name="notokens" mode="prop" /></div>
    <div style={{ "--motion-duration-shake": "xms" }}><Case name="baddur" mode="prop" /></div>
    <div style={{ "--motion-distance-shake": "initial" }}><Case name="nodistance" mode="prop" /></div>
  </>
)
`;

let dir, server, browser, base;
before(async () => {
  if (skip) return;
  const { build } = require("esbuild");
  const { aliasMap } = await import(new URL("../harness/build.mjs", import.meta.url));
  const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));
  dir = mkdtempSync(join(tmpdir(), "vois-field-"));
  writeFileSync(join(dir, "entry.jsx"), ENTRY);
  await build({
    entryPoints: [join(dir, "entry.jsx")], outfile: join(dir, "app.js"), bundle: true, format: "iife", platform: "browser", target: "es2022",
    jsx: "automatic", nodePaths: [join(registryDir, "node_modules")], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
    plugins: [{ name: "alias", setup(b) { b.onResolve({ filter: /^@\// }, (a) => { const p = aliases.get(a.path); return p ? { path: p } : { errors: [{ text: `${a.path} is not a registry install target` }] }; }); } }],
  });
  const tokens = readFileSync(join(registryDir, "vois/tokens/motion-tokens.css"), "utf8");
  writeFileSync(join(dir, "index.html"), `<!doctype html><html><head><meta charset="utf-8"><style>${tokens}</style></head><body><div id="root"></div><script src="/app.js"></script></body></html>`);
  server = createServer((req, res) => {
    const file = req.url.startsWith("/app.js") ? "app.js" : "index.html";
    res.writeHead(200, { "content-type": file === "app.js" ? "text/javascript" : "text/html" });
    res.end(readFileSync(join(dir, file)));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await playwright.chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

async function open(opts = {}) {
  const page = await browser.newPage({ viewport: { width: 700, height: 900 }, ...opts });
  await page.goto(base);
  await page.locator("[data-case=error] input").waitFor();
  return page;
}

// Records every shake animation (not a CSS transition) that runs on the case's border element, for 500 ms after `act`.
async function shakes(page, name, act) {
  await page.evaluate((name) => {
    const root = document.querySelector(`[data-case=${name}]`);
    const target = root.querySelector("[data-slot=input-group]") ?? root.querySelector("input");
    window.__shakes = [];
    const seen = new Set();
    const tick = () => {
      for (const a of target.getAnimations()) {
        if (a instanceof CSSTransition || seen.has(a)) continue;
        seen.add(a);
        const k = a.effect.getKeyframes();
        window.__shakes.push({ duration: a.effect.getTiming().duration, offsets: k.map((f) => +f.offset.toFixed(4)), translate: k.map((f) => f.translate), onGroup: target.dataset.slot === "input-group" });
      }
      if (performance.now() < window.__until) requestAnimationFrame(tick);
    };
    window.__until = performance.now() + 500;
    requestAnimationFrame(tick);
  }, name);
  await act();
  await page.waitForTimeout(520);
  return page.evaluate(() => window.__shakes);
}
const press = (page, name, act) => () => page.locator(`[data-case=${name}] [data-act=${act}]`).click();

test("a rejected submit with a FieldError shakes the control once, with the DS-ANIMATION-010 keyframes", { skip }, async () => {
  const page = await open();
  const out = await shakes(page, "error", press(page, "error", "reject"));
  assert.equal(out.length, 1, "one shake, even though the error appears one render after the counter changes");
  assert.equal(out[0].duration, 280);
  assert.deepEqual(out[0].offsets, [0, 0.2857, 0.5714, 0.7857, 1]);
  assert.deepEqual(out[0].translate.map((t) => parseFloat(t)), [0, 6, -6, 4, 0]);
  await page.close();
});

test("a rejected submit with the invalid prop shakes", { skip }, async () => {
  const page = await open();
  assert.equal((await shakes(page, "prop", press(page, "prop", "reject"))).length, 1);
  await page.close();
});

test("a second rejection while the field is still invalid shakes again", { skip }, async () => {
  const page = await open();
  await shakes(page, "prop", press(page, "prop", "reject"));
  assert.equal((await shakes(page, "prop", press(page, "prop", "reject"))).length, 1);
  await page.close();
});

test("a keyboard submit shakes too, because the rule makes this its one exception", { skip }, async () => {
  const page = await open();
  assert.equal((await shakes(page, "prop", async () => { await page.locator("[data-case=prop] [data-act=reject]").focus(); await page.keyboard.press("Enter"); })).length, 1);
  await page.close();
});

test("a consumer's ref on Field still gets the element, and the shake still plays", { skip }, async () => {
  const page = await open();
  assert.equal(await page.evaluate(() => window.__fieldRef.current?.dataset.slot), "field", "the caller's ref points at the Field element");
  assert.equal((await shakes(page, "ref", press(page, "ref", "reject"))).length, 1);
  await page.close();
});

test("an InputGroup moves, not the input inside it", { skip }, async () => {
  const page = await open();
  const out = await shakes(page, "group", press(page, "group", "reject"));
  assert.equal(out.length, 1);
  assert.equal(out[0].onGroup, true);
  await page.close();
});

test("no shake without a counter change: typing, a field that becomes invalid, or a counter bump on a valid field", { skip }, async () => {
  const page = await open();
  assert.equal((await shakes(page, "prop", press(page, "prop", "invalidate"))).length, 0, "becoming invalid is not a rejected submit");
  assert.equal((await shakes(page, "prop", async () => { await page.locator("[data-case=prop] input").fill("hello"); })).length, 0, "typing");
  const valid = await open();
  assert.equal((await shakes(valid, "prop", press(valid, "prop", "bump-only"))).length, 0, "a bump on a valid field");
  // That bump must not stay armed: becoming invalid later, in a later task, still does not shake.
  assert.equal((await shakes(valid, "prop", press(valid, "prop", "invalidate"))).length, 0, "the bump did not wait for a later error");
  await valid.close();
  await page.close();
});

test("reduced motion, a disabled control and a host with no shake tokens all mean no shake", { skip }, async () => {
  const reduced = await open({ reducedMotion: "reduce" });
  assert.equal((await shakes(reduced, "prop", press(reduced, "prop", "reject"))).length, 0, "reduced motion");
  await reduced.close();
  const page = await open();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.evaluate(() => { document.querySelector("[data-case=disabled] input").disabled = true; });
  assert.equal((await shakes(page, "disabled", press(page, "disabled", "reject"))).length, 0, "disabled control");
  assert.equal((await shakes(page, "notokens", press(page, "notokens", "reject"))).length, 0, "missing --motion-duration-shake");
  assert.equal((await shakes(page, "nodistance", press(page, "nodistance", "reject"))).length, 0, "missing --motion-distance-shake");
  assert.equal((await shakes(page, "baddur", press(page, "baddur", "reject"))).length, 0, "a duration that is not a number");
  assert.deepEqual(errors, [], "and none of these throws");
  await page.close();
});

test("typing while the shake runs cancels it", { skip }, async () => {
  const page = await open();
  await page.locator("[data-case=prop] [data-act=reject]").click();
  await page.locator("[data-case=prop] input").pressSequentially("a");
  const left = await page.evaluate(() => [...document.querySelector("[data-case=prop] input").getAnimations()].filter((a) => !(a instanceof CSSTransition)).length);
  assert.equal(left, 0);
  await page.close();
});

test("a host with no matchMedia gets no shake and no error", { skip }, async () => {
  const page = await browser.newPage({ viewport: { width: 700, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => { delete window.matchMedia; });
  await page.goto(base);
  await page.locator("[data-case=error] input").waitFor();
  assert.equal((await shakes(page, "prop", press(page, "prop", "reject"))).length, 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test("a field that is invalid on first render does not shake", { skip }, async () => {
  const page = await browser.newPage({ viewport: { width: 700, height: 900 } });
  await page.addInitScript(() => {
    window.__animateCalls = 0;
    const real = Element.prototype.animate;
    Element.prototype.animate = function (...args) { window.__animateCalls++; return real.apply(this, args); };
  });
  await page.goto(base);
  await page.locator("[data-case=initial] input").waitFor();
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.__animateCalls), 0);
  await page.close();
});

// More form and input behaviors on their own page: amount paste, the avatar and color form values, the Likert keyboard,
// comma decimals, and callers' own handlers on the carousel and anchor picker. They live here so the port to public
// needs no new file.
describe("form behaviors", () => {
const ENTRY = `
import * as React from "react"
import { createRoot } from "react-dom/client"
import { AmountField, pastedAmount } from "@/components/ui/amount-field"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { LikertBattery } from "@/components/ui/questionnaire/likert-battery"
import { AnchorPicker } from "@/components/ui/anchor-picker"
import { Carousel, CarouselContent, CarouselItem, CarouselNext } from "@/components/ui/carousel"
import { ColorField, ColorPicker } from "@/components/ui/color-picker"
import { NumberField } from "@/components/ui/number-field"
import { SwatchPicker } from "@/components/ui/swatch-picker"
import { parseNumber } from "@/lib/control-logic"
window.parseNumber = parseNumber
window.calls = []

window.pastedAmount = pastedAmount

function Avatar() {
  const [src, setSrc] = React.useState(undefined)
  return (
    <form id="form">
      <AvatarUpload label="Photo" name="photo" accept="image/png" src={src} removeAction="corner"
        onFileSelect={(f) => setSrc(URL.createObjectURL(f))} onRemove={() => setSrc(undefined)} onRestore={setSrc} />
      <button type="reset">Reset</button>
    </form>
  )
}
function Battery() {
  const [value, setValue] = React.useState([null, null, null])
  window.__battery = value
  return <LikertBattery name="b" legend="Rate" statements={["One", "Two", "Three"]} labels={["v1", "v2", "v3", "v4", "v5"]} value={value} onChange={setValue} />
}
const GROUPS = [{ label: "Brand", swatches: [{ value: "red", label: "Red", color: "#ff0000" }, { value: "blue", label: "Blue", color: "#0000ff" }] }]
const track = { display: "flex", width: 300 }, slide = { flex: "0 0 300px" }
function Handlers({ stop }) {
  const own = (name) => (e) => { window.calls.push(name); if (stop) e.preventDefault() }
  return (
    <>
      <AnchorPicker aria-label="Anchor" defaultValue="center" onKeyDown={own("key")} />
      <Carousel setApi={(api) => { window.api = api }}>
        <CarouselContent style={track}><CarouselItem style={slide}>1</CarouselItem><CarouselItem style={slide}>2</CarouselItem></CarouselContent>
        <CarouselNext onClick={own("click")} />
      </Carousel>
    </>
  )
}
const cases = {
  amount: <AmountField aria-label="Amount" locale="en-US" />, avatar: <Avatar />, battery: <Battery />,
  handlers: <Handlers />, stopped: <Handlers stop />,
  posts: (
    <form id="form">
      <ColorPicker aria-label="Picker" name="picker" defaultValue="#112233" />
      <ColorField aria-label="Field" panelLabel="Field color" name="field" defaultValue="#445566" />
      <SwatchPicker aria-label="Swatch" name="swatch" groups={GROUPS} defaultValue="red" />
      <NumberField aria-label="Qty" step={0.1} defaultValue={2} />
      <button type="reset">Reset</button>
    </form>
  ),
}
createRoot(document.getElementById("root")).render(cases[location.hash.slice(1)])
`;

let dir, browser, html;
before(async () => {
  if (skip) return;
  const { build } = require("esbuild");
  const { aliasMap } = await import(new URL("../harness/build.mjs", import.meta.url));
  const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));
  dir = mkdtempSync(join(tmpdir(), "vois-forms-"));
  writeFileSync(join(dir, "entry.jsx"), ENTRY);
  await build({
    entryPoints: [join(dir, "entry.jsx")], outfile: join(dir, "app.js"), bundle: true, format: "iife", platform: "browser", target: "es2022",
    jsx: "automatic", nodePaths: [join(registryDir, "node_modules")], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
    plugins: [{ name: "alias", setup(b) { b.onResolve({ filter: /^@\// }, (a) => { const p = aliases.get(a.path); return p ? { path: p } : { errors: [{ text: `${a.path} is not a registry install target` }] }; }); } }],
  });
  html = `<!doctype html><meta charset="utf-8"><div id="root"></div>`;
  browser = await playwright.chromium.launch();
});
after(async () => {
  await browser?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

async function open(name) {
  const page = await browser.newPage();
  await page.route("http://vois.test/", (r) => r.fulfill({ contentType: "text/html", body: html }));
  await page.goto(`http://vois.test/#${name}`);
  await page.addScriptTag({ path: join(dir, "app.js") });
  return page;
}

async function paste(page, text) {
  await page.getByLabel("Amount").evaluate((el, text) => {
    const data = new DataTransfer();
    data.setData("text/plain", text);
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, text);
}

test("AmountField: a pasted amount with a sign and separators is taken, and replaces the value", { skip }, async () => {
  const page = await open("amount");
  const input = page.getByLabel("Amount");
  for (const [text, want] of [["1,234.50", "1234.50"], ["$45", "45"], [" USD 1,000,000 ", "1000000"], ["12,34,567", "1234567"], ["7.5", "7.5"]]) {
    await paste(page, text);
    await page.waitForFunction((want) => document.querySelector("input").value === want, want);
    assert.equal(await input.inputValue(), want, text);
  }
  await page.close();
});

test("AmountField: a paste that cannot be read for sure changes nothing", { skip }, async () => {
  const page = await open("amount");
  const read = (text, locale) => page.evaluate(([text, locale]) => window.pastedAmount(text, {
    decimal: locale === "en" ? "." : ",", group: locale === "de" ? "." : locale === "fr" ? "\u202f" : ",",
    symbol: locale === "en" ? "$" : "€", currency: locale === "en" ? "USD" : "EUR", fractionDigits: 2, maxDigits: 12,
  }), [text, locale]);
  for (const text of ["1,5", "-45", "(45)", "45 and 50", "1,234.567", "abc", ""]) assert.equal(await read(text, "en"), null, text);
  assert.equal(await read("1.234,50 €", "de"), "1234.50");
  assert.equal(await read("1,5", "de"), "1.5");
  assert.equal(await read("1 234,50 €", "fr"), "1234.50");
  await page.close();
});

const PNG = { name: "a.png", mimeType: "image/png", buffer: Buffer.from("89504e470d0a1a0a", "hex") };
const posted = (page) => page.evaluate(() => {
  const file = new FormData(document.getElementById("form")).get("photo");
  return { name: file.name, size: file.size };
});
const EMPTY = { name: "", size: 0 };

test("AvatarUpload: a form gets the picked file, keeps it through a rejected pick, and follows remove, undo and reset", { skip }, async () => {
  const page = await open("avatar");
  const picker = page.locator("input[type=file]").first();
  await picker.setInputFiles(PNG);
  assert.deepEqual(await posted(page), { name: "a.png", size: 8 });
  await picker.setInputFiles({ name: "b.txt", mimeType: "text/plain", buffer: Buffer.from("no") });
  assert.deepEqual(await posted(page), { name: "a.png", size: 8 }, "a rejected file is not posted");
  await page.getByRole("button", { name: "Remove current picture: Photo" }).click();
  assert.deepEqual(await posted(page), EMPTY);
  await page.getByRole("button", { name: "Undo" }).click();
  assert.deepEqual(await posted(page), { name: "a.png", size: 8 });
  await page.getByRole("button", { name: "Reset" }).click();
  assert.deepEqual(await posted(page), EMPTY);
  await page.close();
});

const radio = (page, statement, label) => page.getByRole("radiogroup", { name: statement }).getByRole("radio", { name: label });
const values = (page) => page.evaluate(() => window.__battery);
const openStatement = (page) => page.evaluate(() => document.querySelector("h4 button[aria-expanded=true]")?.textContent.slice(0, 3) ?? null);
// The radio group selects while an arrow key is held, so the key has to stay down for a moment as a person's does.
async function press(page, key) {
  await page.keyboard.down(key);
  await page.waitForTimeout(50);
  await page.keyboard.up(key);
}

test("LikertBattery: arrows move through the points without leaving the statement; Enter and Space finish it", { skip }, async () => {
  const page = await open("battery");
  await radio(page, "One", "v1").focus();
  await press(page, "ArrowDown");
  await press(page, "ArrowDown");
  assert.deepEqual(await values(page), [3, null, null]);
  assert.equal(await openStatement(page), "One");
  await press(page, "Space");
  assert.equal(await openStatement(page), "Two", "Space on the chosen point finishes");
  await radio(page, "Two", "v1").focus();
  await press(page, "ArrowDown");
  await press(page, "Enter");
  assert.deepEqual(await values(page), [3, 2, null]);
  assert.equal(await openStatement(page), "Thr", "Enter finishes");
  await radio(page, "Three", "v4").focus();
  await press(page, "Space");
  assert.deepEqual(await values(page), [3, 2, 4], "Space on an unchosen point answers");
  assert.equal(await openStatement(page), null);
  await page.close();
});

test("LikertBattery: one click answers and moves on, and a click on the chosen point moves on too", { skip }, async () => {
  const page = await open("battery");
  await radio(page, "One", "v2").click();
  assert.deepEqual(await values(page), [2, null, null]);
  assert.equal(await openStatement(page), "Two");
  await page.getByRole("button", { name: /^One/ }).click();
  await radio(page, "One", "v2").click();
  assert.equal(await openStatement(page), "Two");
  // The same through the row's text, which is where most people tap.
  await page.getByRole("button", { name: /^One/ }).click();
  await page.getByRole("radiogroup", { name: "One" }).getByText("v2", { exact: true }).click();
  assert.equal(await openStatement(page), "Two");
  await page.close();
});

  for (const [name, stopped] of [["handlers", false], ["stopped", true]]) {
    test(`a caller's own handler runs on the anchor picker and carousel${stopped ? ", and preventDefault stops the built-in one" : " without replacing the built-in one"}`, { skip }, async () => {
      const page = await open(name);
      await page.getByRole("radiogroup", { name: "Anchor" }).getByRole("radio", { checked: true }).focus();
      await press(page, "ArrowRight");
      const chosen = await page.getByRole("radio", { checked: true }).getAttribute("aria-label");
      await page.getByRole("button", { name: "Next slide" }).click();
      await page.waitForTimeout(100);
      assert.deepEqual(await page.evaluate(() => window.calls), ["key", "click"]);
      assert.equal(await page.evaluate(() => window.api.selectedScrollSnap()), stopped ? 0 : 1);
      assert.equal(/center right|right center|^right$/i.test(chosen), !stopped, chosen);
      await page.close();
    });
  }

  test("a number typed with a decimal comma is read, and thousands commas still are", { skip }, async () => {
    const page = await open("posts");
    const read = (text) => page.evaluate((text) => window.parseNumber(text), text);
    for (const [text, want] of [["1,5", 1.5], ["12,34", 12.34], ["0,125", 0.125], [",5", 0.5], ["1,200", 1200], ["1,200.5", 1200.5], ["1,000,000", 1000000], ["5,", 5], ["$1,5", 1.5], ["1,2,3", null], ["1.5,2", null]]) {
      assert.equal(await read(text), want, text);
    }
    const qty = page.getByRole("spinbutton", { name: "Qty" });
    await qty.fill("1,5");
    await qty.press("Enter");
    assert.equal(await qty.inputValue(), "1.5");
    await page.close();
  });

  test("the color picker, color field and swatch picker post with a form and go back on reset", { skip }, async () => {
    const page = await open("posts");
    const data = () => page.evaluate(() => Object.fromEntries(["picker", "field", "swatch"].map((k) => [k, new FormData(document.getElementById("form")).get(k)])));
    const start = { picker: "#112233", field: "#445566", swatch: "red" };
    assert.deepEqual(await data(), start);
    const hex = page.getByRole("textbox", { name: "Hex color" });
    await hex.fill("#abcdef");
    await hex.press("Enter");
    await page.getByRole("button", { name: "Swatch" }).click();
    await page.getByRole("radio", { name: "Blue" }).click();
    assert.deepEqual(await data(), { ...start, picker: "#abcdef", swatch: "blue" });
    await page.getByRole("button", { name: "Reset" }).click();
    await page.waitForTimeout(50);
    assert.deepEqual(await data(), start);
    await page.close();
  });
});

// First behavior tests for six components that had none: panel layout, stepper, choice list, command palette,
// calendar and scroll area. Same reason for living here: no new file for the port to public.
describe("component behaviors", () => {
  const ENTRY = `
import * as React from "react"
import { createRoot } from "react-dom/client"
import { PanelLayout, PanelLayoutMain, PanelLayoutPanel } from "@/components/ui/panel-layout"
import { Stepper, StepperItem } from "@/components/ui/stepper"
import { ChoiceRadioGroup, ChoiceCheckboxGroup, ChoiceListItem } from "@/components/ui/choice-list"
import { CommandDialog, CommandInput, CommandList, CommandEmpty, CommandItem } from "@/components/ui/command"
import { Calendar } from "@/components/ui/calendar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

window.calls = []
function Panels() {
  const [open, setOpen] = React.useState(false)
  return (
    <PanelLayout open={open} onOpenChange={setOpen}>
      <PanelLayoutMain><button onClick={() => setOpen(true)}>Details</button></PanelLayoutMain>
      <PanelLayoutPanel aria-label="Record"><button>Inside</button></PanelLayoutPanel>
    </PanelLayout>
  )
}
function Palette() {
  const [open, setOpen] = React.useState(true)
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search" />
      <CommandList>
        <CommandEmpty>Nothing found</CommandEmpty>
        <CommandItem onSelect={() => window.calls.push("invite")}>Invite a teammate</CommandItem>
        <CommandItem onSelect={() => window.calls.push("export")}>Export members</CommandItem>
      </CommandList>
    </CommandDialog>
  )
}
function Days() {
  const [day, setDay] = React.useState()
  window.day = day && day.getDate()
  return <Calendar mode="single" selected={day} onSelect={setDay} defaultMonth={new Date(2026, 2, 1)} disabled={new Date(2026, 2, 12)} />
}
const cases = {
  panels: <Panels />,
  stepper: (
    <Stepper aria-label="Setup">
      <StepperItem step={1} status="complete" label="Account" onSelect={() => window.calls.push(1)} />
      <StepperItem step={2} status="current" label="Team" onSelect={() => window.calls.push(2)} />
      <StepperItem step={3} status="upcoming" label="Billing" onSelect={() => window.calls.push(3)} />
    </Stepper>
  ),
  choices: (
    <form id="form">
      <ChoiceRadioGroup name="plan" aria-label="Plan" defaultValue="free">
        <ChoiceListItem value="free" label="Free" />
        <ChoiceListItem value="pro" label="Pro" />
        <ChoiceListItem value="old" label="Retired" disabled />
      </ChoiceRadioGroup>
      <ChoiceCheckboxGroup name="extra" aria-label="Extras" defaultValue={["a"]} onValueChange={(v) => window.calls.push(v.join())}>
        <ChoiceListItem value="a" label="Audit log" />
        <ChoiceListItem value="b" label="Backups" />
      </ChoiceCheckboxGroup>
    </form>
  ),
  alerts: (
    <>
      <Alert><AlertDescription>Due Jan 20</AlertDescription></Alert>
      <Alert variant="negative" role="alert"><AlertTitle>Payment failed</AlertTitle></Alert>
      <Alert variant="positive" icon={false}>Paid</Alert>
    </>
  ),
  palette: <Palette />,
  days: <Days />,
  scroll: (
    <>
      <ScrollArea style={{ height: 60 }} data-testid="text"><div style={{ height: 400 }}>Long text</div></ScrollArea>
      <ScrollArea style={{ height: 60 }} data-testid="links"><div style={{ height: 400 }}><a href="#x">A link</a></div></ScrollArea>
      <ScrollArea style={{ height: 60 }} data-testid="short"><div>Short</div></ScrollArea>
    </>
  ),
}
createRoot(document.getElementById("root")).render(cases[location.hash.slice(1)])
`;
  const STYLE = ":root{--breakpoint-md:768px;--breakpoint-lg:1024px;--nav-rail:72px;--nav-sidebar:240px;--main-min:480px;--panel-push-min:320px;--panel-push-default:360px;--panel-push-max:420px}[data-slot=scroll-area-viewport]{height:100%}";

  let dir, browser;
  before(async () => {
    if (skip) return;
    const { build } = require("esbuild");
    const { aliasMap } = await import(new URL("../harness/build.mjs", import.meta.url));
    const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));
    dir = mkdtempSync(join(tmpdir(), "vois-behaviors-"));
    writeFileSync(join(dir, "entry.jsx"), ENTRY);
    await build({
      entryPoints: [join(dir, "entry.jsx")], outfile: join(dir, "app.js"), bundle: true, format: "iife", platform: "browser", target: "es2022",
      jsx: "automatic", nodePaths: [join(registryDir, "node_modules")], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
      plugins: [{ name: "alias", setup(b) { b.onResolve({ filter: /^@\// }, (a) => { const p = aliases.get(a.path); return p ? { path: p } : { errors: [{ text: `${a.path} is not a registry install target` }] }; }); } }],
    });
    browser = await playwright.chromium.launch();
  });
  after(async () => {
    await browser?.close();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  async function open(name, width = 1280) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.route("http://vois.test/", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><style>${STYLE}</style><div id="root"></div>` }));
    await page.goto(`http://vois.test/#${name}`);
    await page.addScriptTag({ path: join(dir, "app.js") });
    return page;
  }
  const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent || "");
  const calls = (page) => page.evaluate(() => window.calls);

  test("PanelLayout: a panel that covers the page takes focus, makes the page inert, and Escape gives focus back", { skip }, async () => {
    const page = await open("panels", 500);
    await page.getByRole("button", { name: "Details" }).click();
    const panel = page.getByRole("complementary", { name: "Record" });
    await panel.waitFor();
    assert.equal(await focused(page), "Record");
    assert.equal(await page.locator("[data-slot=panel-layout-main]").evaluate((el) => el.inert), true);
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    assert.equal(await focused(page), "Details");
    await page.close();
  });

  test("PanelLayout: a panel beside the page leaves focus and the page alone", { skip }, async () => {
    const page = await open("panels", 1280);
    await page.getByRole("button", { name: "Details" }).click();
    await page.getByRole("complementary", { name: "Record" }).waitFor();
    assert.equal(await focused(page), "Details");
    assert.equal(await page.locator("[data-slot=panel-layout-main]").evaluate((el) => el.inert), false);
    await page.close();
  });

  test("Stepper: marks the current step, and only a finished step can be pressed", { skip }, async () => {
    const page = await open("stepper");
    assert.match(await page.locator("li[aria-current=step]").textContent(), /Team/);
    assert.equal(await page.getByRole("button").count(), 1);
    await page.getByRole("button", { name: /Step 1, Account, Completed/ }).click();
    assert.deepEqual(await calls(page), [1]);
    await page.close();
  });

  test("Stepper: a finished step is 44px to press, or 48 on touch, though its marker is 32", { skip }, async () => {
    // This one needs the real classes, so it compiles the component's CSS.
    writeFileSync(join(dir, "step.css"), `@import "tailwindcss" source(none);\n@import "${registryDir}/vois/tokens/vois-tokens.css";\n@source "${registryDir}/vois/stepper/stepper.tsx";\n`);
    symlinkSync(join(registryDir, "node_modules"), join(dir, "node_modules"));
    execFileSync(process.execPath, [join(dir, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs"), "-i", "step.css", "-o", "step.out.css"], { cwd: dir, stdio: "ignore" });
    for (const [touch, min] of [[false, 44], [true, 48]]) {
      const context = await browser.newContext({ viewport: { width: 360, height: 700 }, hasTouch: touch, isMobile: touch });
      const page = await context.newPage();
      await page.route("http://vois.test/", (r) => r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><div id="root" style="padding:40px"></div>' }));
      await page.goto("http://vois.test/#stepper");
      await page.addStyleTag({ path: join(dir, "step.out.css") });
      await page.addScriptTag({ path: join(dir, "app.js") });
      const step = page.getByRole("button", { name: /Step 1, Account/ });
      const marker = await step.locator("[data-slot=stepper-marker]").boundingBox();
      assert.equal(marker.height, 32);
      const [x, y] = [marker.x + marker.width / 2, marker.y + marker.height / 2];
      const edge = min / 2 - 1;
      for (const [dx, dy] of [[-edge, 0], [0, -edge], [0, edge]]) {
        assert.equal(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-slot=stepper-trigger]"), [x + dx, y + dy]), true, `${min}px at ${dx},${dy}`);
      }
      await context.close();
    }
  });

  test("Alert: no role unless given, a hidden icon per status, and none when turned off", { skip }, async () => {
    const page = await open("alerts");
    const alerts = page.locator("[data-slot=alert]");
    await alerts.first().waitFor();
    assert.deepEqual(await alerts.evaluateAll((els) => els.map((el) => [el.dataset.variant, el.getAttribute("role")])), [["info", null], ["negative", "alert"], ["positive", null]]);
    assert.equal(await page.locator("[data-slot=alert-icon][aria-hidden=true]").count(), 2);
    const shapes = await page.locator("[data-slot=alert-icon] svg").evaluateAll((els) => els.map((el) => el.innerHTML));
    assert.notEqual(shapes[0], shapes[1]);
    await page.close();
  });

  test("Input: date and time inputs drop the native appearance that makes iOS oversize them", { skip }, async () => {
    // Chromium does not have the iOS width bug, so this checks the fix is applied and the box fits, not the bug.
    writeFileSync(join(dir, "input.css"), `@import "tailwindcss" source(none);\n@import "${registryDir}/vois/tokens/vois-tokens.css";\n@source "${registryDir}/vois/input/input.tsx";\n`);
    execFileSync(process.execPath, [join(registryDir, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs"), "-i", "input.css", "-o", "input.out.css"], { cwd: dir, stdio: "ignore", env: { ...process.env, NODE_PATH: join(registryDir, "node_modules") } });
    const source = readFileSync(join(registryDir, "vois", "input", "input.tsx"), "utf8");
    const classes = [...source.slice(source.indexOf("const dateClasses"), source.indexOf("const inputVariants")).matchAll(/"([^"]+)"/g)].map((m) => m[1]).join(" ");
    const page = await browser.newPage({ viewport: { width: 320, height: 500 } });
    await page.setContent('<div style="width:200px"><input type="date"><input type="time"><input type="text"></div>');
    await page.addStyleTag({ path: join(dir, "input.out.css") });
    await page.evaluate((classes) => document.querySelectorAll("input").forEach((el) => { el.className = "w-full min-w-0 " + classes; }), classes);
    const seen = await page.$$eval("input", (els) => els.map((el) => [el.type, getComputedStyle(el).appearance, el.getBoundingClientRect().width <= 200]));
    assert.deepEqual(seen.map((s) => s[2]), [true, true, true]);
    assert.deepEqual(seen.slice(0, 2).map((s) => s[1]), ["none", "none"]);
    assert.notEqual(seen[2][1], "none", "text inputs are left alone");
    await page.close();
  });

  test("ChoiceList: rows choose by click and keyboard, skip a disabled row, and post with a form", { skip }, async () => {
    const page = await open("choices");
    const posted = () => page.evaluate(() => { const d = new FormData(document.getElementById("form")); return { plan: d.get("plan"), extra: d.getAll("extra") }; });
    assert.deepEqual(await posted(), { plan: "free", extra: ["a"] });
    await page.getByText("Pro", { exact: true }).click();
    await page.getByText("Backups").click();
    assert.deepEqual(await posted(), { plan: "pro", extra: ["a", "b"] });
    await page.getByRole("radio", { name: "Pro" }).focus();
    await page.keyboard.down("ArrowDown");
    await page.waitForTimeout(50);
    await page.keyboard.up("ArrowDown");
    assert.equal((await posted()).plan, "free", "the disabled row is passed over");
    await page.getByRole("checkbox", { name: "Audit log" }).press("Space");
    assert.deepEqual((await posted()).extra, ["b"]);
    assert.deepEqual(await calls(page), ["a,b", "b"]);
    await page.close();
  });

  test("CommandDialog: typing filters, Enter runs the choice, and Escape clears the search before it closes", { skip }, async () => {
    const page = await open("palette");
    const input = page.getByPlaceholder("Search");
    await input.waitFor();
    await input.fill("export");
    assert.equal(await page.getByRole("option").count(), 1);
    await input.press("Enter");
    assert.deepEqual(await calls(page), ["export"]);
    await input.fill("zzz");
    await page.getByText("Nothing found").waitFor();
    await input.press("Escape");
    assert.equal(await input.inputValue(), "");
    assert.equal(await page.getByRole("dialog").count(), 1);
    await input.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.close();
  });

  test("Calendar: arrows move between days, Enter picks one, and a disabled day cannot be picked", { skip }, async () => {
    const page = await open("days");
    const day = (n) => page.getByRole("button", { name: new RegExp(`March ${n}, 2026`) });
    await day(10).click();
    assert.equal(await page.evaluate(() => window.day), 10);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => window.day), 11);
    assert.equal(await day(12).isDisabled(), true);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => window.day), 18);
    await page.close();
  });

  test("ScrollArea: only a scrolling area with nothing to focus inside becomes a tab stop", { skip }, async () => {
    const page = await open("scroll");
    const stop = (id) => page.getByTestId(id).locator("[data-slot=scroll-area-viewport]").getAttribute("tabindex");
    await page.waitForFunction(() => document.querySelector("[data-testid=text] [data-slot=scroll-area-viewport]")?.tabIndex === 0);
    assert.equal(await stop("links"), null);
    assert.equal(await stop("short"), null);
    await page.close();
  });
});

// First behavior tests of their own for eight overlay and form components.
describe("overlay and form behaviors", () => {
  const ENTRY = `
import * as React from "react"
import { createRoot } from "react-dom/client"
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { ToastProvider, ToastViewport, Toast, ToastTitle, ToastAction } from "@/components/ui/toast"

window.calls = []
function Toasts() {
  const [open, setOpen] = React.useState(false)
  const [brief, setBrief] = React.useState(false)
  return (
    <ToastProvider>
      <button onClick={() => setOpen(true)}>Save</button>
      <button onClick={() => setBrief(true)}>Ping</button>
      <Toast open={open} onOpenChange={setOpen} duration={60000}>
        <ToastTitle>Member saved</ToastTitle>
        <ToastAction altText="Undo from the members list" onClick={() => window.calls.push("undo")}>Undo</ToastAction>
      </Toast>
      <Toast open={brief} onOpenChange={setBrief} duration={300}><ToastTitle>Pinged</ToastTitle></Toast>
      <ToastViewport />
    </ToastProvider>
  )
}
const cases = {
  dialog: (
    <Dialog>
      <DialogTrigger>Edit</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit member</DialogTitle>
        <DialogDescription>Change the role.</DialogDescription>
        <input aria-label="Role" />
      </DialogContent>
    </Dialog>
  ),
  alert: (
    <AlertDialog>
      <AlertDialogTrigger>Delete</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete member?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        <AlertDialogCancel>Keep</AlertDialogCancel>
        <AlertDialogAction onClick={() => window.calls.push("delete")}>Delete member</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  ),
  forms: (
    <form id="form">
      <Select name="role" defaultValue="viewer">
        <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="viewer">Viewer</SelectItem>
          <SelectItem value="editor">Editor</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>
      <Checkbox aria-label="Email me" name="email" />
      <Checkbox aria-label="Some" checked="indeterminate" onCheckedChange={() => {}} />
      <Checkbox aria-label="Locked" disabled />
      <RadioGroup name="size" aria-label="Size" defaultValue="s">
        <RadioGroupItem value="s" aria-label="Small" />
        <RadioGroupItem value="m" aria-label="Medium" />
      </RadioGroup>
      <button type="button">After</button>
    </form>
  ),
  popover: (
    <>
      <Popover>
        <PopoverTrigger>Filter</PopoverTrigger>
        <PopoverContent aria-label="Filter options"><input aria-label="Name" /></PopoverContent>
      </Popover>
      <p>Elsewhere</p>
    </>
  ),
  tooltip: (
    <Tooltip>
      <TooltipTrigger>Archive</TooltipTrigger>
      <TooltipContent>Moves it out of the list</TooltipContent>
    </Tooltip>
  ),
  toast: <Toasts />,
}
createRoot(document.getElementById("root")).render(cases[location.hash.slice(1)])
`;

  let dir, browser;
  before(async () => {
    if (skip) return;
    const { build } = require("esbuild");
    const { aliasMap } = await import(new URL("../harness/build.mjs", import.meta.url));
    const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));
    dir = mkdtempSync(join(tmpdir(), "vois-overlays-"));
    writeFileSync(join(dir, "entry.jsx"), ENTRY);
    await build({
      entryPoints: [join(dir, "entry.jsx")], outfile: join(dir, "app.js"), bundle: true, format: "iife", platform: "browser", target: "es2022",
      jsx: "automatic", nodePaths: [join(registryDir, "node_modules")], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
      plugins: [{ name: "alias", setup(b) { b.onResolve({ filter: /^@\// }, (a) => { const p = aliases.get(a.path); return p ? { path: p } : { errors: [{ text: `${a.path} is not a registry install target` }] }; }); } }],
    });
    browser = await playwright.chromium.launch();
  });
  after(async () => {
    await browser?.close();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  async function open(name, width = 1280) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.route("http://vois.test/", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><div id="root"></div>` }));
    await page.goto(`http://vois.test/#${name}`);
    await page.addScriptTag({ path: join(dir, "app.js") });
    return page;
  }
  const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent || "");
  const button = (page, name) => page.getByRole("button", { name, exact: true });
  const openWithKey = async (page, name) => { await button(page, name).focus(); await page.keyboard.press("Enter"); };

  test("Dialog: is named, keeps Tab inside, and Escape or Close gives focus back", { skip }, async () => {
    const page = await open("dialog");
    await openWithKey(page, "Edit");
    const dialog = page.getByRole("dialog", { name: "Edit member" });
    await dialog.waitFor();
    assert.equal(await dialog.evaluate((el) => document.getElementById(el.getAttribute("aria-describedby")).textContent), "Change the role.");
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      assert.equal(await dialog.evaluate((el) => el.contains(document.activeElement)), true);
    }
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(await focused(page), "Edit");
    await openWithKey(page, "Edit");
    await button(page, "Close").click();
    await dialog.waitFor({ state: "detached" });
    await page.close();
  });

  test("AlertDialog: starts on the safe choice, ignores an outside click, and runs only the action", { skip }, async () => {
    const page = await open("alert");
    await openWithKey(page, "Delete");
    const dialog = page.getByRole("alertdialog", { name: "Delete member?" });
    await dialog.waitFor();
    assert.equal(await focused(page), "Keep");
    await page.mouse.click(1200, 700);
    assert.equal(await dialog.count(), 1);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(await focused(page), "Delete");
    assert.deepEqual(await page.evaluate(() => window.calls), []);
    await openWithKey(page, "Delete");
    await button(page, "Delete member").click();
    await dialog.waitFor({ state: "detached" });
    assert.deepEqual(await page.evaluate(() => window.calls), ["delete"]);
    await page.close();
  });

  const posted = (page) => page.evaluate(() => { const d = new FormData(document.getElementById("form")); return { role: d.get("role"), email: d.get("email"), size: d.get("size") }; });

  test("Select: works from the keyboard and posts with a form", { skip }, async () => {
    const page = await open("forms");
    assert.equal((await posted(page)).role, "viewer");
    const trigger = page.getByRole("combobox", { name: "Role" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("option", { name: "Viewer" }).waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "option");
    await page.keyboard.press("ArrowDown");
    await page.waitForFunction(() => document.activeElement?.textContent === "Editor");
    await page.keyboard.press("Enter");
    await page.getByRole("listbox").waitFor({ state: "detached" });
    assert.equal((await posted(page)).role, "editor");
    assert.match(await trigger.textContent(), /Editor/);
    await page.close();
  });

  test("Checkbox: Space and click toggle it, a mixed one says so, a disabled one stays put", { skip }, async () => {
    const page = await open("forms");
    const box = page.getByRole("checkbox", { name: "Email me" });
    assert.equal((await posted(page)).email, null);
    await box.press("Space");
    assert.equal((await posted(page)).email, "on");
    await box.click();
    assert.equal((await posted(page)).email, null);
    assert.equal(await page.getByRole("checkbox", { name: "Some" }).getAttribute("aria-checked"), "mixed");
    assert.equal(await page.getByRole("checkbox", { name: "Locked" }).isDisabled(), true);
    await page.close();
  });

  test("RadioGroup: one tab stop, arrows choose and wrap, and the choice posts", { skip }, async () => {
    const page = await open("forms");
    await page.getByRole("radio", { name: "Small" }).focus();
    for (const want of ["m", "s"]) {
      await page.keyboard.down("ArrowDown");
      await page.waitForTimeout(50);
      await page.keyboard.up("ArrowDown");
      assert.equal((await posted(page)).size, want);
    }
    await page.keyboard.press("Tab");
    assert.equal(await focused(page), "After");
    await page.close();
  });

  test("Popover: focus moves in, Escape gives it back, and an outside click closes it", { skip }, async () => {
    const page = await open("popover");
    await openWithKey(page, "Filter");
    const panel = page.getByRole("dialog", { name: "Filter options" });
    await panel.waitFor();
    assert.equal(await focused(page), "Name");
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    await page.waitForFunction(() => document.activeElement?.textContent === "Filter"); // Radix returns focus a tick later
    await button(page, "Filter").click();
    await panel.waitFor();
    await page.getByText("Elsewhere").click();
    await panel.waitFor({ state: "detached" });
    await page.close();
  });

  test("Tooltip: shows on keyboard focus and on hover, describes its trigger, and Escape hides it", { skip }, async () => {
    const page = await open("tooltip");
    await page.keyboard.press("Tab");
    const tip = page.getByRole("tooltip");
    await tip.waitFor({ state: "attached" });
    const described = () => button(page, "Archive").evaluate((el) => document.getElementById(el.getAttribute("aria-describedby"))?.textContent ?? null);
    assert.equal(await described(), "Moves it out of the list");
    await page.keyboard.press("Escape");
    await tip.waitFor({ state: "detached" });
    await button(page, "Archive").evaluate((el) => el.blur());
    await button(page, "Archive").hover();
    await tip.waitFor({ state: "attached" });
    await page.close();
  });

  test("Toast: announces, runs its action, closes by button, and leaves by itself after its time", { skip }, async () => {
    const page = await open("toast");
    const shown = page.locator("[data-slot=toast]");
    await button(page, "Save").click();
    await shown.filter({ hasText: "Member saved" }).waitFor();
    await page.getByRole("status").filter({ hasText: "Member saved" }).first().waitFor({ state: "attached" });
    await button(page, "Undo").click();
    await shown.waitFor({ state: "detached" });
    assert.deepEqual(await page.evaluate(() => window.calls), ["undo"]);
    await button(page, "Save").click();
    await button(page, "Close").click();
    await shown.waitFor({ state: "detached" });
    await page.close();
    // A fresh page: with radix-ui 1.8.1, the version installed here, closing a toast by its button leaves later ones
    // paused. Newer radix-ui, which a new install gets, resets the pause once no toast is left.
    const later = await open("toast");
    await button(later, "Ping").click();
    await later.locator("[data-slot=toast]").waitFor();
    await later.locator("[data-slot=toast]").waitFor({ state: "detached", timeout: 5000 });
    await later.close();
  });
});

// First behavior tests of their own for the rest: small wrappers and display parts, filters and the questionnaire.
describe("remaining component behaviors", () => {
  const ENTRY = `
import * as React from "react"
import { createRoot } from "react-dom/client"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { AvatarGroup } from "@/components/ui/avatar-group"
import { Badge } from "@/components/ui/badge"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { Card, CardTitle, CardLink } from "@/components/ui/card"
import { ChoiceRadioGroup } from "@/components/ui/choice-list"
import { ChoiceCardItem } from "@/components/ui/choice-card"
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible"
import { CollectionGrid, CollectionGridItem } from "@/components/ui/collection-grid"
import { PageFrame } from "@/components/ui/page-frame"
import { Filters, FilterChips } from "@/components/ui/filters"
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card"
import { InputGroup, InputGroupInput, InputGroupPasswordToggle } from "@/components/ui/input-group"
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@/components/ui/navigation-menu"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from "@/components/ui/pagination"
import { Panel, PanelTitle } from "@/components/ui/panel"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ChoiceGroup } from "@/components/ui/questionnaire/choice-group"
import { LikertScale } from "@/components/ui/questionnaire/likert-scale"
import { PollResults } from "@/components/ui/questionnaire/poll-results"
import { TapToRank } from "@/components/ui/questionnaire/tap-to-rank"
import { Question } from "@/components/ui/questionnaire/question"

window.calls = []
const call = (x) => window.calls.push(x)
const stay = (x) => (e) => { e.preventDefault(); call(x) }
const OPTIONS = [{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }, { id: "c", label: "Gamma" }, { id: "none", label: "None of these", exclusive: true }]
function Filtering() {
  const [applied, setApplied] = React.useState(["Admin", "Active"])
  const list = applied.map((label) => ({ id: label, label, onRemove: () => setApplied((now) => now.filter((x) => x !== label)) }))
  return (
    <>
      <Filters applied={list} onClear={() => setApplied([])} results={3}><p>Filter fields</p></Filters>
      <FilterChips applied={list} onClear={() => setApplied([])} />
    </>
  )
}
function Multi() {
  const [value, setValue] = React.useState([])
  window.value = value
  return <ChoiceGroup name="m" legend="Pick" multiple max={2} options={OPTIONS} value={value} onChange={setValue} />
}
function Ranking() {
  const [value, setValue] = React.useState([])
  window.value = value
  return <TapToRank legend="Rank" options={OPTIONS.slice(0, 3)} mode="rank_all" value={value} onChange={setValue} />
}
function Scale() {
  const [value, setValue] = React.useState(null)
  window.value = value
  return <LikertScale name="l" legend="Agree?" labels={["v1", "v2", "v3", "v4", "v5"]} value={value} onChange={setValue} />
}
function Asked() {
  const [value, setValue] = React.useState(null)
  window.value = value
  return <Question question={{ id: "q", type: "open_text", title: "Your role", required: true, requirement_label: "Required", text: { maxlength: 5 } }} value={value} onChange={setValue} />
}
const cases = {
  accordion: (
    <Accordion>
      <AccordionItem value="a"><AccordionTrigger level={2}>Billing</AccordionTrigger><AccordionContent>Card on file</AccordionContent></AccordionItem>
      <AccordionItem value="b"><AccordionTrigger level={2}>Team</AccordionTrigger><AccordionContent>Five members</AccordionContent></AccordionItem>
    </Accordion>
  ),
  collapsible: <Collapsible><CollapsibleTrigger>Advanced</CollapsibleTrigger><CollapsibleContent>Extra settings</CollapsibleContent></Collapsible>,
  display: (
    <>
      <Avatar status="busy"><AvatarFallback>OM</AvatarFallback></Avatar>
      <AvatarGroup label="Members" maxVisible={2} total={5} members={[{ id: "1", name: "Ada" }, { id: "2", name: "Lin" }, { id: "3", name: "Sam" }]} />
      <Badge asChild aria-disabled="true"><a href="#gone" onClick={() => call("badge")}>Off</a></Badge>
      <Card disabled><CardTitle>Plan</CardTitle><CardLink href="#plan" onClick={() => call("card")}>Open plan</CardLink></Card>
      <Card><CardLink href="#live" onClick={stay("live")}>Open live</CardLink></Card>
      <Progress aria-label="Upload" value={150} /><Progress aria-label="Waiting" value={null} />
      <Separator data-testid="decor" /><Separator decorative={false} />
      <ButtonGroup aria-label="Zoom"><button>In</button><ButtonGroupSeparator /><button>Out</button></ButtonGroup>
      <Panel aria-label="Side"><PanelTitle>Record</PanelTitle></Panel>
      <CollectionGrid cap={{ narrow: 1, md: 3 }}><CollectionGridItem>One</CollectionGridItem></CollectionGrid>
      <PageFrame data-testid="frame">Body</PageFrame>
      <Textarea aria-label="Notes" />
    </>
  ),
  nav: (
    <>
      <Pagination><PaginationContent>
        <PaginationItem><PaginationPrevious href="#p0" disabled onClick={() => call("prev")} /></PaginationItem>
        <PaginationItem><PaginationLink href="#p1" isActive>1</PaginationLink></PaginationItem>
        <PaginationItem><PaginationNext href="#p2" onClick={stay("next")} /></PaginationItem>
      </PaginationContent></Pagination>
      <NavigationMenu><NavigationMenuList><NavigationMenuItem>
        <NavigationMenuTrigger>Product</NavigationMenuTrigger>
        <NavigationMenuContent><NavigationMenuLink href="#tokens">Tokens</NavigationMenuLink></NavigationMenuContent>
      </NavigationMenuItem></NavigationMenuList></NavigationMenu>
      <ToggleGroup type="multiple" aria-label="Style" onValueChange={(v) => call(v.join())}>
        <ToggleGroupItem value="b">Bold</ToggleGroupItem><ToggleGroupItem value="i">Italic</ToggleGroupItem>
      </ToggleGroup>
      <HoverCard openDelay={0} closeDelay={0}><HoverCardTrigger href="#ada">@ada</HoverCardTrigger><HoverCardContent>Ada Lovelace</HoverCardContent></HoverCard>
    </>
  ),
  inputs: (
    <>
      <Password />
      <ChoiceRadioGroup aria-label="Tier" defaultValue="x" onValueChange={call}>
        <ChoiceCardItem value="x" label="Starter" description="For one" /><ChoiceCardItem value="y" label="Team" />
      </ChoiceRadioGroup>
    </>
  ),
  filters: <Filtering />,
  multi: <Multi />,
  scale: <Scale />,
  rank: <Ranking />,
  poll: <PollResults options={OPTIONS.slice(0, 2)} votes={{ a: 30, b: 10 }} selected={["b"]} correct={["a"]} />,
  asked: <Asked />,
}
function Password() {
  const [visible, setVisible] = React.useState(false)
  return <InputGroup><InputGroupInput aria-label="Password" type={visible ? "text" : "password"} /><InputGroupPasswordToggle visible={visible} onVisibleChange={setVisible} /></InputGroup>
}
createRoot(document.getElementById("root")).render(cases[location.hash.slice(1)])
`;

  let dir, browser;
  before(async () => {
    if (skip) return;
    const { build } = require("esbuild");
    const { aliasMap } = await import(new URL("../harness/build.mjs", import.meta.url));
    const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));
    dir = mkdtempSync(join(tmpdir(), "vois-rest-"));
    writeFileSync(join(dir, "entry.jsx"), ENTRY);
    await build({
      entryPoints: [join(dir, "entry.jsx")], outfile: join(dir, "app.js"), bundle: true, format: "iife", platform: "browser", target: "es2022",
      jsx: "automatic", nodePaths: [join(registryDir, "node_modules")], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
      plugins: [{ name: "alias", setup(b) { b.onResolve({ filter: /^@\// }, (a) => { const p = aliases.get(a.path); return p ? { path: p } : { errors: [{ text: `${a.path} is not a registry install target` }] }; }); } }],
    });
    browser = await playwright.chromium.launch();
  });
  after(async () => {
    await browser?.close();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  async function open(name, width = 1280) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.route("http://vois.test/", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><div id="root"></div>` }));
    await page.goto(`http://vois.test/#${name}`);
    await page.addScriptTag({ path: join(dir, "app.js") });
    return page;
  }
  const button = (page, name) => page.getByRole("button", { name, exact: true });
  const calls = (page) => page.evaluate(() => window.calls);
  const value = (page) => page.evaluate(() => window.value);

  test("Accordion: headings at the asked level, one section open at a time, from the keyboard", { skip }, async () => {
    const page = await open("accordion");
    assert.equal(await page.getByRole("heading", { level: 2 }).count(), 2);
    await button(page, "Billing").press("Enter");
    await page.getByText("Card on file").waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");
    await page.getByText("Five members").waitFor();
    assert.equal(await button(page, "Billing").getAttribute("aria-expanded"), "false");
    await button(page, "Team").click();
    assert.equal(await button(page, "Team").getAttribute("aria-expanded"), "false");
    await page.close();
  });

  test("Collapsible: says whether it is open", { skip }, async () => {
    const page = await open("collapsible");
    const trigger = button(page, "Advanced");
    assert.equal(await trigger.getAttribute("aria-expanded"), "false");
    await trigger.press("Enter");
    await page.getByText("Extra settings").waitFor();
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    await page.close();
  });

  test("Display parts: names, roles and disabled links", { skip }, async () => {
    const page = await open("display");
    await page.getByText("Busy").waitFor({ state: "attached" });
    assert.equal(await page.getByRole("list", { name: "Members" }).getByRole("listitem").count(), 3, "two faces and the rest");
    await page.getByText("3 more people").waitFor({ state: "attached" });
    for (const text of ["Off", "Open plan"]) {
      const link = page.getByText(text, { exact: true });
      assert.equal(await link.getAttribute("href"), null, text);
      await link.click({ force: true });
    }
    await page.getByRole("link", { name: "Open live" }).click();
    assert.deepEqual(await calls(page), ["live"]);
    assert.equal(await page.getByRole("progressbar", { name: "Upload" }).getAttribute("aria-valuenow"), "100", "clamped to max");
    assert.equal(await page.getByRole("progressbar", { name: "Waiting" }).getAttribute("aria-valuenow"), null);
    assert.equal(await page.getByTestId("decor").getAttribute("role"), "none");
    assert.equal(await page.getByRole("separator").count(), 2);
    assert.equal(await page.getByRole("group", { name: "Zoom" }).getByRole("button").count(), 2);
    await page.getByRole("complementary", { name: "Side" }).getByRole("heading", { name: "Record" }).waitFor({ state: "attached" });
    assert.deepEqual(await page.locator("[data-slot=collection-grid]").evaluate((el) => ["narrow", "sm", "md", "lg"].map((k) => el.style.getPropertyValue(`--cap-${k}`))), ["1", "1", "3", "3"]);
    assert.equal(await page.getByTestId("frame").getAttribute("data-frame"), "content");
    const notes = page.getByRole("textbox", { name: "Notes" });
    await notes.fill("line one\nline two");
    assert.equal(await notes.inputValue(), "line one\nline two");
    await page.close();
  });

  test("Pagination, navigation menu, toggle group and hover card", { skip }, async () => {
    const page = await open("nav");
    assert.equal(await page.getByRole("navigation", { name: "pagination" }).locator("[aria-current=page]").textContent(), "1");
    const prev = page.getByLabel("Go to previous page");
    assert.equal(await prev.getAttribute("aria-disabled"), "true");
    await prev.click({ force: true });
    await page.getByRole("link", { name: "Go to next page" }).click();
    assert.deepEqual(await calls(page), ["next"]);
    await button(page, "Product").press("Enter");
    await page.getByRole("link", { name: "Tokens" }).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Tokens" }).waitFor({ state: "detached" });
    await button(page, "Bold").click();
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(() => document.activeElement?.textContent === "Italic");
    await page.keyboard.press("Space");
    assert.deepEqual((await calls(page)).slice(1), ["b", "b,i"]);
    await page.getByRole("link", { name: "@ada" }).focus();
    await page.getByText("Ada Lovelace").waitFor();
    await page.close();
  });

  test("InputGroup password toggle and ChoiceCard", { skip }, async () => {
    const page = await open("inputs");
    const input = page.getByLabel("Password", { exact: true });
    await button(page, "Show password").click();
    assert.equal(await input.getAttribute("type"), "text");
    await button(page, "Hide password").click();
    assert.equal(await input.getAttribute("type"), "password");
    assert.equal(await page.getByRole("radio", { name: "Starter" }).isChecked(), true);
    await page.getByText("Team").click();
    assert.equal(await page.getByRole("radio", { name: "Team" }).isChecked(), true);
    assert.deepEqual(await calls(page), ["y"]);
    await page.close();
  });

  test("Filters: the count is in the name, chips remove and keep focus, and Clear empties", { skip }, async () => {
    const page = await open("filters");
    // Both triggers render; the page's CSS shows one of them by width. There is no CSS here.
    await button(page, "Filters, 2 applied").first().click();
    await page.getByRole("dialog", { name: "Filters" }).waitFor();
    await button(page, "Show 3 results").click();
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await button(page, "Remove filter Admin").click();
    await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Remove filter Active");
    await button(page, "Clear filters").click();
    assert.equal(await page.locator("[data-filter-chip]").count(), 0);
    await button(page, "Filters").first().waitFor();
    await page.close();
  });

  test("Questionnaire choices: a limit blocks more, and an exclusive choice clears the rest", { skip }, async () => {
    const page = await open("multi");
    for (const name of ["Alpha", "Beta"]) await page.getByText(name, { exact: true }).click();
    await page.getByText("Maximum reached").waitFor();
    await page.getByText("Gamma", { exact: true }).click({ force: true }); // blocked: marked disabled but focusable
    assert.deepEqual(await value(page), ["a", "b"]);
    await page.getByText("None of these").click();
    assert.deepEqual(await value(page), ["none"]);
    await page.getByText("Alpha", { exact: true }).click();
    assert.deepEqual(await value(page), ["a"]);
    await page.close();
  });

  test("Questionnaire scale and text question", { skip }, async () => {
    const page = await open("scale");
    await page.getByText("v4", { exact: true }).click();
    assert.equal(await value(page), 4);
    await page.close();
    const asked = await open("asked");
    const role = asked.getByRole("textbox", { name: /Your role/ });
    await role.pressSequentially("designer");
    assert.equal(await value(asked), "desig", "stops at the limit");
    assert.equal(await role.getAttribute("aria-required"), "true");
    await asked.close();
  });

  test("Questionnaire ranking: Move buttons reorder, and Space with arrows does too", { skip }, async () => {
    const page = await open("rank");
    await button(page, "Move Beta up").click();
    assert.deepEqual(await value(page), ["b", "a", "c"]);
    const handle = page.getByRole("button", { name: /Reorder Beta/ });
    await handle.focus();
    // dnd-kit starts listening for the arrows a tick after the pick-up.
    for (const key of ["Space", "ArrowDown", "Space"]) { await page.keyboard.press(key); await page.waitForTimeout(150); }
    assert.deepEqual(await value(page), ["a", "b", "c"]);
    await page.close();
  });

  test("Questionnaire results: percentages, the right answer and yours in words", { skip }, async () => {
    const page = await open("poll");
    const rows = page.locator("[data-slot=poll-row]");
    assert.match(await rows.nth(0).textContent(), /Alpha.*75%.*Correct answer/);
    assert.match(await rows.nth(1).textContent(), /Beta.*25%.*Your answer/);
    await page.getByRole("status").filter({ hasText: "Alpha" }).waitFor({ state: "attached" });
    await page.close();
  });
});
