// Regex-level checks for three page transition rules (references/page-transitions.md). No parser, no dependency, same as registry.mjs.
//   DS-MOTION-008  app chrome animated in a page transition: a ::view-transition-* rule for a chrome name with an animation,
//                  or a <ViewTransition> that wraps the chrome
//   DS-MOTION-009  a page transition that scales, or blurs the new page (::view-transition-old/new of root, * or a class)
//   DS-MOTION-011  one literal view-transition name on every item of a .map()
//
// Each check reports one shape of the violation and stays quiet on anything it cannot read. A pass is
// not proof the rule is met. Known gaps are listed in references/hooks.md and pinned by tests in detect.test.mjs.

import { finding, isCssFile } from "./check-utils.mjs";
import { cssBlocks } from "./css-blocks.mjs";
import { openingTags } from "./jsx-tags.mjs";

const MAX_SCAN = 400_000; // a minified bundle is not worth reading
const MAX_KEYFRAMES = 5000; // a @keyframes block longer than this is not read

const VT_TAGS = ["ViewTransition", "React\\.ViewTransition"];

// ----- shared -----

/** The words of a name: `appHeader`, `app_header` and `app-header` all give ["app", "header"]. */
const words = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split(/[-_]+/).filter(Boolean);
const CHROME_WORDS = new Set(["header", "nav", "navbar", "navigation", "sidebar", "sidenav", "tabbar", "tabs", "topbar", "appbar", "toolbar", "menubar", "masthead", "rail"]);
const CHROME_PAIRS = new Set(["side bar", "tab bar", "top bar", "app bar", "tool bar", "menu bar", "bottom nav", "side nav", "top nav", "bottom tabs", "nav rail", "navigation rail"]);
// Words that may come before a chrome word and keep it chrome: site-header, app-sidebar, mobile-tab-bar. Any other word makes it a
// part of the content, such as card-header or product-nav.
const CHROME_PREFIXES = new Set(["site", "app", "global", "main", "primary", "top", "bottom", "side", "mobile", "desktop", "sticky", "fixed"]);

/** True when a view transition name reads as app chrome: `app-header`, `siteNav`, `tab-bar`, `bottom_nav`. Not `card-header`. */
export function isChromeName(name) {
  const w = words(name);
  for (let i = 0; i < w.length; i++) {
    const rest = w.slice(i).join(" ");
    if (CHROME_WORDS.has(rest) || CHROME_PAIRS.has(rest)) return true;
    if (!CHROME_PREFIXES.has(w[i])) return false;
  }
  return false;
}

/** Declarations of a flat CSS body: [{ prop, value, offset }], offset into the body. */
function declarations(body) {
  const out = [];
  const re = /([-\w]+)\s*:\s*([^;]*)/g;
  let m;
  while ((m = re.exec(body)) !== null) out.push({ prop: m[1].toLowerCase(), value: m[2].trim(), offset: m.index });
  return out;
}

/** Every ::view-transition-<part>(<arg>) in a selector list: [{ part, arg }]. */
function vtPseudos(selector) {
  const out = [];
  const re = /::view-transition-(group|image-pair|old|new)\(\s*([^)]*?)\s*\)/gi;
  let m;
  while ((m = re.exec(selector)) !== null) out.push({ part: m[1].toLowerCase(), arg: m[2] });
  return out;
}

/** The selectors of a list that are view transition pseudos, one entry per selector (a comma splits them). */
function vtSelectors(selector) {
  return selector.split(",").map((s) => vtPseudos(s)).filter((p) => p.length).map((p) => p[p.length - 1]);
}

// Keywords of the animation shorthand. Anything else that looks like a name is a @keyframes name.
const ANIMATION_KEYWORDS = new Set([
  "none", "ease", "ease-in", "ease-out", "ease-in-out", "linear", "step-start", "step-end", "infinite", "normal", "reverse",
  "alternate", "alternate-reverse", "forwards", "backwards", "both", "running", "paused", "initial", "inherit", "unset", "revert", "revert-layer",
]);

/** The @keyframes names an `animation` or `animation-name` value plays. Functions (var(), cubic-bezier()) are skipped. */
export function animationNames(prop, value) {
  const names = [];
  // Drop every function call with its name (var(--x), cubic-bezier(...), steps(4)), up to two levels deep.
  const flat = value.replace(/[-\w]*\((?:[^()]|\([^()]*\))*\)/g, " ");
  for (const layer of flat.split(",")) {
    for (const tok of layer.trim().split(/\s+/)) {
      if (!/^-?[A-Za-z_][\w-]*$/.test(tok) || ANIMATION_KEYWORDS.has(tok.toLowerCase())) continue;
      names.push(tok);
      if (prop === "animation") break; // the shorthand plays one name per layer
    }
  }
  return names;
}

