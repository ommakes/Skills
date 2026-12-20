// Regex-level checks for four resizable panel rules (references/resizable-panels.md). No parser, no dependency, same as registry.mjs.
//   DS-SPLIT-002  a resizable panel with no minimum size
//   DS-SPLIT-005  a divider with no accessible name, or a hand-rolled drag handle that is not a keyboard-usable separator
//   DS-SPLIT-006  a resizable panel group that never saves or restores its layout
//   DS-SPLIT-007  a CSS transition on the size of a resizable panel
//
// The library parts are shadcn's ResizablePanelGroup, ResizablePanel and ResizableHandle, plus the parts imported from
// react-resizable-panels in the same file (Group, Panel and Separator in version 4; PanelGroup and PanelResizeHandle in
// earlier versions), under whatever local name the import gives them. A tag that spreads props ({...props}) may get the
// missing attribute from the spread, so it is not read. Each check stays quiet on anything it cannot read, and a pass is
// not proof the rule is met. Known gaps are listed in references/hooks.md and pinned by tests in detect.test.mjs.

import { finding, isCssFile, uncomment } from "./check-utils.mjs";
import { cssBlocks } from "./css-blocks.mjs";
import { openingTags } from "./jsx-tags.mjs";

const MAX_SCAN = 400_000; // a minified bundle is not worth reading

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True when the attribute text sets `name` (`minSize=`, `aria-label =`), not a longer name that ends in it (`data-minSize=`). */
const hasAttr = (attrs, name) => new RegExp(`(?<![\\w$.:-])${escape(name)}\\s*=`).test(attrs);
const hasSpread = (attrs) => /\{\s*\.\.\./.test(attrs);

const LIBRARY = "react-resizable-panels";
const PARTS = {
  group: new Set(["Group", "PanelGroup"]),
  panel: new Set(["Panel"]),
  handle: new Set(["Separator", "PanelResizeHandle"]),
};
const SHADCN = { group: ["ResizablePanelGroup"], panel: ["ResizablePanel"], handle: ["ResizableHandle"] };

/**
 * The tag names, as regex alternatives, for each library part in this file: the shadcn names always, and the
 * react-resizable-panels parts by the local name of their import (`Panel as SplitPane` is SplitPane), or as
 * `NS.Panel` after `import * as NS`.
 */
export function partNames(content) {
  const names = { group: SHADCN.group.map(escape), panel: SHADCN.panel.map(escape), handle: SHADCN.handle.map(escape) };
  const from = `from\\s*["']${escape(LIBRARY)}["']`;
  const named = new RegExp(`import\\s+(?:type\\s+)?(?:[\\w$]+\\s*,\\s*)?\\{([^}]*)\\}\\s*${from}`, "g");
  let m;
  while ((m = named.exec(content)) !== null) {
    for (const part of m[1].split(",")) {
      const [imported, local = imported] = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/).map((x) => x.trim());
      if (!/^[A-Za-z_$][\w$]*$/.test(local)) continue;
      for (const [kind, set] of Object.entries(PARTS)) if (set.has(imported)) names[kind].push(escape(local));
    }
  }
  const ns = new RegExp(`import\\s+\\*\\s+as\\s+([A-Za-z_$][\\w$]*)\\s+${from}`, "g");
  while ((m = ns.exec(content)) !== null) {
    for (const [kind, set] of Object.entries(PARTS)) for (const p of set) names[kind].push(`${escape(m[1])}\\.${p}`);
  }
  return names;
}

/** The text a check reads: comments blanked, and nothing at all from a file too big to be source. */
function readable(content, filePath) {
  if (typeof content !== "string" || content.length > MAX_SCAN) return null;
  return uncomment(content, filePath);
}

// ----- DS-SPLIT-002 -----

/** A library panel with no minSize can be dragged down to nothing. */
export function panelWithoutMin({ content, lines, filePath }) {
  const text = readable(content, filePath);
  if (text === null || isCssFile(filePath)) return [];
  const findings = [];
  for (const t of openingTags(text, partNames(text).panel)) {
    if (hasSpread(t.attrs) || hasAttr(t.attrs, "minSize")) continue;
    findings.push(finding(content, lines, t.index, `<${t.name}> has no minSize, so a drag can squeeze it to nothing (DS-SPLIT-002).`));
  }
  return findings;
}

// ----- DS-SPLIT-005 -----

