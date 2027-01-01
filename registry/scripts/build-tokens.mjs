#!/usr/bin/env node
// Builds vois/tokens/vois-tokens.css from the Figma export and a brand file.
//
//   node registry/scripts/build-tokens.mjs                 write the CSS (vois-tokens.css, motion-tokens.css, shape-tokens.css)
//                                                          and motion-tokens.ts, the motion tokens for JavaScript
//   node registry/scripts/build-tokens.mjs --check         fail if the committed CSS is not what this writes
//   node registry/scripts/build-tokens.mjs --brand <file>  use another brand file (a product's own theme;
//                                                          the CSS goes to stdout, nothing is written)
//   node registry/scripts/build-tokens.mjs --verify-export <checksum>
//                                                          check a fresh export against the checksum the
//                                                          Figma export script printed
//
// Source: source/figma-export.json (from scripts/figma-export.js, run in Figma) and
// source/brand-default.json, plus source/figma-pending.json: tokens decided but not yet in Figma
// (FIGMA-TODO.md lists them), and source/more-contrast.json: the light values used when the device asks for
// more contrast (prefers-contrast: more), which Figma has no mode for. They are build inputs, not shipped files, so they live outside vois/. The export holds the seventeen brand slots (DS-TOKEN-004) as null;
// the brand file fills them. Colors become OKLCH, numbers px (ms for --motion-duration-*, unitless for
// --font-weight-* and the --z-* layers), font-family lists as written, aliases
// var(--name). Light values go in :root, dark values in .dark (only where they differ), as DS-TOKEN-003
// says. The --motion-* tokens go to motion-tokens.css: the vois-tokens skill allows literal durations and
// curves only in a file with that name (DS-MOTION-001).

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SOURCE = join(registryDir, "source");
const OUT = join(registryDir, "vois/tokens/vois-tokens.css");
const MOTION_OUT = join(registryDir, "vois/tokens/motion-tokens.css");
const MOTION_TS_OUT = join(registryDir, "vois/tokens/motion-tokens.ts");
const SHAPE_OUT = join(registryDir, "vois/tokens/shape-tokens.css");

// ---- Color ---------------------------------------------------------------------------