/** Every @keyframes block of a CSS text: Map name -> body (the stops, braces included). Braces are paired once, so a file full of
 * blocks that never close costs one pass. A block that does not close, or is longer than MAX_KEYFRAMES, is skipped. */
function keyframesBodies(text) {
  const out = new Map();
  const re = /@(?:-\w+-)?keyframes\s+([-\w]+)\s*\{/g;
  let closeOf = null;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (closeOf === null) {
      closeOf = new Int32Array(text.length).fill(-1);
      const stack = [];
      for (let i = 0; i < text.length; i++) {
        if (text[i] === "{") stack.push(i);
        else if (text[i] === "}" && stack.length) closeOf[stack.pop()] = i;
      }
    }
    const open = m.index + m[0].length - 1;
    const end = closeOf[open];
    if (end === -1 || end - open > MAX_KEYFRAMES) continue;
    out.set(m[1], text.slice(open + 1, end));
  }
  return out;
}

// ----- DS-MOTION-008: chrome animated -----

/** The opening tag's own name attribute when it is a literal string, else null. */
function literalName(attrs) {
  const m = /(?<![\w$.-])name\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*(?:"([^"]*)"|'([^']*)'|`([^`$]*)`)\s*\})/.exec(attrs);
  return m ? m.slice(1).find((v) => v !== undefined) : null;
}

const ANIMATING_PROPS = /(?<![\w$-])(?:enter|exit|share|update)\s*=/;
const DEFAULT_NONE = /(?<![\w$-])default\s*=\s*(?:"none"|'none'|\{\s*["']none["']\s*\})/;
// Site-wide chrome components. A CardHeader, DialogHeader or PageHeader is content and moves with the page.
const CHROME_COMPONENTS = [
  "Header", "SiteHeader", "AppHeader", "GlobalHeader", "Masthead", "Navbar", "NavBar", "TopNav", "TopBar", "Topbar", "AppBar",
  "MainNav", "SiteNav", "Sidebar", "SideBar", "AppSidebar", "SideNav", "TabBar", "Tabbar", "BottomNav", "BottomTabs", "NavigationRail",
];
const CHROME_HTML = ["header", "nav"]; // read only in a layout or template file: inside a page, a <header> is often an article's

/** Pairs each opening tag with its close tag, nesting by name: [{ tag, close }], close = index of "</", or -1. */
function pairTags(text, tags) {
  const events = tags.filter((t) => !/\/\s*$/.test(t.attrs)).map((t) => ({ index: t.index, open: true, tag: t }));
  const close = /<\/(?:React\.)?ViewTransition\s*>/g;
  let m;
  while ((m = close.exec(text)) !== null) events.push({ index: m.index, open: false });
  events.sort((a, b) => a.index - b.index);
  const stack = [];
  const out = [];
  for (const ev of events) {
    if (ev.open) { const e = { tag: ev.tag, close: -1 }; stack.push(e); out.push(e); }
    else if (stack.length) stack.pop().close = ev.index;
  }
  return out.filter((e) => e.close !== -1);
}

export function chromeTransition({ content, lines, filePath }) {
  if (content.length > MAX_SCAN) return [];
  const findings = [];
  if (isCssFile(filePath)) {
    for (const block of cssBlocks(content)) {
      if (!/::view-transition-/i.test(block.selector)) continue;
      const chrome = vtSelectors(block.selector).filter((s) => !s.arg.startsWith(".") && s.arg !== "*" && s.arg !== "root" && isChromeName(s.arg));
      if (!chrome.length) continue;
      for (const d of declarations(block.body)) {
        // Only a value that plays a @keyframes name animates: none, unset or a bare duration does not.
        if ((d.prop === "animation" || d.prop === "animation-name") && animationNames(d.prop, d.value).length) {
          const names = [...new Set(chrome.map((s) => s.arg))].join(", ");
          findings.push(finding(content, lines, block.index + 1 + d.offset, `The chrome (${names}) is animated in a page transition (${d.prop}: ${d.value}). Header, nav, sidebar and tab bar stay still: set animation: none on its group and new snapshot, and display: none on its old snapshot.`));
          break;
        }
      }
    }
    return findings;
  }
  const base = String(filePath).split(/[\\/]/).pop();
  const shellFile = /^(?:layout|template)\.[jt]sx?$/i.test(base);
  const pairs = pairTags(content, openingTags(content, VT_TAGS));
  if (!pairs.length) return findings;
  // Every chrome tag in the file, once, in order. Each wrapper then looks up the first one inside it, so nested wrappers do not rescan.
  const chrome = openingTags(content, shellFile ? [...CHROME_COMPONENTS, ...CHROME_HTML] : CHROME_COMPONENTS);
  const firstAfter = (index) => {
    let lo = 0;
    let hi = chrome.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (chrome[mid].index <= index) lo = mid + 1; else hi = mid; }
    return chrome[lo];
  };
  for (const { tag, close } of pairs) {
    const name = literalName(tag.attrs);
    if (name && isChromeName(name)) continue; // a named ViewTransition around the chrome anchors it; the CSS check reads its animation
    if (DEFAULT_NONE.test(tag.attrs) && !ANIMATING_PROPS.test(tag.attrs)) continue; // animates nothing
    const inner = firstAfter(tag.index);
    if (!inner || inner.index >= close) continue;
    findings.push(finding(content, lines, tag.index, `This ${tag.name} wraps the chrome (<${inner.name}>), so the chrome moves with the page. Wrap only the page content, and keep the header, nav, sidebar and tab bar outside it.`));
  }
  return findings;
}

// ----- DS-MOTION-009: scale or blur on a page transition -----

/** True when the CSS text scales: a scale() or scale3d()/scaleX()/scaleY() other than 1, or a scale property other than 1 or none. */
export function scales(text) {
  const fn = /(?<![\w-])scale(?:3d|x|y|z)?\(\s*([^)]*)\)/gi;
  let m;
  while ((m = fn.exec(text)) !== null) {
    const nums = m[1].split(/[\s,]+/).filter(Boolean);
    if (nums.some((n) => !/^(?:1|1\.0*|100%)$/.test(n))) return true;
  }
  const prop = /(?<![\w-])scale\s*:\s*([^;}]+)/gi;
  while ((m = prop.exec(text)) !== null) {
    const v = m[1].trim().toLowerCase();
    if (v !== "none" && v.split(/\s+/).some((n) => !/^(?:1|1\.0*|100%)$/.test(n))) return true;
  }
  return false;
}