const ROLE_SEPARATOR = /(?<![\w$.:-])role\s*=\s*(?:"separator"|'separator'|\{\s*["'`]separator["'`]\s*\})/;
const RESIZE_CURSOR = /(?<![\w-])cursor-(?:col|row|ew|ns)-resize(?![\w-])|\bcursor\s*:\s*["'`]?(?:col|row|ew|ns)-resize\b/;
const DRAG_START = /(?<![\w$.:-])on(?:PointerDown|MouseDown|TouchStart)(?:Capture)?\s*=/;

/**
 * A library divider with no name, and a divider built by hand that a keyboard or screen reader cannot use. A hand-built
 * divider is a tag with a resize cursor and a pointer-down handler, or a focusable separator (role="separator" with a
 * tabIndex). It needs the separator role, a tabIndex, aria-valuenow, a key handler and a name.
 */
export function dividerAccess({ content, lines, filePath }) {
  const text = readable(content, filePath);
  if (text === null || isCssFile(filePath)) return [];
  const findings = [];
  const handles = partNames(text).handle;
  const handleAt = new Set();
  for (const t of openingTags(text, handles)) {
    handleAt.add(t.index);
    if (hasSpread(t.attrs) || hasAttr(t.attrs, "aria-label") || hasAttr(t.attrs, "aria-labelledby")) continue;
    findings.push(finding(content, lines, t.index, `<${t.name}> has no aria-label or aria-labelledby, so a screen reader cannot say what it resizes (DS-SPLIT-005).`));
  }
  for (const t of openingTags(text, ["[A-Za-z][\\w.]*"])) {
    if (handleAt.has(t.index) || hasSpread(t.attrs)) continue;
    const role = ROLE_SEPARATOR.test(t.attrs);
    const focusable = hasAttr(t.attrs, "tabIndex") || hasAttr(t.attrs, "tabindex");
    const dragged = RESIZE_CURSOR.test(t.attrs) && DRAG_START.test(t.attrs);
    if (!dragged && !(role && focusable)) continue;
    const missing = [];
    if (!role) missing.push('role="separator"');
    if (!focusable) missing.push("tabIndex");
    if (!hasAttr(t.attrs, "aria-valuenow")) missing.push("aria-valuenow");
    if (!hasAttr(t.attrs, "onKeyDown")) missing.push("an onKeyDown for the arrow keys, Home and End");
    if (!hasAttr(t.attrs, "aria-label") && !hasAttr(t.attrs, "aria-labelledby")) missing.push("a name (aria-label)");
    if (!missing.length) continue;
    const what = dragged ? "A drag handle" : "A focusable separator";
    findings.push(finding(content, lines, t.index, `${what} (<${t.name}>) is missing ${missing.join(", ")}, so the keyboard or a screen reader cannot use it (DS-SPLIT-005).`));
  }
  return findings;
}

// ----- DS-SPLIT-006 -----

const SAVES = ["defaultLayout", "onLayoutChanged", "onLayoutChange", "onLayout", "autoSaveId", "storage"];

/** A library group that neither restores a saved layout nor reports one to save. */
export function groupWithoutSave({ content, lines, filePath }) {
  const text = readable(content, filePath);
  if (text === null || isCssFile(filePath)) return [];
  const findings = [];
  for (const t of openingTags(text, partNames(text).group)) {
    if (hasSpread(t.attrs) || SAVES.some((a) => hasAttr(t.attrs, a))) continue;
    findings.push(finding(content, lines, t.index, `<${t.name}> never saves or restores its sizes, so a reload loses the layout. Pass defaultLayout and onLayoutChanged (DS-SPLIT-006).`));
  }
  return findings;
}

// ----- DS-SPLIT-007 -----

// The properties a panel's size is written to. "all" covers them.
const SIZE_PROPS = new Set(["all", "width", "height", "flex", "flex-grow", "flex-basis", "min-width", "max-width", "min-height", "max-height", "inline-size", "block-size"]);
const NOT_A_PROPERTY = new Set([
  "ease", "ease-in", "ease-out", "ease-in-out", "linear", "step-start", "step-end", "allow-discrete", "normal",
  "initial", "inherit", "unset", "revert", "revert-layer",
]);

/** Split a value on the commas that are not inside parentheses: `opacity 1s cubic-bezier(0, 0, 1, 1), width 1s` is two layers. */
function topLevelLayers(value) {
  const layers = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (c === "," && depth === 0) { layers.push(value.slice(start, i)); start = i + 1; }
  }
  layers.push(value.slice(start));
  return layers;
}

/**
 * The size properties a `transition` or `transition-property` value animates. A shorthand layer with no property
 * animates all of them. A layer built from var() is not read: its property is unknown.
 */
export function sizeTransitions(prop, value) {
  const out = [];
  for (const layer of topLevelLayers(value)) {
    if (/var\(/i.test(layer)) continue;
    const flat = layer.replace(/[-\w]*\((?:[^()]|\([^()]*\))*\)/g, " ").trim().toLowerCase();
    if (!flat || flat === "none") continue;
    const words = flat.split(/\s+/).filter((w) => /^-?[a-z][a-z-]*$/.test(w) && !NOT_A_PROPERTY.has(w));
    const p = prop === "transition-property" ? flat.split(/\s+/)[0] : words[0] ?? "all";
    if (SIZE_PROPS.has(p)) out.push(p);
  }
  return out;
}

// Tailwind classes that animate a panel's size: transition-all, and transition-[...] with a size property in it.
// A class behind a data-, group-data- or aria- variant is read as scoped to a state the code sets, and is not flagged.
const TW_TRANSITION = /(?<![\w-])((?:[\w-]+(?:-\[[^\]\s]*\])?:)*)(transition-all|transition-\[([^\]\s]+)\])(?![\w-])/g;
const STYLE_TRANSITION = /(?<![\w$.-])transition(Property)?\s*:\s*(["'`])([^"'`]*)\2/g;

// A CSS selector compound that is a resizable panel: [data-panel], [data-panel-id=...], [data-slot="resizable-panel"],
// or a class named resizable-panel.
const PANEL_SELECTOR = /\[\s*data-panel(?:-id)?\s*(?:[~|^$*]?=[^\]]*)?\]|\[\s*data-slot\s*=\s*["']?resizable-panel["']?\s*\]|\.resizable-panel(?![\w-])/;

function cssPanelTransitions(text, content, lines) {
  const findings = [];
  for (const b of cssBlocks(text)) {
    const selector = b.selector.replace(/^[\s\S]*[;}]/, "");
    const targets = selector.split(",").some((sel) => {
      const last = sel.trim().split(/\s*[>+~]\s*|\s+/).pop() ?? "";
      // A pseudo-element (::before) is not the panel, and its size is not the one the drag writes.
      if (!PANEL_SELECTOR.test(last) || last.includes("::")) return false;
      // A second attribute or class on the same element reads as a state that the code sets for one move.
      return !/[.[]/.test(last.replace(PANEL_SELECTOR, ""));
    });
    if (!targets) continue;
    const re = /(?:^|;)\s*(transition(?:-property)?)\s*:\s*([^;]*)/gi;
    let m;
    while ((m = re.exec(b.body)) !== null) {
      const props = sizeTransitions(m[1].toLowerCase(), m[2]);
      if (!props.length) continue;
      const at = b.index + 1 + m.index + m[0].indexOf(m[1]);
      findings.push(finding(content, lines, at, `A transition on ${props.join(", ")} of a resizable panel makes the drag lag behind the pointer (DS-SPLIT-007).`));
    }
  }
  return findings;
}

/** A CSS transition on the size of a resizable panel: in a stylesheet, or in the className or style of a library panel. */
export function panelSizeTransition({ content, lines, filePath }) {
  const text = readable(content, filePath);
  if (text === null) return [];
  if (isCssFile(filePath)) return cssPanelTransitions(text, content, lines);
  const findings = [];
  for (const t of openingTags(text, partNames(text).panel)) {
    const base = t.index + 1 + t.name.length;
    let m;
    TW_TRANSITION.lastIndex = 0;
    while ((m = TW_TRANSITION.exec(t.attrs)) !== null) {
      if (/(?:^|:)(?:group-|peer-)?(?:data|aria)-/.test(m[1])) continue;
      if (m[3] !== undefined && !m[3].split(",").some((p) => SIZE_PROPS.has(p.replace(/_/g, "-").toLowerCase()))) continue;
      findings.push(finding(content, lines, base + m.index, `${m[2]} on <${t.name}> makes the drag lag behind the pointer (DS-SPLIT-007).`));
    }
    STYLE_TRANSITION.lastIndex = 0;
    while ((m = STYLE_TRANSITION.exec(t.attrs)) !== null) {
      const props = sizeTransitions(m[1] ? "transition-property" : "transition", m[3]);
      if (props.length) findings.push(finding(content, lines, base + m.index, `A transition on ${props.join(", ")} of <${t.name}> makes the drag lag behind the pointer (DS-SPLIT-007).`));
    }
  }
  return findings;
}