export function parseHex(hex) {
  const m = typeof hex === "string" && /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(hex.toLowerCase());
  if (!m) throw new Error(`not a #rrggbb or #rrggbbaa color: ${hex}`);
  const n = (i) => parseInt(m[1].slice(i, i + 2), 16) / 255;
  return { r: n(0), g: n(2), b: n(4), a: m[2] === undefined ? 1 : parseInt(m[2], 16) / 255 };
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

// sRGB -> OKLCH (Björn Ottosson's OKLab), rounded to what the CSS writes.
export function hexToOklch(hex) {
  const { r, g, b, a } = parseHex(hex);
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let C = Math.hypot(A, B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  if (C < 0.0005) { C = 0; H = 0; }
  return { L: +L.toFixed(4), C: +C.toFixed(4), H: +H.toFixed(2), a: +a.toFixed(3) };
}

export function oklchToSrgb({ L, C, H }) {
  const A = C * Math.cos((H * Math.PI) / 180);
  const B = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return lin.map((c) => Math.min(1, Math.max(0, fromLinear(c))));
}

export const oklchCss = (hex) => {
  const { L, C, H, a } = hexToOklch(hex);
  return a === 1 ? `oklch(${L} ${C} ${H})` : `oklch(${L} ${C} ${H} / ${a})`;
};

// ---- Values --------------------------------------------------------------------------

const ALIAS = /^=(--[a-z0-9-]+)$/;

// A cubic-bezier with four plain numbers, nothing else (a Figma string variable holds it).
const BEZIER = /^cubic-bezier\(\s*-?(?:\d+\.?\d*|\.\d+)\s*(?:,\s*-?(?:\d+\.?\d*|\.\d+)\s*){3}\)$/;
export const isMotion = (name) => name.startsWith("--motion-");

// A font-family list: names and generic families separated by commas, optionally quoted. No ; { } or
// other characters that could end the declaration.
const NAME = `(?:"[A-Za-z0-9 ._-]+"|'[A-Za-z0-9 ._-]+'|-?[A-Za-z_][A-Za-z0-9 _-]*)`;
const FAMILY = new RegExp(`^\\s*${NAME}(?:\\s*,\\s*${NAME})*\\s*$`);

export function cssValue(v, names, name = "") {
  if (typeof v === "number") {
    if (!Number.isFinite(v)) throw new Error(`not a finite number: ${v}`);
    if (name.startsWith("--font-weight-")) {
      if (!Number.isInteger(v) || v < 1 || v > 1000) throw new Error(`${name}: a font weight is a whole number from 1 to 1000`);
      return String(v);
    }
    // A z-index layer (--z-dropdown, --z-modal): a whole number with no unit, or z-index ignores it.
    if (/^--z-[a-z0-9]/.test(name)) {
      if (!Number.isInteger(v)) throw new Error(`${name}: a z-index is a whole number`);
      return String(v);
    }
    if (name.startsWith("--motion-duration-")) {
      if (!(v > 0)) throw new Error(`${name}: a duration must be above 0`);
      return `${v}ms`;
    }
    return v === 0 ? "0" : `${v}px`;
  }
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const keys = Object.keys(v);
    if (keys.length !== 1 || keys[0] !== "css" || typeof v.css !== "string") throw new Error(`${name}: unsupported value ${JSON.stringify(v)}`);
    if (name.startsWith("--font-family-")) {
      if (!FAMILY.test(v.css)) throw new Error(`${name}: ${JSON.stringify(v.css)} is not a font-family list`);
      return v.css.trim();
    }
    if (!name.startsWith("--motion-ease-")) throw new Error(`${name}: a { css } value is only allowed for --motion-ease-* and --font-family-* tokens`);
    if (!BEZIER.test(v.css)) throw new Error(`${name}: ${JSON.stringify(v.css)} is not a cubic-bezier with four numbers`);
    // CSS requires both x values in [0, 1]; outside it the whole declaration is invalid and the browser
    // drops the transition without an error.
    const [x1, , x2] = v.css.slice(v.css.indexOf("(") + 1, -1).split(",").map(Number);
    if (!(x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1)) throw new Error(`${name}: ${v.css} has an x value outside 0 to 1, which CSS rejects`);
    return v.css;
  }
  if (typeof v === "string") {
    const m = ALIAS.exec(v);
    if (m) {
      if (!names.has(m[1])) throw new Error(`alias to unknown token ${m[1]}`);
      return `var(${m[1]})`;
    }
    return oklchCss(v);
  }
  throw new Error(`unsupported value ${JSON.stringify(v)}`);
}

// A value is one value for both modes, or [light, dark].
const modes = (v) => (Array.isArray(v) ? (v.length === 2 ? v : (() => { throw new Error(`[light, dark] must have two values, got ${v.length}`); })()) : [v, v]);

// Docked-panel shadows (DS-ELEVATION-006): --shadow-large-<side>. A layer falls away from the dock edge: right is x negative, left x positive,
// bottom y negative, top y positive, the other axis 0, and the spread is half the blur pulled in (rounded down), so nothing leaks along the sides.
export const DOCK_SIGN = { right: [-1, 0], left: [1, 0], bottom: [0, -1], top: [0, 1] };
export function dockedShadowProblems(name, layers) {
  const m = /^--shadow-[a-z]+-(right|left|bottom|top)$/.exec(name);
  if (!m || !Array.isArray(layers)) return [];
  const [sx, sy] = DOCK_SIGN[m[1]];
  const out = [];
  for (const l of layers) {
    if (!Array.isArray(l) || l.length !== 5) continue; // the layer shape is reported by shadowCss
    const [x, y, blur, spread] = l;
    const along = sx !== 0 ? x * sx : y * sy, across = sx !== 0 ? y : x;
    if (!(along > 0)) out.push(`${name}: a layer moves ${sx !== 0 ? "x" : "y"} by ${sx !== 0 ? x : y}, but a ${m[1]}-docked shadow must fall away from the ${m[1]} edge`);
    if (across !== 0) out.push(`${name}: a layer moves across the dock edge (${x}, ${y})`);
    if (spread !== -Math.floor(blur / 2)) out.push(`${name}: spread ${spread} must be minus half the blur, rounded down (blur ${blur})`);
  }
  return out;
}

// Tiers that draw no shadow in dark, and the value that stands in for it.
export const FLAT_IN_DARK = ["--shadow-base", "--shadow-small"];
export const NO_SHADOW = "0 0 0 0 oklch(0 0 0 / 0)";

export function shadowCss(layers) {
  if (!Array.isArray(layers) || layers.length === 0) throw new Error("a shadow needs at least one layer");
  return layers.map((layer) => {
    if (!Array.isArray(layer) || layer.length !== 5) throw new Error(`a shadow layer is [x, y, blur, spread, color], got ${JSON.stringify(layer)}`);
    const [x, y, blur, spread, color] = layer;
    for (const n of [x, y, blur, spread]) if (typeof n !== "number" || !Number.isFinite(n)) throw new Error(`shadow offset/blur/spread must be numbers: ${JSON.stringify(layer)}`);
    const px = (n) => (n === 0 ? "0" : `${n}px`);
    return `${px(x)} ${px(y)} ${px(blur)} ${px(spread)} ${oklchCss(color)}`;
  }).join(", ");
}

// ---- Build ---------------------------------------------------------------------------

// The chart series colors share their names with shadcn: `shadcn init` writes --chart-1 to --chart-5 of its own in :root and
// .dark, below the import of this file, so a plain :root here would lose. Elsewhere vois-theme.css settles such a clash by
// pointing shadcn's variable at a Vois token, but these are the same variable. So the eight go in their own blocks, with the
// selectors vois-theme.css uses, which outrank shadcn's.
export const isSeriesColor = (name) => /^--chart-[1-8]$/.test(name);

// Tokens decided but not yet in Figma. `add` holds new tokens, `change` holds { from, to } for a token
// the export already has. Every entry must still be pending: an added token that Figma now exports, or a
// change Figma now matches, fails, so the file empties as Figma catches up. `from` must equal the export
// exactly, so a change in Figma that this file did not expect fails too.
// JSON.parse keeps the last of two equal keys without a word. A token name written twice in the pending
// file (in add, in change, or once in each) is a hand-editing slip, so the raw text is checked.
export function pendingDuplicates(text) {
  const counts = new Map();
  for (const m of text.matchAll(/"(--[A-Za-z0-9_-]+)"\s*:/g)) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1).map(([k]) => k);
}