/** True when the CSS text blurs: a blur() with a radius above zero. */
export function blurs(text) {
  const re = /(?<![\w-])blur\(\s*([^)]*)\)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const v = m[1].trim();
    if (v === "" || /^0*\.?0*(?:px|rem|em)?$/i.test(v)) continue;
    return true;
  }
  return false;
}

/** The page-level snapshots a selector names: old or new of root, * or a class (the types a page wrapper animates). */
function pageSnapshots(selector, shared) {
  return vtSelectors(selector).filter((s) => (s.part === "old" || s.part === "new") && (s.arg === "root" || s.arg === "*" || (/^\.[\w-]+(?:\.[\w-]+)*$/.test(s.arg) && !shared.has(s.arg))));
}

/** Classes with a ::view-transition-group rule in the file. A group moves a shared element, so those classes are shared elements, not pages. */
function sharedClasses(blocks) {
  const out = new Set();
  for (const b of blocks) for (const s of vtSelectors(b.selector)) if (s.part === "group" && s.arg.startsWith(".")) out.add(s.arg);
  return out;
}

export function pageScaleBlur({ content, lines, filePath }) {
  if (content.length > MAX_SCAN || !isCssFile(filePath) || !/::view-transition-(?:old|new)/i.test(content)) return [];
  const keyframes = keyframesBodies(content);
  const blocks = cssBlocks(content).filter((b) => /::view-transition-/i.test(b.selector));
  const shared = sharedClasses(blocks);
  const findings = [];
  for (const block of blocks) {
    const snaps = pageSnapshots(block.selector, shared);
    if (!snaps.length) continue;
    const isNew = snaps.some((s) => s.part === "new");
    const what = (text) => (scales(text) ? "scales" : isNew && blurs(text) ? "blurs" : null);
    let hit = null;
    for (const d of declarations(block.body)) {
      if (d.prop === "animation" || d.prop === "animation-name") {
        for (const name of animationNames(d.prop, d.value)) {
          const body = keyframes.get(name);
          const w = body === undefined ? null : what(body);
          if (w) { hit = { offset: d.offset, message: `@keyframes ${name} ${w} the page` }; break; }
        }
      } else if (["transform", "scale", "filter"].includes(d.prop)) {
        const w = what(`${d.prop}: ${d.value}`);
        if (w) hit = { offset: d.offset, message: `${d.prop}: ${d.value} ${w} the page` };
      }
      if (hit) break;
    }
    if (hit) {
      const target = [...new Set(snaps.map((s) => `${s.part}(${s.arg})`))].join(", ");
      findings.push(finding(content, lines, block.index + 1 + hit.offset, `A page transition on ${target}: ${hit.message}. A page slides by --motion-distance-short and fades; it never scales, and the new page never blurs.`));
    }
  }
  return findings;
}

// ----- DS-MOTION-011: one literal name on every item of a list -----

/**
 * The [start, end] ranges of every `.map(` or `.flatMap(` call that closes, read in one pass. Strings are skipped: a ' or " string ends on
 * its own line (one with no partner on the line is an apostrophe in JSX text), and a template literal runs to its closing
 * backtick. A call that never closes is not a range.
 */
