// Regex-level checks for four responsive rules (references/layout-and-responsive.md, references/typography.md).
// No parser, no dependency, same as registry.mjs.
//   DS-RESPONSIVE-014  a viewport tag that blocks zoom: maximum-scale under 2, user-scalable=no, or the Next.js
//                      viewport export's maximumScale under 2 or userScalable: false
//   DS-TYPOGRAPHY-015  fluid type that cannot zoom: a font size made of vw (or cqi) with no rem or em term, a clamp()
//                      whose middle term has no rem or em, or a clamp() whose maximum is over 2.5 times its minimum
//   DS-RESPONSIVE-016  something hidden until hover on every device: Tailwind opacity-0 or invisible at rest with a
//                      hover: or group-hover: reveal in the same className, or a CSS `A:hover B` reveal whose resting
//                      hidden rule for B is not inside a (hover: hover) or (pointer: fine) media query
//   DS-RESPONSIVE-017  a container query that styles its own container: in CSS, a rule inside `@container name` for the
//                      selector that declares that container name; in Tailwind, @container and an @sm: (or other
//                      container) variant on the same element; and `container-type: size` with no height in its rule
//
// Each check reports one shape of the violation and stays quiet on anything it cannot read. A pass is not proof the
// rule is met. Known gaps are listed in references/hooks.md and pinned by tests in detect.test.mjs.

import { finding, isCssFile, uncomment } from "./check-utils.mjs";

// ---- shared ---------------------------------------------------------------------------------------

/** The index of the ")" that closes the "(" at `open`, or -1. Only parentheses are counted. */
function closeParen(text, open, limit = 2000) {
  let depth = 0;
  const end = Math.min(text.length, open + limit);
  for (let i = open; i < end; i++) {
    const c = text[i];
    if (c === "(") depth++;
    else if (c === ")") { depth--; if (depth === 0) return i; }
  }
  return -1;
}

/** Split `s` on commas at the top level (not inside parentheses or brackets). */
function topLevelArgs(s) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) { out.push(s.slice(from, i).trim()); from = i + 1; }
  }
  out.push(s.slice(from).trim());
  return out;
}

/**
 * The index of the "}" that closes the "{" at `open` (braces counted, strings not read), or the end of the text.
 * `limit` caps how far it looks, so many unclosed blocks in one file cannot each read to the end.
 */
function closeBrace(text, open, limit = Infinity) {
  let depth = 0;
  const end = Math.min(text.length, open + limit);
  for (let i = open; i < end; i++) {
    const c = text[i];
    if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) return i; }
  }
  return text.length;
}

// ---- DS-RESPONSIVE-014 ------------------------------------------------------------------------------