export function readPending(text) {
  const dup = pendingDuplicates(text);
  if (dup.length) throw new Error(`figma-pending.json: ${dup.join(", ")} written more than once`);
  return JSON.parse(text);
}

export function applyPending(tokens, slots, pending) {
  if (pending === undefined || pending === null) return { ...tokens };
  if (pending.format !== 1) throw new Error("figma-pending.json: format must be 1");
  const add = pending.add ?? {};
  const change = pending.change ?? {};
  for (const [label, o] of [["add", add], ["change", change]]) if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error(`figma-pending.json: ${label} must be an object`);
  const out = { ...tokens };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const [k, v] of Object.entries(add)) {
    if (slots.includes(k)) throw new Error(`figma-pending.json: ${k} is a brand slot; brand values belong in a brand file`);
    if (Object.hasOwn(tokens, k)) throw new Error(`figma-pending.json: ${k} is now in the Figma export; remove it from add (and from FIGMA-TODO.md)`);
    if (v === null || v === undefined) throw new Error(`figma-pending.json: ${k} has no value`);
    out[k] = v;
  }
  for (const [k, c] of Object.entries(change)) {
    if (slots.includes(k)) throw new Error(`figma-pending.json: ${k} is a brand slot; brand values belong in a brand file`);
    if (Object.hasOwn(add, k)) throw new Error(`figma-pending.json: ${k} is in both add and change`);
    if (!Object.hasOwn(tokens, k)) throw new Error(`figma-pending.json: change ${k} is not in the Figma export`);
    if (!c || typeof c !== "object" || !Object.hasOwn(c, "from") || !Object.hasOwn(c, "to")) throw new Error(`figma-pending.json: change ${k} needs from and to`);
    if (same(tokens[k], c.to)) throw new Error(`figma-pending.json: Figma now has ${k} = ${JSON.stringify(c.to)}; remove it from change (and from FIGMA-TODO.md)`);
    if (!same(tokens[k], c.from)) throw new Error(`figma-pending.json: Figma has ${k} = ${JSON.stringify(tokens[k])}, but the change expects ${JSON.stringify(c.from)}`);
    if (c.to === null) throw new Error(`figma-pending.json: change ${k} has no value`);
    out[k] = c.to;
  }
  return out;
}

// The light values for prefers-contrast: more, as CSS lines. Each must be a color token the build has, given a new value
// that is an alias, so a typo or a token that is gone fails instead of writing a line that does nothing.
export function moreContrastLines(moreContrast, merged) {
  if (moreContrast === undefined || moreContrast === null) return [];
  if (moreContrast.format !== 1) throw new Error("more-contrast.json: format must be 1");
  const values = moreContrast.light;
  if (!values || typeof values !== "object" || Array.isArray(values) || !Object.keys(values).length) throw new Error("more-contrast.json: light must be a non-empty object");
  const names = new Set(Object.keys(merged));
  return Object.keys(values).sort().map((k) => {
    const v = values[k];
    if (!names.has(k)) throw new Error(`more-contrast.json: ${k} is not a token`);
    if (typeof v !== "string" || !ALIAS.test(v)) throw new Error(`more-contrast.json: ${k} must be an alias to a token (=--name)`);
    if (v === `=${k}`) throw new Error(`more-contrast.json: ${k} points at itself`);
    if (modes(merged[k])[0] === v) throw new Error(`more-contrast.json: ${k} already has this value in light, so the line does nothing`);
    return `    ${k}: ${cssValue(v, names, k)};`;
  });
}

export function build(exportJson, brandJson, opts = {}) {
  return buildFiles(exportJson, brandJson, opts).tokens;
}