const MAP_CALL = /\.(?:map|flatMap)\s*(?:<[^()<>]*(?:<[^()<>]*>[^()<>]*)*>)?\s*$/; // .map(, .flatMap(, .map<JSX.Element>(

export function mapRanges(text) {
  const ranges = [];
  const stack = []; // index of each open "(", or -index-1 when it opens a .map call
  const n = text.length;
  for (let i = 0; i < n; i++) {
    const c = text[i];
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && text[j] !== c && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
      if (text[j] === c) i = j;
      continue;
    }
    if (c === "`") {
      let j = i + 1;
      while (j < n && text[j] !== "`") j += text[j] === "\\" ? 2 : 1;
      if (j >= n) break; // never closes: nothing after it is read
      i = j;
      continue;
    }
    if (c === "(") stack.push(MAP_CALL.test(text.slice(Math.max(0, i - 80), i)) ? -i - 1 : i);
    else if (c === ")" && stack.length) {
      const open = stack.pop();
      if (open < 0) ranges.push([-open - 1, i]);
    }
  }
  return ranges;
}

const KEYWORD_NAMES = new Set(["none", "auto", "match-element"]);
// A ternary's ?, &&, or an if. Not ?. or ??, not a TypeScript optional key (id?: string), not a ? at the end of JSX text (Why?</p>).
const CONDITION = /&&|(?<!\?)\?(?![.?:<])|\bif\s*\(/;

/**
 * The text from `from` to `to` that leads to `to`: read backwards, a bracket group that closes before `to` (a sibling such as
 * `{badge && <B />}` or a parameter list) is left out, and each bracket that opens around `to` is stepped through. Strings are not
 * told apart, so a bracket inside one counts.
 */
function ancestorText(text, from, to) {
  let out = "";
  let depth = 0;
  for (let i = to - 1; i >= from; i--) {
    const c = text[i];
    if (c === "}" || c === ")" || c === "]") { depth++; continue; }
    if (c === "{" || c === "(" || c === "[") {
      if (depth > 0 && --depth === 0) out = c + out; // a sibling group's own bracket stays, so `if (...)` still reads as `if (`
      continue;
    }
    if (depth === 0) out = c + out;
  }
  return out;
}
const CONDITION_WINDOW = 2000; // how far back from a name a condition is looked for

export function repeatedListName({ content, lines, filePath }) {
  if (content.length > MAX_SCAN || isCssFile(filePath)) return [];
  if (!/ViewTransition|viewTransitionName|view-transition-name/.test(content)) return [];
  const hits = [];
  for (const tag of openingTags(content, VT_TAGS)) {
    const name = literalName(tag.attrs);
    if (name !== null) hits.push({ index: tag.index, name });
  }
  let m;
  const styleRe = /(?<![\w$])viewTransitionName\s*:\s*(?:"([^"]*)"|'([^']*)'|`([^`$]*)`)/g;
  while ((m = styleRe.exec(content)) !== null) hits.push({ index: m.index, name: m.slice(1).find((v) => v !== undefined) });
  const twRe = /\[view-transition-name:([^\]\s"'`]+)\]/g;
  while ((m = twRe.exec(content)) !== null) if (!/[${}]|var\(/.test(m[1])) hits.push({ index: m.index, name: m[1] });
  const named = hits.filter((h) => h.name.trim() !== "" && !KEYWORD_NAMES.has(h.name.trim().toLowerCase()));
  if (!named.length) return [];
  // The innermost closed .map( call around each name, found in one sweep: names and calls sorted by start, open calls on a stack.
  const ranges = mapRanges(content).sort((a, b) => a[0] - b[0]);
  named.sort((a, b) => a.index - b.index);
  const open = [];
  let r = 0;
  const findings = [];
  for (const h of named) {
    // Parentheses nest, so two calls either nest or do not touch. A call that ended before the next one starts is dropped
    // before that one is pushed, which keeps every call on the stack inside the one below it.
    while (r < ranges.length && ranges[r][0] < h.index) {
      while (open.length && open[open.length - 1][1] < ranges[r][0]) open.pop();
      open.push(ranges[r++]);
    }
    while (open.length && open[open.length - 1][1] <= h.index) open.pop();
    if (!open.length) continue;
    const start = open[open.length - 1][0];
    // A name behind a condition in the callback (`item.id === active ? ... :`, `&&`, an if) is on one item, not all of them.
    if (CONDITION.test(ancestorText(content, Math.max(start, h.index - CONDITION_WINDOW), h.index))) continue;
    findings.push(finding(content, lines, h.index, `The view transition name "${h.name}" is set on every item of a .map(), so the names repeat and the browser skips the whole transition. Build each name from the item's id (\`${h.name}-\${item.id}\`) or use match-element.`));
  }
  return findings;
}