const VIEWPORT_NEAR = /device-width|initial-scale|name\s*=\s*["']viewport["']|name\s*:\s*["']viewport["']/i;
const MAX_SCALE = /(?<![\w-])maximum-scale\s*=\s*([\d.]+)/gi;
const NO_SCALE = /(?<![\w-])user-scalable\s*=\s*(?:no|0)(?![\w.])/gi;
const JS_MAX_SCALE = /(?<![\w$])maximumScale\s*:\s*([\d.]+)/g;
const JS_NO_SCALE = /(?<![\w$])userScalable\s*:\s*false\b/g;

/** DS-RESPONSIVE-014: a viewport tag, or a Next.js viewport export, that stops people zooming. */
export function zoomBlocked({ content, lines, filePath }) {
  const text = uncomment(content, filePath);
  const findings = [];
  const near = (index) => VIEWPORT_NEAR.test(text.slice(Math.max(0, index - 300), index + 300));
  let m;
  const max = new RegExp(MAX_SCALE.source, "gi");
  while ((m = max.exec(text)) !== null) {
    if (Number(m[1]) < 2 && near(m.index)) findings.push(finding(content, lines, m.index, `maximum-scale=${m[1]} stops people zooming in. Remove it from the viewport tag.`));
  }
  const no = new RegExp(NO_SCALE.source, "gi");
  while ((m = no.exec(text)) !== null) {
    if (near(m.index)) findings.push(finding(content, lines, m.index, "user-scalable=no stops people zooming in. Remove it from the viewport tag."));
  }
  if (/\bviewport\b|generateViewport/i.test(text)) {
    const jsMax = new RegExp(JS_MAX_SCALE.source, "g");
    while ((m = jsMax.exec(text)) !== null) {
      if (Number(m[1]) < 2) findings.push(finding(content, lines, m.index, `maximumScale: ${m[1]} in the viewport export stops people zooming in. Remove it.`));
    }
    const jsNo = new RegExp(JS_NO_SCALE.source, "g");
    while ((m = jsNo.exec(text)) !== null) findings.push(finding(content, lines, m.index, "userScalable: false in the viewport export stops people zooming in. Remove it."));
  }
  return findings.sort((a, b) => a.line - b.line);
}

// ---- DS-TYPOGRAPHY-015 ------------------------------------------------------------------------------

const VIEW_UNIT = /\d(?:vw|vi|vmin|vmax|svw|lvw|dvw|cqi|cqw|cqmin|cqmax)\b/i;
const ZOOM_TERM = /\d(?:rem|em)\b/i;
const ZOOM_RATIO = 2.5;

/** A plain length in rem, em or px as px (at 16px to the rem), or null. */
function px(arg) {
  const m = /^(-?\d*\.?\d+)(rem|em|px)$/i.exec(arg.trim());
  if (!m) return null;
  const n = Number(m[1]);
  return m[2].toLowerCase() === "px" ? n : n * 16;
}

/**
 * Why a font-size value cannot zoom, or null. Only values with a viewport or container unit are read. A value with
 * var(), env(), min() or max() at the top is not read, because what it resolves to is not in the text.
 */
export function fluidTypeProblem(value) {
  const v = value.trim();
  if (!VIEW_UNIT.test(v) || /\bvar\(|\benv\(|\battr\(/i.test(v)) return null;
  const clamp = /^clamp\(/i.exec(v);
  if (!clamp) {
    if (/^(?:min|max)\(/i.test(v)) return null;
    return ZOOM_TERM.test(v) ? null : "is made only of viewport units, so it gets smaller when people zoom in. Add a rem term: calc(0.5rem + 2vw), or a clamp() in rem.";
  }
  const close = closeParen(v, clamp[0].length - 1);
  if (close === -1) return null;
  const args = topLevelArgs(v.slice(clamp[0].length, close));
  if (args.length !== 3) return null;
  const [lo, mid, hi] = args;
  if (VIEW_UNIT.test(mid) && !ZOOM_TERM.test(mid)) return "is a clamp() whose middle term has no rem, so between its limits it gets smaller when people zoom in. Add a rem part: clamp(1rem, 0.5rem + 2vw, 2rem).";
  const a = px(lo);
  const b = px(hi);
  if (a !== null && b !== null && a > 0 && b / a > ZOOM_RATIO) return `is a clamp() whose maximum is ${(b / a).toFixed(2)} times its minimum. Keep it at most ${ZOOM_RATIO} times, or zoom cannot make the text twice as big.`;
  return null;
}

// font-size declarations in CSS, the fontSize key in a style object (inline, StyleX), and Tailwind text-[...] values.
const CSS_FONT_SIZE = /(?<![\w-])font-size\s*:\s*([^;}"'`\n]+)/gi;
const JS_FONT_SIZE = /(?<![\w$])["']?fontSize["']?\s*:\s*(["'`])([^"'`\n]{1,300})\1/g;
const TW_TEXT = /(?<![\w-])text-\[(?:length:)?([^\]\s"'`]{1,300})\]/g;

/** DS-TYPOGRAPHY-015: fluid type that does not zoom. */
export function fluidTypeZoom({ content, lines, filePath }) {
  const text = uncomment(content, filePath);
  const findings = [];
  const report = (index, value, problem) => findings.push(finding(content, lines, index, `Font size ${value.trim().slice(0, 60)} ${problem}`));
  let m;
  const css = new RegExp(CSS_FONT_SIZE.source, "gi");
  while ((m = css.exec(text)) !== null) {
    const value = m[1].replace(/\s*!important\s*$/i, "");
    const p = fluidTypeProblem(value);
    if (p) report(m.index, value, p);
  }
  if (!isCssFile(filePath)) {
    const js = new RegExp(JS_FONT_SIZE.source, "g");
    while ((m = js.exec(text)) !== null) {
      const p = fluidTypeProblem(m[2]);
      if (p) report(m.index, m[2], p);
    }
    const tw = new RegExp(TW_TEXT.source, "g");
    while ((m = tw.exec(text)) !== null) {
      const value = m[1].replace(/_/g, " ");
      const p = fluidTypeProblem(value);
      if (p) report(m.index, value, p);
    }
  }
  return findings.sort((a, b) => a.line - b.line);
}

// ---- DS-RESPONSIVE-016 ------------------------------------------------------------------------------

const CLASS_ATTR = /(?<![\w-])(?:className|class)\s*=\s*/g;
// A hidden resting state with no variant in front of it.
const TW_HIDDEN = /(?<![\w:/\[\]-])(?:opacity-0|invisible)(?![\w-])/;
// A reveal on hover: hover:, group-hover: or peer-hover: (group-hover/name: for a named group) to a visible state.
const TW_HOVER_REVEAL = /(?<![\w-])(?:(?:group|peer)-)?hover(?:\/[\w-]+)?:(?:opacity-(?:100|[1-9]\d)|visible)(?![\w-])/;

/** The text of a className value starting at `from`: a quoted string, or a {...} expression (braces counted). */
function attrValue(text, from) {
  const c = text[from];
  if (c === '"' || c === "'") {
    const end = text.indexOf(c, from + 1);
    return end === -1 ? "" : text.slice(from + 1, end);
  }
  if (c === "{") {
    const end = closeBrace(text, from, 3000);
    return text.slice(from + 1, Math.min(end, from + 3000));
  }
  return "";
}

/** The CSS @media ranges that gate on a hover device, as [start, end] index pairs. */
function hoverGatedRanges(text) {
  const out = [];
  const re = /@media[^{;]{0,300}?\{/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (!/(?<!any-)hover\s*:\s*hover|(?<!any-)pointer\s*:\s*fine/i.test(m[0])) continue;
    const open = m.index + m[0].length - 1;
    out.push([open, closeBrace(text, open)]);
  }
  return out;
}

/** Top-level rules of a CSS text, each with its selector, body and where it opens. Nested at-rule blocks are walked into. */
function cssRules(text) {
  const rules = [];
  let runStart = 0; // where the selector before the next "{" starts: after the last brace or ";"
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "}" || c === ";") { runStart = i + 1; continue; }
    if (c !== "{") continue;
    const selector = text.slice(runStart, i).trim();
    runStart = i + 1;
    if (!selector || selector.startsWith("@")) continue; // walk into @media, @supports, @container
    let j = i + 1;
    while (j < text.length && text[j] !== "{" && text[j] !== "}") j++;
    if (text[j] !== "}") continue; // a rule with a nested rule (SCSS): the nested one is read on its own
    rules.push({ selector, body: text.slice(i + 1, j), open: i });
  }
  return rules;
}

/** The last compound of a selector item: `.row:hover .actions` gives `.actions`. */
const lastCompound = (sel) => sel.trim().split(/\s*[\s>+~]\s*/).filter(Boolean).pop() || "";

/** DS-RESPONSIVE-016: something hidden until hover on every device. */
export function hoverOnlyReveal({ content, lines, filePath }) {
  const text = uncomment(content, filePath);
  const findings = [];
  const MSG = "is hidden until hover on every device, so on a phone it never shows. Hide it only inside (hover: hover) and (pointer: fine), and show it on focus too.";
  if (isCssFile(filePath)) {
    const gated = hoverGatedRanges(text);
    const inGate = (i) => gated.some(([a, b]) => i > a && i < b);
    const rules = cssRules(text);
    const hiddenAt = new Map(); // last compound -> true when an ungated rule hides it
    for (const r of rules) {
      if (inGate(r.open) || !/(?<![\w-])(?:opacity\s*:\s*0(?![.\d])|visibility\s*:\s*hidden)/i.test(r.body)) continue;
      for (const item of r.selector.split(",")) {
        if (/:hover|:focus/i.test(item)) continue;
        const last = lastCompound(item);
        if (last) hiddenAt.set(last, true);
      }
    }
    for (const r of rules) {
      if (!/(?<![\w-])(?:opacity\s*:\s*(?:1(?![\d])|0?\.[5-9])|visibility\s*:\s*visible)/i.test(r.body)) continue;
      for (const item of r.selector.split(",")) {
        // A reveal of a descendant: the :hover sits on an ancestor compound, not on the last one.
        const parts = item.trim().split(/\s*[\s>+~]\s*/).filter(Boolean);
        if (parts.length < 2 || !parts.slice(0, -1).some((p) => /:hover\b/i.test(p))) continue;
        const last = parts[parts.length - 1];
        if (hiddenAt.get(last)) { findings.push(finding(content, lines, r.open, `${last} ${MSG}`)); break; }
      }
    }
    return findings.sort((a, b) => a.line - b.line);
  }
  const attr = new RegExp(CLASS_ATTR.source, "g");
  let m;
  while ((m = attr.exec(text)) !== null) {
    const value = attrValue(text, m.index + m[0].length);
    if (!value || !TW_HOVER_REVEAL.test(value)) continue;
    const hidden = TW_HIDDEN.exec(value);
    if (!hidden) continue;
    findings.push(finding(content, lines, m.index, `An element with ${hidden[0]} ${MSG} In Tailwind: [@media(hover:hover)_and_(pointer:fine)]:${hidden[0]} with group-focus-within: beside group-hover:.`));
  }
  return findings.sort((a, b) => a.line - b.line);
}

// ---- DS-RESPONSIVE-017 ------------------------------------------------------------------------------

const TW_CONTAINER = /(?<![\w:/-])@container(?:\/([\w-]+))?(?![\w-])/;
const TW_CONTAINER_VARIANT = /(?<![\w-])@(?:max-)?(?:3xs|2xs|xs|sm|md|lg|xl|[2-7]xl|min-\[[^\]\s]+\]|max-\[[^\]\s]+\]|\[[^\]\s]+\])(?:\/([\w-]+))?:/g;

/** DS-RESPONSIVE-017: a container query that styles its own container, or a size container with no height. */
export function containerSetup({ content, lines, filePath }) {
  const text = uncomment(content, filePath);
  const findings = [];
  if (isCssFile(filePath)) {
    const rules = cssRules(text);
    // Which selectors declare which container names, and size containers with no height.
    const declares = new Map(); // name -> Set of selector items
    for (const r of rules) {
      const named = /(?<![\w-])container-name\s*:\s*([\w-][\w\s-]*)/i.exec(r.body);
      const short = /(?<![\w-])container\s*:\s*([\w-][\w\s-]*?)\s*(?:\/\s*([\w-]+))?\s*(?:;|$)/i.exec(r.body);
      const names = [...(named ? named[1].trim().split(/\s+/) : []), ...(short ? short[1].trim().split(/\s+/) : [])].filter((n) => n && n !== "none");
      for (const n of names) {
        if (!declares.has(n)) declares.set(n, new Set());
        for (const item of r.selector.split(",")) declares.get(n).add(item.trim());
      }
      const size = /(?<![\w-])container-type\s*:\s*size\b/i.test(r.body) || (short && /^size$/i.test(short[2] || ""));
      if (size && !/(?<![\w-])(?:height|block-size|aspect-ratio|min-height|min-block-size)\s*:/i.test(r.body)) {
        findings.push(finding(content, lines, r.open, "container-type: size with no height in this rule. A size container contains its height too and collapses to zero without one. Use inline-size, or set a height."));
      }
    }
    // A rule inside @container NAME (...) for the selector that declares NAME.
    const q = /@container\s+([\w-]+)\s*[^{;]{0,300}?\{/gi;
    let m;
    while ((m = q.exec(text)) !== null) {
      const owners = declares.get(m[1]);
      if (!owners) continue;
      const open = m.index + m[0].length - 1;
      const inner = text.slice(open + 1, closeBrace(text, open));
      for (const r of cssRules(inner)) {
        for (const item of r.selector.split(",")) {
          if (owners.has(item.trim())) {
            findings.push(finding(content, lines, open + 1 + r.open, `${item.trim()} declares the container "${m[1]}" and is styled by a query on it. A container cannot query itself: style its children instead.`));
          }
        }
      }
    }
    return findings.sort((a, b) => a.line - b.line);
  }
  const attr = new RegExp(CLASS_ATTR.source, "g");
  let m;
  while ((m = attr.exec(text)) !== null) {
    const value = attrValue(text, m.index + m[0].length);
    if (!value) continue;
    const c = TW_CONTAINER.exec(value);
    if (!c) continue;
    const name = c[1] || null;
    const variant = new RegExp(TW_CONTAINER_VARIANT.source, "g");
    let v;
    while ((v = variant.exec(value)) !== null) {
      const vName = v[1] || null;
      // An unnamed variant queries the nearest container above this element, never this one. A variant with this
      // element's own name queries it too. A variant naming another container is left alone.
      if (vName === null || vName === name) {
        findings.push(finding(content, lines, m.index, `${v[0]} sits on the element that is the container, so it queries the next container up. A container cannot query itself: put the variant on a child.`));
        break;
      }
    }
  }
  return findings.sort((a, b) => a.line - b.line);
}