export function buildFiles(exportJson, brandJson, { brandLabel = "registry/source/brand-default.json", pending, moreContrast } = {}) {
  if (exportJson?.format !== 1) throw new Error("figma-export.json: format must be 1");
  const slots = exportJson.brandSlots;
  if (!Array.isArray(slots) || slots.length === 0) throw new Error("figma-export.json: brandSlots must be a non-empty list");
  const tokens = exportJson.tokens;
  if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) throw new Error("figma-export.json: tokens must be an object");
  for (const s of slots) {
    if (!Object.hasOwn(tokens, s)) throw new Error(`brand slot ${s} is not in the export`);
    if (tokens[s] !== null) throw new Error(`brand slot ${s} has a value in the export; brand values belong in a brand file, never in the export`);
  }
  for (const [k, v] of Object.entries(tokens)) if (v === null && !slots.includes(k)) throw new Error(`${k} is null but is not a brand slot`);
  const withPending = applyPending(tokens, slots, pending);

  const brand = brandJson?.tokens;
  if (!brand || typeof brand !== "object" || Array.isArray(brand)) throw new Error("brand file: tokens must be an object");
  for (const s of slots) if (!Object.hasOwn(brand, s) || brand[s] === null) throw new Error(`brand file: brand slot ${s} has no value`);
  for (const k of Object.keys(brand)) if (!slots.includes(k)) throw new Error(`brand file: ${k} is not a brand slot; a brand theme overrides the brand slots and nothing else`);

  const merged = { ...withPending, ...brand };
  const names = new Set(Object.keys(merged));
  for (const k of names) if (!/^--[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k)) throw new Error(`not a token name: ${k}`);

  const light = [];
  const dark = [];
  const series = { light: [], dark: [] };
  const motion = [];
  const motionValues = new Map();
  for (const k of [...names].sort()) {
    const [l, d] = modes(merged[k]);
    const lc = cssValue(l, names, k);
    const dc = cssValue(d, names, k);
    if (isMotion(k)) {
      // Motion is the same in both modes, and a motion token may only alias another motion token, so
      // motion-tokens.css stands on its own.
      if (dc !== lc) throw new Error(`${k}: a motion token has one value for both modes`);
      if (lc.startsWith("var(") && !isMotion(lc.slice(4, -1))) throw new Error(`${k}: a motion token may only alias a motion token`);
      motion.push(`  ${k}: ${lc};`);
      motionValues.set(k, lc);
      continue;
    }
    if (lc.startsWith("var(") && isMotion(lc.slice(4, -1))) throw new Error(`${k}: aliases a motion token; motion tokens live in motion-tokens.css`);
    const own = isSeriesColor(k);
    (own ? series.light : light).push(`  ${k}: ${lc};`);
    // A var() resolves where it is declared, so an alias declared only in :root keeps its light result
    // inside a .dark section. Every alias is declared again in .dark so it resolves there.
    if (dc !== lc || dc.startsWith("var(")) (own ? series.dark : dark).push(`  ${k}: ${dc};`);
  }
  // An alias chain must end at a value. A chain longer than the number of tokens has to repeat, so it loops.
  for (const k of names) {
    for (const i of [0, 1]) {
      let cur = k;
      for (let steps = 0; ; steps++) {
        if (steps > names.size) throw new Error(`alias loop through ${k}`);
        const m = typeof modes(merged[cur])[i] === "string" && ALIAS.exec(modes(merged[cur])[i]);
        if (!m) break;
        cur = m[1];
      }
    }
  }

  // --grid-margin and --grid-gutter are generated, never stored (vois-tokens DS-GRID-004): one clamp() per
  // line, flat outside its two anchor widths, the same line as grid-logic.mjs computes.
  for (const line of ["--grid-margin", "--grid-gutter"]) {
    if (names.has(line)) throw new Error(`${line} is generated and must not be stored`);
    const parts = ["min", "max", "min-at", "max-at"].map((p) => `${line}-${p}`);
    const present = parts.filter((p) => names.has(p));
    if (present.length === 0) continue;
    if (present.length !== 4) throw new Error(`${line} needs all four of ${parts.join(", ")}`);
    const [min, max, minAt, maxAt] = parts.map((p) => merged[p]);
    if (![min, max, minAt, maxAt].every((n) => typeof n === "number")) throw new Error(`${line}: the four line tokens must be numbers`);
    if (!(min < max) || !(minAt < maxAt)) throw new Error(`${line}: needs min below max and min-at below max-at`);
    const slope = +((max - min) / (maxAt - minAt)).toFixed(6);
    light.push(`  ${line}: clamp(var(${line}-min), calc(var(${line}-min) + (100cqi - var(${line}-min-at)) * ${slope}), var(${line}-max));`);
  }

  const shadows = exportJson.shadows ?? {};
  if (!shadows || typeof shadows !== "object" || Array.isArray(shadows)) throw new Error("figma-export.json: shadows must be an object");
  for (const [k, layers] of Object.entries(shadows)) {
    if (!/^--[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k)) throw new Error(`not a shadow token name: ${k}`);
    if (names.has(k)) throw new Error(`shadow ${k} has the same name as a token`);
    const bad = dockedShadowProblems(k, layers);
    if (bad.length) throw new Error(bad[0]);
    light.push(`  ${k}: ${shadowCss(layers)};`);
  }

  // Dark shadows (DS-ELEVATION-005). Base and Small carry no shadow in dark: a lighter fill and a hairline do that
  // job, so they become a shadow that draws nothing (a real value, so a list like `inset ..., var(--shadow-base)`
  // stays valid; `none` inside a list would drop the whole declaration). Every other tier needs a dark style.
  // Absent block: dark keeps the light shadows, as before.
  const darkShadows = exportJson.darkShadows;
  if (darkShadows !== undefined) {
    if (!darkShadows || typeof darkShadows !== "object" || Array.isArray(darkShadows)) throw new Error("figma-export.json: darkShadows must be an object");
    for (const k of Object.keys(darkShadows)) {
      if (!Object.hasOwn(shadows, k)) throw new Error(`dark shadow ${k} has no light shadow of the same name`);
      if (FLAT_IN_DARK.includes(k)) throw new Error(`dark shadow ${k}: this tier carries no shadow in dark (DS-ELEVATION-005)`);
    }
    // A dark style is the light one with the same layers (offset, blur, spread) in black at a higher alpha, minus the
    // 1px ring, which --elevation-hairline draws. Anything else means the two sets have drifted apart.
    const isRing = (l) => Array.isArray(l) && l[0] === 0 && l[1] === 0 && l[2] === 0 && l[3] === 1;
    for (const [k, layers] of Object.entries(darkShadows)) {
      const bad = dockedShadowProblems(k, layers);
      if (bad.length) throw new Error(`dark ${bad[0]}`);
      const want = shadows[k].filter((l) => !isRing(l));
      const geometry = (ls) => JSON.stringify(Array.isArray(ls) ? ls.map((l) => (Array.isArray(l) ? l.slice(0, 4) : l)) : ls);
      if (geometry(layers) !== geometry(want)) throw new Error(`dark shadow ${k} must have the layers of the light one without its 1px ring (${geometry(want)}), got ${geometry(layers)}`);
      for (const l of layers) if (typeof l[4] !== "string" || !/^#000000[0-9a-f]{2}$/i.test(l[4])) throw new Error(`dark shadow ${k}: layers are black at some alpha (#000000aa), got ${JSON.stringify(l[4])}`);
    }
    for (const k of Object.keys(shadows)) {
      if (FLAT_IN_DARK.includes(k)) dark.push(`  ${k}: ${NO_SHADOW};`);
      else if (!Object.hasOwn(darkShadows, k)) throw new Error(`shadow ${k} has no dark style (only ${FLAT_IN_DARK.join(" and ")} may go without)`);
      else dark.push(`  ${k}: ${shadowCss(darkShadows[k])};`);
    }
  }

  const contrast = moreContrastLines(moreContrast, merged);
  const pendingCount = Object.keys(pending?.add ?? {}).length + Object.keys(pending?.change ?? {}).length;
  const pendingLine = pendingCount ? ["  Plus registry/source/figma-pending.json: decided, not yet in Figma (registry/FIGMA-TODO.md)."] : [];
  const tokensCss = [
    "/*",
    "  GENERATED by registry/scripts/build-tokens.mjs. Do not edit by hand.",
    "  Source: registry/source/figma-export.json (the Vois Figma variables) and",
    `  ${brandLabel}${brandJson.name ? ` (${brandJson.name})` : ""}.`,
    ...pendingLine,
    "  Names are each variable's Web code syntax in Figma (vois-tokens DS-TOKEN-002).",
    "  Light values in :root, dark values in .dark (DS-TOKEN-003). Motion tokens are in motion-tokens.css.",
    ...(contrast.length ? ["  The prefers-contrast block is from registry/source/more-contrast.json. It comes before .dark, so dark mode wins over it."] : []),
    "*/",
    ":root {",
    ...light,
    "}",
    ...(contrast.length ? ["@media (prefers-contrast: more) {", "  :root {", ...contrast, "  }", "}"] : []),
    ".dark {",
    ...dark,
    "}",
    ...(series.light.length ? [
      "/* The chart series colors. shadcn sets --chart-1 to --chart-5 too, and these selectors outrank its :root and .dark. */",
      ":root:root {",
      ...series.light,
      "}",
      ...(series.dark.length ? [".dark.dark {", ...series.dark, "}"] : []),
    ] : []),
    "",
  ].join("\n");
  const motionCss = [
    "/*",
    "  GENERATED by registry/scripts/build-tokens.mjs. Do not edit by hand.",
    "  The Vois motion tokens (vois-tokens DS-MOTION-001), from the same sources as vois-tokens.css.",
    ...pendingLine,
    "  The vois-tokens skill allows literal durations and curves only in a file named motion-tokens.css.",
    "*/",
    ":root {",
    ...motion,
    "}",
    "",
  ].join("\n");
  return { tokens: tokensCss, motion: motionCss, motionTs: motionTs(motionValues, pendingLine) };
}

