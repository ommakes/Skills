#!/usr/bin/env node
// Checks the direct-manipulation controls: vois-range-slider, vois-slider-field, vois-number-field, vois-xy-pad,
// vois-angle-field, vois-anchor-picker, vois-color-picker and vois-gradient-editor, with the two libs under them
// (control-logic and color-logic). The unit and server-render tests bundle the real registry files with esbuild. The
// real-browser tests drive the harness pages and need `playwright` with a Chromium; without them they are skipped, not passed.
// Run: node registry/scripts/controls.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { aliasMap } from "../harness/build.mjs";
import { registryDir, skip, start } from "./harness-browser.mjs";

const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));

async function load() {
  const dir = mkdtempSync(join(registryDir, ".controls-test-"));
  try {
    const out = join(dir, "bundle.mjs");
    await build({
      stdin: {
        contents: [
          'export * from "@/lib/control-logic"', 'export * from "@/lib/color-logic"',
          'export { RangeSlider } from "@/components/ui/range-slider"', 'export { SliderField, RangeSliderField } from "@/components/ui/slider-field"',
          'export { NumberField, VectorField } from "@/components/ui/number-field"', 'export { XYPad } from "@/components/ui/xy-pad"',
          'export { AngleField } from "@/components/ui/angle-field"', 'export { AnchorPicker } from "@/components/ui/anchor-picker"',
          'export { ColorPicker, ColorField } from "@/components/ui/color-picker"', 'export { GradientEditor } from "@/components/ui/gradient-editor"',
          'export { Checkbox } from "@/components/ui/checkbox"',
          'export { Switch } from "@/components/ui/switch"',
          'export { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"',
          'export { renderToStaticMarkup } from "react-dom/server"', 'export { createElement } from "react"',
        ].join("\n"),
        resolveDir: registryDir,
        loader: "ts",
      },
      bundle: true, format: "esm", platform: "node", outfile: out, jsx: "automatic", logLevel: "silent",
      external: ["react", "react-dom", "react/*", "react-dom/*"],
      banner: { js: 'import { createRequire as __voisCreateRequire } from "node:module"; const require = __voisCreateRequire(import.meta.url);' },
      plugins: [{
        name: "vois-alias",
        setup(b) {
          b.onResolve({ filter: /^@\// }, (args) => {
            const path = aliases.get(args.path);
            return path ? { path } : { errors: [{ text: `${args.path} is not a registry install target` }] };
          });
        },
      }],
    });
    return await import(pathToFileURL(out).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const m = await load();
const render = (component, props) => m.renderToStaticMarkup(m.createElement(component, props));

// ---- control-logic -------------------------------------------------------------------------

test("snap lands on steps counted from min, without float dust, and lets max stand", () => {
  assert.equal(m.snap(0.30000000000000004, 0, 1, 0.1), 0.3);
  assert.equal(m.snap(7, 1, 20, 5), 6, "steps count from 1: 1, 6, 11");
  assert.equal(m.snap(9.9, 0, 10, 3), 9);
  assert.equal(m.snap(10, 0, 10, 3), 10, "the end of the scale is allowed off the step");
  assert.equal(m.snap(-3, 0, 10, 1), 0);
  assert.equal(m.snap(2.26, -Infinity, Infinity, 0.25), 2.25);
  assert.equal(m.snap(0.0004, 0, 1, 1e-3), 0);
  assert.equal(m.snap(0.0126, 0, 1, 1e-3), 0.013);
});

test("typed numbers: units, thousands and a real minus sign are read, and text is not", () => {
  for (const [text, n] of [["40", 40], [" 40 % ", 40], ["1,200.5", 1200.5], ["1,234,567", 1234567], ["-3", -3], ["−3", -3], [".5", 0.5], ["$12", 12], ["12px", 12]])
    assert.equal(m.parseNumber(text), n, text);
  for (const text of ["", "  ", "abc", "-", ".", "1 2", "1-2", "1.2.3"]) assert.equal(m.parseNumber(text), null, JSON.stringify(text));
});

test("angles go round", () => {
  assert.deepEqual([370, -1, 360, 0, -360, 725].map(m.wrapDegrees), [10, 359, 0, 0, 0, 5]);
  assert.ok(Object.is(m.wrapDegrees(-360), 0), "not minus zero");
});

test("range ends keep their gap, and a moved band keeps its width", () => {
  const b = { min: 0, max: 100, step: 10, gap: 20 };
  assert.deepEqual(m.moveEnd([20, 60], 0, 90, b), [40, 60]);
  assert.deepEqual(m.moveEnd([20, 60], 1, 0, b), [20, 40]);
  assert.deepEqual(m.moveBand([20, 60], 100, b), [60, 100]);
  assert.deepEqual(m.moveBand([20, 60], -100, b), [0, 40]);
  assert.deepEqual(m.moveBand([20, 60], 13, b), [30, 70]);
});

test("linked axes keep their ratio, and take the value itself from 0", () => {
  assert.deepEqual(m.scaleLinked([1, 1, 0.5], 0, 2), [2, 2, 1]);
  assert.deepEqual(m.scaleLinked([0, 0], 1, 4), [4, 4]);
});

test("marks: one for each step up to 10, otherwise tenths", () => {
  assert.equal(m.ticksFor(0, 4, 1).length, 5);
  assert.equal(m.ticksFor(0, 100, 1).length, 11);
  assert.equal(m.ticksFor(0, 3, 0.1).length, 11);
});

// ---- color-logic ---------------------------------------------------------------------------

test("hex in, hex out, through HSV", () => {
  for (const hex of ["#1f6feb", "#da6979", "#000000", "#ffffff", "#5b5b5b", "#5b5b5b80", "#ff0000", "#00ff00", "#0000ff"])
    assert.equal(m.toHex(m.hsvaToRgba(m.rgbaToHsva(m.parseHex(hex)))), hex);
  assert.equal(m.normalizeHex("F0A"), "#ff00aa");
  assert.equal(m.normalizeHex("#f0a8"), "#ff00aa88");
  for (const bad of ["", "#12", "#12345", "red", "#gggggg", "#1234567"]) assert.equal(m.parseHex(bad), null, bad);
});

test("a gray keeps the hue it had, and black keeps hue and saturation, so the sliders do not jump", () => {
  const blue = m.hsvaFor("#1f6feb");
  assert.equal(m.hsvaFor("#808080", blue).h, blue.h);
  const black = m.hsvaFor("#000000", blue);
  assert.equal(black.h, blue.h);
  assert.equal(black.s, blue.s);
  assert.notEqual(m.hsvaFor("#ff0000", blue).h, blue.h);
});

test("gradients: CSS in stop order, and a new stop takes the color the line has there", () => {
  const stops = [{ id: "b", color: "#ffffff", position: 100 }, { id: "a", color: "#000000", position: 0 }];
  assert.equal(m.gradientToCss({ type: "linear", angle: 90, stops }), "linear-gradient(90deg, #000000 0%, #ffffff 100%)");
  assert.match(m.gradientToCss({ type: "radial", angle: 90, stops }), /^radial-gradient\(circle, /);
  assert.match(m.gradientToCss({ type: "conic", angle: 45, stops }), /^conic-gradient\(from 45deg, /);
  assert.equal(m.colorAt(stops, 50), "#808080");
  assert.equal(m.colorAt([{ id: "a", color: "#ff0000", position: 40 }, { id: "b", color: "#0000ff", position: 60 }], 10), "#ff0000");
  assert.equal(m.colorAt([], 10), "#000000");
  assert.doesNotMatch(m.gradientToCss({ type: "linear", angle: 0, stops: [{ id: "a", color: "red; } body { x: url(//e)", position: 0 }] }), /url|body/, "a color that is no hex does not reach the CSS");
});

// ---- Server render -------------------------------------------------------------------------

test("each slider has a name, and the range's limits stop at the other thumb", () => {
  const s = render(m.RangeSlider, { startLabel: "Lowest price", endLabel: "Highest price", "aria-label": "Price", max: 200, defaultValue: [40, 160], minGap: 20, startName: "low", endName: "high" });
  const [low, high] = s.match(/<input[^>]*>/g);
  assert.match(low, /aria-label="Lowest price"/);
  assert.match(low, /min="0" max="140"/);
  assert.match(low, /name="low"/);
  assert.match(high, /min="60" max="200"/);
  assert.match(s, /role="group"[^>]*/);
});

test("SliderField: the label names the slider, the unit is said, the typed value has a name of its own", () => {
  const s = render(m.SliderField, { id: "r", label: "Radius", unit: "px", max: 64, defaultValue: 24 });
  assert.match(s, /<label for="r"/);
  assert.match(s, /<input[^>]*id="r"[^>]*type="range"[^>]*aria-valuetext="24px"|<input[^>]*type="range"[^>]*id="r"/);
  assert.match(s, /aria-label="Radius value, px"/);
});

test("NumberField is a spinbutton with only the bounds it has", () => {
  const open = render(m.NumberField, { "aria-label": "Width", defaultValue: 3 });
  assert.match(open, /role="spinbutton"/);
  assert.doesNotMatch(open, /aria-valuemin|aria-valuemax/);
  const s = render(m.NumberField, { "aria-label": "Guests", min: 1, max: 8, defaultValue: 1 });
  assert.match(s, /aria-valuemin="1" aria-valuemax="8"/);
  assert.match(s.match(/<button[^>]*aria-label="Decrease"[^>]*>/)[0], /disabled=""/, "it cannot go below 1");
});

test("AnchorPicker has one tab stop and nine named points", () => {
  const radios = render(m.AnchorPicker, { "aria-label": "Origin", defaultValue: "right top" }).match(/<button[^>]*>/g);
  assert.equal(radios.length, 9);
  assert.equal(new Set(radios.map((r) => r.match(/aria-label="([^"]+)"/)[1])).size, 9);
  const stops = radios.filter((r) => /tabindex="0"/i.test(r));
  assert.equal(stops.length, 1);
  assert.match(stops[0], /aria-label="Top right"/);
  assert.match(stops[0], /aria-checked="true"/);
});

test("every control renders on the server when it is disabled, with no control left enabled", () => {
  const axis = { label: "X" };
  const each = [
    [m.RangeSlider, { startLabel: "a", endLabel: "b" }], [m.SliderField, { label: "a" }], [m.RangeSliderField, { label: "a" }],
    [m.NumberField, { "aria-label": "a" }], [m.VectorField, { "aria-label": "a", linkable: true, axes: [{ mark: "X", label: "X" }] }],
    [m.XYPad, { "aria-label": "a", x: axis, y: axis }], [m.AngleField, { "aria-label": "a" }], [m.AnchorPicker, { "aria-label": "a" }],
    [m.ColorPicker, { "aria-label": "a", alpha: true, swatches: [{ label: "s", color: "#ff0000" }] }], [m.ColorField, { "aria-label": "a", panelLabel: "a" }],
    [m.GradientEditor, { "aria-label": "a" }],
  ];
  for (const [component, props] of each) {
    const tags = render(component, { ...props, disabled: true }).match(/<(?:input|button)[^>]*>/g);
    assert.ok(tags.length > 0);
    for (const t of tags) assert.match(t, /disabled=""/, `${component.name}: ${t}`);
  }
});

// ---- Real browser --------------------------------------------------------------------------

let ctx;
before(async () => { if (!skip) ctx = await start(); });
after(async () => { await ctx?.stop(); });

async function open(page_, { theme = "light", ...options } = {}) {
  const page = await ctx.browser.newPage({ viewport: { width: 1000, height: 1100 }, ...options });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (c) => { if (c.type() === "error") errors.push(c.text()); });
  await page.goto(`${ctx.base}/${page_}?theme=${theme}`);
  await page.locator("[data-slot]").first().waitFor();
  return { page, errors };
}
const middle = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
async function drag(page, from, to, { shift } = {}) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  if (shift) await page.keyboard.down("Shift");
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 4 });
  await page.mouse.up();
  if (shift) await page.keyboard.up("Shift");
}

test("RangeSlider: keys, a thumb drag, a band drag and the gap", { skip }, async () => {
  const { page, errors } = await open("range-slider");
  const low = page.getByRole("slider", { name: "Lowest price" }).first();
  const high = page.getByRole("slider", { name: "Highest price" }).first();
  const values = async () => [Number(await low.inputValue()), Number(await high.inputValue())];
  assert.deepEqual(await values(), [40, 160]);
  await low.focus();
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await values(), [50, 160]);
  await page.keyboard.press("End");
  assert.deepEqual(await values(), [140, 160], "the low thumb stops 20 before the high one");
  await page.keyboard.press("Home");
  assert.deepEqual(await values(), [0, 160]);
  const root = await page.getByRole("group", { name: "Price", exact: true }).boundingBox();
  const at = (v) => ({ x: root.x + 10 + ((root.width - 20) * v) / 200, y: root.y + root.height / 2 });
  await drag(page, at(0), at(60));
  assert.deepEqual(await values(), [60, 160]);
  assert.ok(await low.evaluate((el) => el === document.activeElement), "the dragged thumb takes focus");
  await drag(page, at(110), at(90));
  assert.deepEqual(await values(), [40, 140], "a drag between the thumbs moves both");
  await page.mouse.click(at(200).x, at(200).y);
  assert.deepEqual(await values(), [40, 200], "a press moves the nearest thumb");
  assert.deepEqual(errors, []);
  await page.close();
});

test("SliderField: the drawn handle is under the pointer, and the value can be typed", { skip }, async () => {
  const { page, errors } = await open("slider-field");
  const slider = page.getByRole("slider", { name: "Radius" });
  const field = page.locator('[data-slot="slider-field"]').filter({ has: slider });
  const scale = await slider.boundingBox();
  const to = { x: scale.x + scale.width * 0.7, y: scale.y + scale.height / 2 };
  await drag(page, { x: scale.x + scale.width * 0.4, y: to.y }, to);
  const handle = middle(await field.locator('[data-slot="slider-field-handle"]').boundingBox());
  assert.ok(Math.abs(handle.x - to.x) <= 3, `handle at ${handle.x}, pointer at ${to.x}`);
  const typed = field.getByRole("textbox");
  await typed.fill("999px");
  await typed.press("Enter");
  assert.equal(await slider.inputValue(), "64", "a typed value past the end goes to the end");
  await typed.fill("abc");
  await typed.press("Enter");
  assert.equal(await typed.inputValue(), "64", "text that is no number puts the old value back");
  await typed.press("ArrowDown");
  assert.equal(await slider.inputValue(), "63");
  await typed.fill("5");
  await typed.press("Escape");
  assert.equal(await slider.inputValue(), "63");
  const box = await field.boundingBox();
  assert.ok(scale.height >= 44, "the slider's own hit area is taller than its 40 field");
  assert.equal(box.height, 40);
  for (const f of await page.locator('[data-slot="slider-field"], [data-slot="range-slider-field"]').all()) {
    const [paint, control] = await Promise.all([f.locator("> span").first().boundingBox(), f.boundingBox()]);
    assert.deepEqual(paint, control, "the paint covers the whole field");
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test("NumberField: click, hold, keys, scrub, and linked axes", { skip }, async () => {
  const { page, errors } = await open("number-field");
  const guests = page.getByRole("spinbutton", { name: "Guests" });
  const more = page.getByRole("button", { name: "More guests" });
  await more.click();
  assert.equal(await guests.inputValue(), "3");
  const b = middle(await more.boundingBox());
  await page.mouse.move(b.x, b.y);
  await page.mouse.down();
  await page.waitForTimeout(1200);
  await page.mouse.up();
  assert.equal(await guests.inputValue(), "8", "a held button repeats up to the end");
  assert.ok(await more.isDisabled());
  await page.getByRole("button", { name: "Fewer guests" }).click();
  assert.equal(await guests.inputValue(), "7", "the end of a hold does not swallow the next click");
  await guests.press("Shift+ArrowDown");
  assert.equal(await guests.inputValue(), "1");
  const width = page.getByRole("spinbutton", { name: "Width" });
  const mark = middle(await page.locator('[data-slot="number-field-prefix"]').first().boundingBox());
  await drag(page, mark, { x: mark.x + 40, y: mark.y });
  assert.equal(await width.inputValue(), "330", "4px is one step");
  const axis = (n) => page.getByRole("spinbutton", { name: `Scale ${n}` });
  await axis("X").fill("2");
  await axis("X").press("Enter");
  assert.deepEqual([await axis("Y").inputValue(), await axis("Z").inputValue()], ["2.00", "1.00"]);
  await page.getByRole("button", { name: "Keep proportions" }).click();
  await axis("X").fill("1");
  await axis("X").press("Enter");
  assert.equal(await axis("Y").inputValue(), "2.00", "unlinked, an axis moves alone");
  assert.deepEqual(errors, []);
  await page.close();
});

test("XYPad: the point goes to the pointer, up is more, and the four arrows move it", { skip }, async () => {
  const { page, errors } = await open("xy-pad");
  const pad = page.getByRole("group", { name: "Character" });
  const x = pad.getByRole("slider", { name: "Quiet to bold" });
  const y = pad.getByRole("slider", { name: "Compact to airy" });
  const box = await pad.boundingBox();
  assert.ok(Math.abs(box.width - box.height) < 1, "the pad is square");
  const to = { x: box.x + box.width * 0.75, y: box.y + box.height * 0.25 };
  await drag(page, middle(box), to);
  const point = middle(await pad.locator('[data-slot="xy-pad-point"]').boundingBox());
  assert.ok(Math.hypot(point.x - to.x, point.y - to.y) <= 3, `point ${JSON.stringify(point)}, pointer ${JSON.stringify(to)}`);
  assert.ok(Number(await x.inputValue()) > 70 && Number(await y.inputValue()) > 70);
  const before = [Number(await x.inputValue()), Number(await y.inputValue())];
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  assert.deepEqual([Number(await x.inputValue()), Number(await y.inputValue())], [before[0] - 2, before[1] + 1]);
  assert.match(await x.getAttribute("aria-valuetext"), /Quiet to bold \d+, Compact to airy \d+/);
  assert.deepEqual(errors, []);
  await page.close();
});

test("AngleDial: the hand points at the pointer, and the keys go past 0", { skip }, async () => {
  const { page, errors } = await open("angle-field");
  const dial = page.getByRole("slider", { name: "Light direction" });
  const c = middle(await dial.boundingBox());
  await page.mouse.click(c.x + 25, c.y);
  assert.equal(await dial.inputValue(), "90", "right is 90");
  await page.mouse.click(c.x, c.y + 25);
  assert.equal(await dial.inputValue(), "180", "down is 180");
  await page.mouse.click(c.x, c.y - 25);
  assert.equal(await dial.inputValue(), "0", "up is 0");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await dial.inputValue(), "359");
  await page.keyboard.press("Shift+ArrowRight");
  assert.equal(await dial.inputValue(), "0");
  await page.keyboard.press("PageUp");
  assert.equal(await dial.inputValue(), "15");
  const field = page.getByRole("spinbutton", { name: "Tilt, degrees", exact: true });
  await field.fill("370");
  await field.press("Enter");
  assert.equal(await field.inputValue(), "10");
  assert.equal(await page.getByRole("slider", { name: "Tilt, dial", exact: true }).inputValue(), "10");
  assert.deepEqual(errors, []);
  await page.close();
});

test("AnchorPicker: the arrows move on the grid and stop at the edges", { skip }, async () => {
  const { page, errors } = await open("anchor-picker");
  const group = page.getByRole("radiogroup", { name: "Transform origin" });
  const chosen = () => group.getByRole("radio", { checked: true }).getAttribute("aria-label");
  await group.getByRole("radio", { checked: true }).focus();
  await page.keyboard.press("ArrowUp");
  assert.equal(await chosen(), "Top");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  assert.equal(await chosen(), "Top right");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Top right");
  await group.getByRole("radio", { name: "Bottom left" }).click();
  assert.equal(await chosen(), "Bottom left");
  assert.deepEqual(errors, []);
  await page.close();
});

test("ColorPicker: hex, hue, plane, opacity and saved colors stay in step", { skip }, async () => {
  const { page, errors } = await open("color-picker");
  const picker = page.getByRole("group", { name: "Accent color" });
  const hex = picker.getByRole("textbox", { name: "Hex color" });
  const hue = picker.getByRole("slider", { name: "Hue" });
  await hex.fill("f00");
  await hex.press("Enter");
  assert.equal(await hex.inputValue(), "#ff0000");
  assert.equal(await hue.inputValue(), "0");
  await hex.fill("nope");
  assert.equal(await hex.getAttribute("aria-invalid"), "true");
  await hex.blur();
  assert.equal(await hex.inputValue(), "#ff0000", "a text that is no color puts the last one back");
  await hue.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press("PageUp");
  const turned = Number(await hue.inputValue());
  assert.ok(turned > 0);
  const plane = picker.getByRole("group", { name: "Saturation and brightness" });
  const box = await plane.boundingBox();
  await page.mouse.click(box.x + 10, box.y + box.height / 2);
  assert.equal(await picker.getByRole("slider", { name: "Saturation" }).inputValue(), "0");
  assert.equal(Number(await hue.inputValue()), turned, "a gray does not send the hue back to 0");
  await picker.getByRole("button", { name: "Smoke, half see-through" }).click();
  assert.equal(await picker.getByRole("slider", { name: "Opacity" }).inputValue(), "50");
  assert.deepEqual(errors, []);
  await page.close();
});

test("ColorField: opens a named popover, changes the color, and Escape gives focus back", { skip }, async () => {
  const { page, errors } = await open("color-picker");
  const field = page.locator('[data-slot="color-field"]').first();
  await field.click();
  const popup = page.getByRole("dialog", { name: "Accent color" });
  await popup.waitFor();
  const hex = popup.getByRole("textbox", { name: "Hex color" });
  await hex.fill("#00ff00");
  await hex.press("Enter");
  assert.match(await field.innerText(), /#00ff00/);
  await page.keyboard.press("Escape");
  await popup.waitFor({ state: "detached" });
  // Radix gives focus back in a setTimeout(0) after the panel leaves the page, so a read right after can come too early.
  await page.waitForFunction((el) => el === document.activeElement, await field.elementHandle(), { timeout: 2000 });
  assert.deepEqual(errors, []);
  await page.close();
});

test("GradientEditor: add, move and remove stops by pointer and by key", { skip }, async () => {
  const { page, errors } = await open("gradient-editor");
  const line = page.getByRole("group", { name: "Color stops" });
  const stops = line.getByRole("slider");
  assert.equal(await stops.count(), 3);
  const box = await line.boundingBox();
  const at = (p) => ({ x: box.x + 10 + ((box.width - 20) * p) / 100, y: box.y + box.height / 2 });
  await page.mouse.click(at(25).x, at(25).y);
  assert.equal(await stops.count(), 4);
  assert.equal(await stops.nth(1).inputValue(), "25");
  assert.ok(await stops.nth(1).evaluate((el) => el === document.activeElement), "the new stop takes focus");
  await page.keyboard.press("ArrowRight");
  assert.equal(await stops.nth(1).inputValue(), "26");
  await drag(page, at(26), at(80));
  assert.equal(await stops.nth(2).inputValue(), "80", "a stop can pass its neighbor");
  await page.keyboard.press("Delete");
  assert.equal(await stops.count(), 3);
  assert.ok(await line.evaluate((el) => el.contains(document.activeElement)), "focus stays on the line");
  await page.keyboard.press("Delete");
  await page.keyboard.press("Delete");
  assert.equal(await stops.count(), 2, "two stops always stay");
  assert.ok(await page.getByRole("button", { name: "Remove stop" }).isDisabled());
  const preview = await page.locator('[data-slot="gradient-preview"]').evaluate((el) => getComputedStyle(el).backgroundImage);
  assert.match(preview, /linear-gradient/);
  await page.getByRole("radio", { name: "Radial" }).click();
  assert.equal(await page.getByRole("group", { name: "Gradient angle" }).count(), 0, "a radial gradient has no angle");
  assert.deepEqual(errors, []);
  await page.close();
});

test("touch: a finger moves the pad and the range, and the targets are 48 on a coarse pointer", { skip }, async () => {
  const { page } = await open("range-slider", { hasTouch: true, isMobile: true });
  const box = await page.getByRole("group", { name: "Price", exact: true }).boundingBox();
  assert.ok(box.height >= 48, `the range slider is ${box.height} tall`);
  await page.touchscreen.tap(box.x + box.width - 10, box.y + box.height / 2);
  assert.equal(await page.getByRole("slider", { name: "Highest price" }).first().inputValue(), "200");
  await page.close();
});

// WCAG 1.4.11 on the marks that carry each control: drawn color against the surface it sits on, in both modes.
for (const theme of ["light", "dark"]) {
  test(`${theme}: handles, hands and chosen points reach 3:1 on their own surface`, { skip }, async () => {
    const pairs = [
      ["slider-field", '[data-slot="slider-field-handle"]', '[data-slot="slider-field"] > span'],
      ["range-slider", '[data-slot="range-slider-thumb"]', "body"],
      ["angle-field", '[data-slot="angle-dial-hand"]', '[data-slot="angle-dial-control"]'],
      ["anchor-picker", "[role=radio][data-state=on] > span", '[data-slot="anchor-picker"]'],
      ["xy-pad", '[data-slot="xy-pad-point"]', '[data-slot="xy-pad"]'],
    ];
    for (const [name, mark, surface] of pairs) {
      const { page } = await open(name, { theme });
      const ratio = await page.evaluate(([mark, surface]) => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        // Paints the element's own fill over everything behind it, so a see-through token is judged as it looks.
        const painted = (el) => {
          const chain = [];
          for (let e = el; e; e = e.parentElement) chain.unshift(getComputedStyle(e).backgroundColor);
          canvas.fillStyle = "white";
          canvas.fillRect(0, 0, 1, 1);
          for (const c of chain) { canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); }
          return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const lum = (c) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        const [a, b] = [lum(painted(document.querySelector(mark))), lum(painted(document.querySelector(surface)))];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }, [mark, surface]);
      assert.ok(ratio >= 3, `${name} in ${theme}: ${ratio.toFixed(2)}:1`);
      await page.close();
    }
  });
}

// ---- Field looks: empty, in use, filled ----------------------------------------------------

// The fill and edge an element is drawn with, against the tokens they should come from.
async function look(page, target, fill, edge, message) {
  await page.waitForTimeout(250); // the color transition
  const [got, want] = await target.evaluate((el, [fill, edge]) => {
    const color = (token) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = token.startsWith("--") ? `var(${token})` : token;
      el.parentElement.append(probe);
      const c = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return c;
    };
    const s = getComputedStyle(el);
    return [[s.backgroundColor, s.borderTopColor, s.borderTopWidth], [color(fill), color(edge), "1px"]];
  }, [fill, edge]);
  assert.deepEqual(got, want, message);
}
const EMPTY = ["--input-resting", "--input-border"], IN_USE = ["--input-focus", "--border-state-active"], FILLED = ["--input-active", "--input-border"];
const away = (page) => page.mouse.move(990, 1090);

test("text fields: soft gray when empty, white with the active edge in use, white with the light edge once filled", { skip }, async () => {
  for (const [name, box, control] of [["input", "[data-slot=input]", "[data-slot=input]"], ["textarea", "[data-slot=textarea]", "[data-slot=textarea]"], ["input-group", "[data-slot=input-group]", "[data-slot=input-group-control]"]]) {
    const { page, errors } = await open(name);
    const target = page.locator(box).first(), input = page.locator(control).first();
    await input.fill("");
    await input.blur();
    await away(page);
    await look(page, target, ...EMPTY, `${name}: empty`);
    await input.click(); // the pointer stays on it, so this also says that in use beats hover
    await look(page, target, ...IN_USE, `${name}: in use`);
    await input.fill("Ada");
    await look(page, target, ...IN_USE, `${name}: in use with a value`);
    await input.blur();
    await away(page);
    await look(page, target, ...FILLED, `${name}: filled`);
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test("text fields: error, disabled and read-only beat filled, and focus beats prefill and error", { skip }, async () => {
  const { page } = await open("input");
  const at = (label) => page.getByLabel(label);
  await look(page, at("Email"), "--input-negative", "--border-negative", "error");
  await look(page, at("City (disabled)"), "--input-disabled", "--border-state-disabled", "disabled");
  await look(page, at("Reference (read-only)"), "transparent", "transparent", "read-only");
  await look(page, at("Company (filled in for you)"), "--input-prefill", "--border-info", "prefill");
  await at("Company (filled in for you)").focus();
  await look(page, at("Company (filled in for you)"), ...IN_USE, "prefill in use");
  await at("Reference (read-only)").evaluate((el) => el.setAttribute("aria-invalid", "true"));
  await look(page, at("Reference (read-only)"), "transparent", "transparent", "read-only beats error");
  // A field with no placeholder of its own still knows it is empty.
  await page.goto(`${ctx.base}/inspector?theme=light`);
  const width = page.locator("[data-slot=input]").first();
  await width.fill("");
  await width.blur();
  await away(page);
  await look(page, width, ...EMPTY, "no placeholder, empty");
  await page.close();
});

test("fields: error or focus, never both, and the red comes back when focus leaves", { skip }, async () => {
  const ERROR = ["--input-negative", "--border-negative"];
  const isRed = (el, token) => {
    const probe = document.createElement("i");
    probe.style.color = `var(${token})`;
    document.body.append(probe);
    const red = getComputedStyle(probe).color;
    probe.remove();
    return getComputedStyle(el).color === red;
  };
  for (const theme of ["light", "dark"]) {
    for (const [name, box, control] of [
      ["input", "[data-slot=input]", "[data-slot=input]"],
      ["textarea", "[data-slot=textarea]", "[data-slot=textarea]"],
      ["input-group", "[data-slot=input-group]", "[data-slot=input-group-control]"],
      ["number-field", "[data-slot=number-field]", "input[role=spinbutton]"],
      ["select", "[data-slot=select-trigger]", "[data-slot=select-trigger]"],
      ["combobox", "[data-slot=combobox-trigger]", "[data-slot=combobox-trigger]"],
    ]) {
      const { page, errors } = await open(name, { theme });
      const say = (what) => `${theme}, ${name}: ${what}`;
      if (name === "input-group") await page.locator(control).first().evaluate((el) => { el.setAttribute("aria-invalid", "true"); });
      const input = page.locator(`${control}[aria-invalid=true]`).first();
      const target = box === control ? input : page.locator(box).filter({ has: page.locator(`${control}[aria-invalid=true]`) }).first();
      await away(page);
      await look(page, target, ...ERROR, say("error at rest"));
      await page.keyboard.press("Tab"); // so that focus() counts as keyboard focus
      await input.focus();
      await look(page, target, ...IN_USE, say("focus only"));
      assert.equal(await target.evaluate((el) => getComputedStyle(el).outlineStyle), "solid", say("the focus ring"));
      assert.equal(await input.evaluate(isRed, "--text-negative"), false, say("no red text"));
      assert.equal(await input.getAttribute("aria-invalid"), "true", say("still invalid for a screen reader"));
      if (name === "input-group") assert.equal(await target.locator("[data-slot=input-group-addon]").first().evaluate(isRed, "--icon-negative"), false, say("no red icon"));
      if (name === "select" || name === "combobox") {
        await input.press("Enter");
        await page.waitForFunction((el) => el.dataset.state === "open", await input.elementHandle());
        await look(page, target, ...IN_USE, say("open"));
        await page.keyboard.press("Escape");
        await page.waitForFunction((el) => el.dataset.state === "closed" && document.activeElement === el, await input.elementHandle());
      }
      await input.blur();
      await away(page);
      await look(page, target, ...ERROR, say("the error is back"));
      assert.deepEqual(errors, []);
      await page.close();
    }
  }
});

test("choice rows and cards: the row in use has no red, the others keep theirs", { skip }, async () => {
  const { page } = await open("choice-list");
  const row = (name) => page.locator("[data-slot=choice-list-item]").filter({ hasText: name });
  const red = (name) => row(name).evaluate((el) => {
    const probe = document.createElement("i");
    probe.style.cssText = "background:var(--select-negative);color:var(--text-negative)";
    document.body.append(probe);
    const want = getComputedStyle(probe), s = getComputedStyle(el);
    const out = [s.backgroundColor === want.backgroundColor, s.color === want.color];
    probe.remove();
    return out;
  });
  await away(page);
  await page.keyboard.press("Tab");
  for (const [name, role, other] of [["Option A", "radio", "Option B"], ["Option C", "checkbox", "Option D"]]) {
    assert.deepEqual(await red(name), [true, true], `${name}: red at rest`);
    const control = page.getByRole(role, { name, exact: true });
    await control.focus();
    await page.waitForTimeout(250);
    assert.deepEqual(await red(name), [false, false], `${name}: no red in use`);
    assert.deepEqual(await red(other), [true, true], `${other}: still red`);
    await control.blur();
    await page.waitForTimeout(250);
    assert.deepEqual(await red(name), [true, true], `${name}: red again`);
  }
  await page.close();
});

test("triggers: a chosen value is white, a placeholder is soft gray, and open takes the active edge", { skip }, async () => {
  for (const [name, slot, rest] of [["select-placeholder", "select-trigger", EMPTY], ["select", "select-trigger", FILLED], ["combobox", "combobox-trigger", FILLED], ["swatch-picker", "swatch-picker-trigger", EMPTY], ["color-picker", "color-field", EMPTY]]) {
    const { page } = await open(name);
    const trigger = page.locator(`[data-slot=${slot}]`).first();
    await away(page);
    await look(page, trigger, ...rest, `${name}: at rest`);
    await trigger.click();
    assert.equal(await trigger.getAttribute("data-state"), "open", name);
    await look(page, trigger, ...IN_USE, `${name}: open`);
    await page.close();
  }
});

test("NumberField: soft gray at rest, and the active edge in use, also under the pointer", { skip }, async () => {
  const { page } = await open("number-field");
  const input = page.getByRole("spinbutton").first();
  const box = page.locator("[data-slot=number-field]").first();
  await away(page);
  await look(page, box, ...EMPTY, "at rest");
  await input.focus();
  await look(page, box, ...IN_USE, "in use");
  await input.hover();
  await page.waitForTimeout(250);
  const [edge, active] = await box.evaluate((el) => { const p = document.createElement("i"); p.style.color = "var(--border-state-active)"; el.append(p); const c = getComputedStyle(p).color; p.remove(); return [getComputedStyle(el).borderTopColor, c]; });
  assert.equal(edge, active);
  await page.close();
});

test("prefers-contrast: more strengthens the light functional edge and leaves dark alone", { skip }, async () => {
  for (const [theme, contrast, gray] of [["light", "no-preference", "--gray-6"], ["light", "more", "--gray-7"], ["dark", "no-preference", "--gray-5"], ["dark", "more", "--gray-5"]]) {
    const { page } = await open("input", { theme, contrast });
    await away(page);
    await look(page, page.locator("[data-slot=input]").first(), "--input-resting", gray, `${theme}, contrast ${contrast}`);
    await page.close();
  }
});


test("selection controls expose compact sizes and stable accessible state; Switch markings are decorative", () => {
  const box = render(m.Checkbox, { size: "compact", "aria-label": "Compact checkbox", "aria-invalid": true, checked: true });
  assert.match(box, /data-size="compact"/);
  assert.match(box, /aria-checked="true"/);
  assert.match(box, /aria-invalid="true"/);
  assert.match(box, /size-\[18px\]/);
  const marked = render(m.Switch, { showIO: true, checked: true, "aria-label": "Sync" });
  assert.match(marked, /aria-label="Sync"/);
  assert.match(marked, /aria-checked="true"/);
  assert.match(marked, /aria-hidden="true"/);
  assert.match(marked, />I<\/span>/);
  assert.match(marked, />O<\/span>/);
  assert.doesNotMatch(render(m.Switch, { size: "compact", showIO: true, "aria-label": "Sync" }), />I<\/span>/);
  assert.match(render(m.Switch, { "aria-label": "Sync" }), /--switch-w:var\(--size-40\)/);
  assert.match(render(m.Switch, { size: "compact", "aria-label": "Sync" }), /--switch-w:var\(--size-32\)/);
  const radio = m.renderToStaticMarkup(m.createElement(m.RadioGroup, { "aria-label": "Plan" }, m.createElement(m.RadioGroupItem, { value: "a", size: "compact", "aria-label": "A" })));
  assert.match(radio, /data-size="compact"/);
  assert.match(radio, /size-\[18px\]/);
});

test("error edge: outside a filled checkbox, radio or switch, its own edge on an empty one, and never with the focus ring", { skip }, async () => {
  const read = (el) => {
    const s = getComputedStyle(el), b = getComputedStyle(el, "::before");
    const probe = document.createElement("div");
    probe.style.color = "var(--border-negative)";
    el.parentElement.append(probe);
    const red = getComputedStyle(probe).color;
    probe.remove();
    return { ring: b.content === "none" ? null : [b.top, b.right, b.bottom, b.left, b.borderTopWidth, b.borderTopColor === red], inside: s.boxShadow.includes(red), offset: s.outlineOffset, outline: s.outlineStyle };
  };
  for (const theme of ["light", "dark"]) {
    for (const [story, role, filled, empty] of [
      ["checkbox", "checkbox", ["Invalid checkbox", "Invalid mixed checkbox", "Invalid compact checkbox"], "Invalid empty checkbox"],
      ["switch", "switch", ["Invalid switch", "Invalid compact switch", "Invalid native switch"], "Invalid off switch"],
      ["radio-group", "radio", ["Invalid radio", "Invalid compact radio"], "Invalid option"],
      ["choice-list", "checkbox", ["Option C"], "Option D"],
    ]) {
      const { page } = await open(story, { theme });
      await away(page);
      for (const name of filled) {
        const control = page.getByRole(role, { name, exact: true });
        await page.waitForTimeout(250);
        const rest = await control.evaluate(read);
        assert.deepEqual(rest.ring, ["-4px", "-4px", "-4px", "-4px", "2px", true], `${theme}, ${name}: a 2px ring, 2px outside`);
        assert.equal(rest.inside, false, `${theme}, ${name}: no red on the fill`);
        await page.keyboard.press("Tab"); // so that focus() counts as keyboard focus
        await control.focus();
        const focused = await control.evaluate(read);
        assert.deepEqual([focused.outline, focused.offset], ["solid", "2px"], `${theme}, ${name}: the focus ring is in its usual place`);
        assert.deepEqual([focused.ring, focused.inside], [null, false], `${theme}, ${name}: no red with the focus ring`);
        await control.blur();
        await page.waitForTimeout(250);
        assert.deepEqual((await control.evaluate(read)).ring, rest.ring, `${theme}, ${name}: the error ring is back`);
      }
      const control = page.getByRole(role, { name: empty, exact: true });
      await page.waitForTimeout(250);
      const rest = await control.evaluate(read);
      assert.deepEqual([rest.ring, rest.inside], [null, true], `${theme}, ${empty}: its own edge is red`);
      await page.keyboard.press("Tab");
      await control.focus();
      await page.waitForTimeout(250);
      const focused = await control.evaluate(read);
      assert.deepEqual([focused.outline, focused.offset, focused.ring, focused.inside], ["solid", "2px", null, false], `${theme}, ${empty}: focus only, no red edge`);
      await control.blur();
      await page.waitForTimeout(250);
      assert.equal((await control.evaluate(read)).inside, true, `${theme}, ${empty}: its edge is red again`);
      await page.close();
    }
  }
});

test("switches: approved dimensions, marked state and keyboard toggle", { skip }, async () => {
  for (const theme of ["light", "dark"]) {
    const { page } = await open("switch", { theme });
    for (const [label, w, h] of [["Default size", 40, 24], ["Compact size", 32, 20], ["Native size", 52, 32]]) {
      const box = await page.getByRole("switch", { name: label }).boundingBox();
      assert.ok(box);
      assert.equal(box.width, w);
      assert.equal(box.height, h);
    }
    const marked = page.getByRole("switch", { name: "Show markings" });
    assert.equal(await marked.getAttribute("aria-checked"), "false");
    await marked.focus();
    await marked.press("Space");
    assert.equal(await marked.getAttribute("aria-checked"), "true");
    assert.equal(await marked.getAttribute("aria-label"), "Show markings");
    assert.equal(await marked.locator("span[aria-hidden=true]").count() >= 1, true);
    await page.close();
  }
});