// ---- Motion for JavaScript -----------------------------------------------------------------
// motion-tokens.ts holds the same tokens as motion-tokens.css, in the units Motion takes: durations in
// seconds, distances as px numbers, easing as the four cubic-bezier points. It is written from the same
// values in the same run, so the two files cannot drift. An alias resolves to the value it points at,
// since a JS object has nothing like var(). The spring is fixed: bounce 0 at the base duration
// (vois-tokens DS-MOTION-006).
const MOTION_GROUPS = { duration: "motionDuration", distance: "motionDistance", ease: "motionEase" };
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const jsNumber = (n) => String(+n.toFixed(6));

export function motionTsValue(name, css, values) {
  let v = css;
  for (let steps = 0; v.startsWith("var("); steps++) {
    if (steps > values.size) throw new Error(`${name}: alias loop`);
    const target = v.slice(4, -1);
    if (!values.has(target)) throw new Error(`${name}: aliases ${target}, which is not a motion token`);
    v = values.get(target);
  }
  const group = name.split("-")[3];
  if (group === "duration") {
    const m = /^(\d+(?:\.\d+)?)ms$/.exec(v);
    if (!m) throw new Error(`${name}: a duration must be ms, got ${v}`);
    return jsNumber(Number(m[1]) / 1000);
  }
  if (group === "distance") {
    const m = /^(\d+(?:\.\d+)?)px$/.exec(v);
    if (!m) throw new Error(`${name}: a distance must be px, got ${v}`);
    return jsNumber(Number(m[1]));
  }
  if (group === "ease") {
    const m = /^cubic-bezier\(([^)]*)\)$/.exec(v);
    const points = m ? m[1].split(",").map((x) => Number(x.trim())) : [];
    if (points.length !== 4 || points.some((x) => !Number.isFinite(x))) throw new Error(`${name}: an ease must be a cubic-bezier, got ${v}`);
    return `[${points.map(jsNumber).join(", ")}]`;
  }
  throw new Error(`${name}: motion-tokens.ts knows --motion-duration-*, --motion-distance-* and --motion-ease-*, not this group`);
}

export function motionTs(values, pendingLine = []) {
  const groups = { duration: [], distance: [], ease: [] };
  for (const [k, css] of [...values].sort(([a], [b]) => a.localeCompare(b))) {
    const group = k.split("-")[3];
    const key = camel(k.split("-").slice(4).join("-"));
    if (!Object.hasOwn(groups, group) || !key) throw new Error(`${k}: motion-tokens.ts knows --motion-duration-*, --motion-distance-* and --motion-ease-*, not this name`);
    groups[group].push(`  ${key}: ${motionTsValue(k, css, values)},`);
  }
  const easeKeys = [...values.keys()].filter((k) => k.split("-")[3] === "ease").sort().map((k) => camel(k.split("-").slice(4).join("-")));
  const easeType = easeKeys.length ? `{ ${easeKeys.map((k) => `${k}: MotionBezier`).join("; ")} }` : "Record<string, never>";
  return [
    "/*",
    "  GENERATED by registry/scripts/build-tokens.mjs. Do not edit by hand.",
    "  The Vois motion tokens for Motion (motion.dev) and other JavaScript, from the same values as motion-tokens.css:",
    "  durations in seconds, distances in px, easing as cubic-bezier points.",
    ...pendingLine,
    "  The vois-tokens skill allows literal durations and curves only in a file named motion-tokens (DS-MOTION-001).",
    "*/",
    "",
    `export const ${MOTION_GROUPS.duration} = {`,
    ...groups.duration,
    "} as const;",
    "",
    "// px, the same as the --motion-distance-* tokens.",
    `export const ${MOTION_GROUPS.distance} = {`,
    ...groups.distance,
    "} as const;",
    "",
    "// Mutable tuples, so every version of Motion accepts them as `ease`.",
    "export type MotionBezier = [number, number, number, number];",
    `export const ${MOTION_GROUPS.ease}: ${easeType} = {`,
    ...groups.ease,
    "};",
    "",
    // The spring runs at the base duration, so it is written only when that token exists. The real build
    // always has it: check-registry compares the tokens with the animation.md starter block.
    ...(values.has("--motion-duration-base") ? [
      "// The one spring: no bounce, at the base duration (DS-MOTION-006).",
      "export const motionSpring = {",
      `  standard: { type: "spring", bounce: 0, duration: ${MOTION_GROUPS.duration}.base },`,
      "} as const;",
      "",
    ] : []),
  ].join("\n");
}

// ---- Shape (vois-tokens DS-SHAPE-001) ------------------------------------------------------
// source/shape.json holds each role as a behavior. Every role is checked strictly, and anything odd
// fails the build, never a guess: an unknown type, a missing or extra key, an alias that is not a radius
// token, a scale outside 0 to 20cqi, a min not below max, or a percentage outside 0 to 50.

const SHAPE_KEYS = {
  fixed: ["value"],
  multiple: ["times"],
  linear: ["reference", "cap"],
  elliptical: ["horizontal", "vertical"],
  capsule: [],
  circle: [],
};
const RADIUS_ALIAS = /^=(--(?:radii|radius)-[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const PERCENT = /^(\d+(?:\.\d+)?)%$/;
const TRIG = "(width: calc(1px * tan(atan2(1px, 1px))))";

// Follow a radius alias down to a number of px, so a radius-named color fails the build.
function radiusPx(alias, tokens, role) {
  let cur = alias;
  for (let steps = 0; steps <= Object.keys(tokens).length; steps++) {
    const m = typeof cur === "string" && ALIAS.exec(cur);
    if (!m) break;
    if (!Object.hasOwn(tokens, m[1])) throw new Error(`${role}: ${m[1]} is not a token`);
    const v = tokens[m[1]];
    cur = Array.isArray(v) ? v[0] : v;
  }
  if (typeof cur !== "number") throw new Error(`${role}: ${alias} does not resolve to a number of px`);
  return cur;
}

function radiusRef(v, tokens, role, key) {
  const m = typeof v === "string" && RADIUS_ALIAS.exec(v);
  if (!m) throw new Error(`${role}: ${key} must be an alias to a radius token (=--radii-* or =--radius-*)`);
  if (!Object.hasOwn(tokens, m[1])) throw new Error(`${role}: ${key} points at ${m[1]}, which is not a token`);
  radiusPx(v, tokens, role);
  return `var(${m[1]})`;
}

export function buildShape(shapeJson, tokens) {
  if (shapeJson?.format !== 1) throw new Error("shape.json: format must be 1");
  const roles = shapeJson.roles;
  if (!roles || typeof roles !== "object" || Array.isArray(roles) || !Object.keys(roles).length) throw new Error("shape.json: roles must be a non-empty object");
  const lines = [];
  const scaled = [];
  // Every multiple and linear role builds on it, so it must be a plain radius token.
  if (Object.hasOwn(roles, "--shape-base") && roles["--shape-base"]?.type !== "fixed") throw new Error("--shape-base: must be a fixed role");
  if (roles["--shape-base"]?.value === "0") throw new Error("--shape-base: must point at a radius token");
  for (const [role, def] of Object.entries(roles)) {
    if (!/^--shape-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(role)) throw new Error(`shape.json: ${role} is not a --shape-* name`);
    if (Object.hasOwn(tokens, role)) throw new Error(`${role}: the export already has a token with this name`);
    if (!def || typeof def !== "object" || Array.isArray(def)) throw new Error(`${role}: must be an object`);
    if (!Object.hasOwn(SHAPE_KEYS, def.type)) throw new Error(`${role}: unknown type ${JSON.stringify(def.type)}; use fixed, multiple, linear, elliptical, capsule or circle`);
    const allowed = new Set(["type", "note", ...SHAPE_KEYS[def.type]]);
    for (const k of Object.keys(def)) if (!allowed.has(k)) throw new Error(`${role}: ${k} is not a key of a ${def.type} shape`);
    for (const k of SHAPE_KEYS[def.type]) if (!Object.hasOwn(def, k)) throw new Error(`${role}: a ${def.type} shape needs ${k}`);
    if (Object.hasOwn(def, "note") && typeof def.note !== "string") throw new Error(`${role}: note must be text`);
    let css;
    if (def.type === "fixed") css = def.value === "0" ? "0" : radiusRef(def.value, tokens, role, "value");
    else if (def.type === "capsule") css = "9999px";
    else if (def.type === "circle") css = "50%";
    else if (def.type === "multiple") {
      if (!Object.hasOwn(roles, "--shape-base")) throw new Error(`${role}: a multiple shape needs a --shape-base role`);
      if (!(Number.isInteger(def.times) && def.times >= 1 && def.times <= 8)) throw new Error(`${role}: times must be a whole number from 1 to 8`);
      css = def.times === 1 ? "var(--shape-base)" : `calc(var(--shape-base) * ${def.times})`;
    } else if (def.type === "linear") {
      if (!Object.hasOwn(roles, "--shape-base")) throw new Error(`${role}: a linear shape needs a --shape-base role`);
      if (!(Number.isFinite(def.reference) && def.reference > 0)) throw new Error(`${role}: reference must be a size in px above 0`);
      if (!(typeof def.cap === "number" && def.cap > 1 && def.cap <= 8)) throw new Error(`${role}: cap must be above 1 and at most 8 times the base`);
      // Without CSS trig there is no unitless length ratio, so the surface keeps the base radius.
      css = "var(--shape-base)";
      scaled.push(`    ${role}: min(calc(var(--shape-base) * tan(atan2(100cqmin, ${def.reference}px))), calc(var(--shape-base) * ${def.cap}));`);
    } else {
      const parts = [def.horizontal, def.vertical].map((v) => {
        const m = typeof v === "string" && PERCENT.exec(v);
        if (!m || !(+m[1] > 0 && +m[1] <= 50)) throw new Error(`${role}: horizontal and vertical must be percentages above 0 and at most 50`);
        return `${+m[1]}%`;
      });
      css = `${parts[0]} / ${parts[1]}`;
    }
    lines.push(`  ${role}: ${css};`);
  }
  return [
    "/*",
    "  GENERATED by registry/scripts/build-tokens.mjs. Do not edit by hand.",
    "  The Vois shape roles (vois-tokens DS-SHAPE-001), from registry/source/shape.json.",
    "  The rounded shape roles come from --shape-base, so set that on :root to restyle them.",
    "  --shape-responsive-soft grows with the short side of the nearest size container (cqmin):",
    "  give the surface's wrapper container-type: size and a set height or aspect ratio.",
    "*/",
    ":root {",
    ...lines,
    "}",
    ...(scaled.length ? [`@supports ${TRIG} {`, "  :root {", ...scaled, "  }", "}"] : []),
    "",
  ].join("\n");
}

export const fnv1a = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); };

function main(argv) {
  const args = argv.slice(2);
  const exportText = readFileSync(join(SOURCE, "figma-export.json"), "utf8");
  const vi = args.indexOf("--verify-export");
  if (vi !== -1) {
    const want = args[vi + 1];
    const got = fnv1a(exportText);
    if (got !== want) { console.error(`figma-export.json checksum ${got}, expected ${want}: the file is not what Figma exported`); process.exit(1); }
    console.log(`figma-export.json matches the export (${got})`);
    return;
  }
  const bi = args.indexOf("--brand");
  const brandPath = bi !== -1 ? resolve(args[bi + 1] ?? "") : join(SOURCE, "brand-default.json");
  const pending = readPending(readFileSync(join(SOURCE, "figma-pending.json"), "utf8"));
  const moreContrast = JSON.parse(readFileSync(join(SOURCE, "more-contrast.json"), "utf8"));
  const exportJson = JSON.parse(exportText);
  const files = buildFiles(exportJson, JSON.parse(readFileSync(brandPath, "utf8")), { pending, moreContrast, ...(bi !== -1 ? { brandLabel: args[bi + 1] } : {}) });
  // A brand build writes only vois-tokens.css (to stdout); motion does not depend on the brand.
  if (bi !== -1) { process.stdout.write(files.tokens); return; }
  // Shape aliases resolve against the same tokens vois-tokens.css is built from, pending ones included.
  const shapeCss = buildShape(JSON.parse(readFileSync(join(SOURCE, "shape.json"), "utf8")), applyPending(exportJson.tokens, exportJson.brandSlots, pending));
  if (args.includes("--check")) {
    for (const [out, css] of [[OUT, files.tokens], [MOTION_OUT, files.motion], [MOTION_TS_OUT, files.motionTs], [SHAPE_OUT, shapeCss]]) {
      let current = "";
      try { current = readFileSync(out, "utf8"); } catch { /* missing counts as stale */ }
      if (current !== css) { console.error(`${out} is not what build-tokens.mjs writes. Run: node registry/scripts/build-tokens.mjs`); process.exit(1); }
    }
    console.log("vois-tokens.css, motion-tokens.css, motion-tokens.ts and shape-tokens.css are up to date");
    return;
  }
  writeFileSync(OUT, files.tokens);
  writeFileSync(MOTION_OUT, files.motion);
  writeFileSync(MOTION_TS_OUT, files.motionTs);
  writeFileSync(SHAPE_OUT, shapeCss);
  console.log(`wrote ${OUT}, ${MOTION_OUT}, ${MOTION_TS_OUT} and ${SHAPE_OUT}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main(process.argv);
