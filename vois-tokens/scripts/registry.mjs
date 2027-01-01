// Deterministic, regex/string-level checks for the mechanically-verifiable
// subset of vois-tokens' [DS-*] rules. No parser dependency by design — see
// vois-tokens/references/hooks.md for which rules are intentionally NOT here
// (they require AST/layout/contrast computation and stay LLM-judgment-only).
//
// Note on `severity` below: this is a narrower, detector-specific vocabulary
// ("quality" | "slop") that only exists to decide hook-blocking behavior for
// the DS-* rules covered here. It's a different axis from the `severity`
// ("required"/"recommended"/"preferred") and `enforcement`
// ("blocking"/"advisory") fields on every rule in ../data/vois-rules.json —
// that pair is the corpus-wide, normative-weight signal; this one is
// "how confident is a regex check, and should Cursor deny the edit."
// `enforcement: "blocking"` in vois-rules.json is set on exactly the two
// rules marked "blockable" here (DS-TAILWIND-004, DS-ANIMATION-005) — the
// two vocabularies agree on those, they just answer different questions.

import { BASE_PARAMS, limitNote } from "./team-overrides.mjs";
import { lineAt } from "./check-utils.mjs";
import { openingTags } from "./jsx-tags.mjs";
import { cssBlocks } from "./css-blocks.mjs";
import { rawColumnCount, rawGridGutter, rawPanelWidth } from "./grid-checks.mjs";
import { rawShadow, dockedShadow } from "./elevation-checks.mjs";
import { footerButtons, nestedModal } from "./overlay-checks.mjs";
import { missingWebkitTwin, literalGlassBlur, animatedGlassBlur } from "./glass-checks.mjs";
import { paletteRefs } from "./token-layer-checks.mjs";
import { chromeTransition, pageScaleBlur, repeatedListName } from "./page-transition-checks.mjs";
import { panelWithoutMin, dividerAccess, groupWithoutSave, panelSizeTransition } from "./resizable-checks.mjs";
import { todayFromIso, dateOnlyParse, calendarMath, placeholderOnlyFormat } from "./date-checks.mjs";
import { restyledComponent } from "./override-checks.mjs";
import { zoomBlocked, fluidTypeZoom, hoverOnlyReveal, containerSetup } from "./responsive-checks.mjs";

export { cssBlocks };

const CSS_EXT = [".css", ".scss"];
const CODE_EXT = [".tsx", ".jsx", ".ts", ".js"];
const ALL_EXT = [...CSS_EXT, ...CODE_EXT];

// Basename of the one file allowed to DEFINE literal motion values (see DS-MOTION-001). Only scanned extensions appear here.
const MOTION_TOKEN_FILE = /^_?motion-tokens\.(css|scss|ts|js)$/i;

const TAILWIND_COLORS = [
  "slate", "gray", "zinc", "neutral", "stone", "red", "orange", "amber",
  "yellow", "lime", "green", "emerald", "teal", "cyan", "sky", "blue",
  "indigo", "violet", "purple", "fuchsia", "pink", "rose",
];
const TAILWIND_COLOR_PREFIXES = [
  "bg", "text", "border", "ring", "fill", "stroke", "from", "via", "to",
  "outline", "divide", "accent", "caret", "decoration", "shadow",
];


function snippetAt(lines, lineNo) {
  return (lines[lineNo - 1] || "").trim().slice(0, 160);
}

/** Run `pattern` (must be a `g` regex) over content, yielding one finding per match. */
function scanRegex(content, lines, pattern, message) {
  const findings = [];
  let match;
  const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g");
  while ((match = re.exec(content)) !== null) {
    const line = lineAt(content, match.index);
    findings.push({
      line,
      snippet: snippetAt(lines, line),
      message: typeof message === "function" ? message(match) : message,
    });
    if (match[0] === "") re.lastIndex++; // avoid infinite loop on zero-width matches
  }
  return findings;
}


/** Local names of everything imported from lucide-react, so `X as CloseIcon` is found as CloseIcon. */
function lucideNames(content) {
  const names = [];
  const importRe = /import\s+(?:type\s+)?(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*["']lucide-react["']/g;
  let m;
  while ((m = importRe.exec(content)) !== null) {
    for (const part of m[1].split(",")) {
      const local = part.trim().split(/\s+as\s+/).pop();
      if (/^[A-Z]\w*$/.test(local)) names.push(local);
    }
  }
  // import * as L from "lucide-react" is read as <L.Check>. Deep imports (lucide-react/dist/...) are not read.
  const nsRe = /import\s+\*\s+as\s+([A-Za-z_]\w*)\s+from\s*["']lucide-react["']/g;
  while ((m = nsRe.exec(content)) !== null) names.push(`${m[1]}\\.[A-Z]\\w*`);
  return [...new Set(names)];
}

/** The inside of the object literal whose "{" is at `open`, or null if it never closes. Braces in strings are skipped. */
function objectBody(content, open) {
  let depth = 0;
  let quote = null;
  const limit = Math.min(content.length, open + 2000);
  for (let i = open; i < limit; i++) {
    const c = content[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return content.slice(open + 1, i);
  }
  return null;
}

/** `key: number` at the top level of an object body, ignoring nested objects, or null. */
function topLevelNumber(body, key) {
  let flat = "";
  let depth = 0;
  for (const c of body) {
    if (c === "{" || c === "[" || c === "(") { depth++; flat += " "; }
    else if (c === "}" || c === "]" || c === ")") { depth = Math.max(0, depth - 1); flat += " "; }
    else flat += depth === 0 ? c : " ";
  }
  const m = new RegExp(`(?<![\\w$.])${key}\\s*:\\s*(\\d*\\.?\\d+)(?![\\w.])`).exec(flat);
  return m ? Number(m[1]) : null;
}

// At-rules whose block holds style rules, so they add no nesting of their own.
const TRANSPARENT_AT_RULES = /^@(?:media|supports|layer|container|scope|document|include|mixin|at-root|if|else|each|for|while|function)\b/i;
// At-rules whose block is not a selector hierarchy (keyframe stops, font descriptors).
const OPAQUE_AT_RULES = /^@(?:-\w+-)?(?:keyframes|font-face|property|page|counter-style|font-feature-values|font-palette-values|view-transition|position-try)\b/i;

/**
 * Every style rule in a CSS or SCSS file with its nesting depth: a top-level rule is 1, a rule inside
 * it is 2. Comments and strings are skipped and SCSS #{...} interpolation is not read as a block.
 * Blocks of @media and similar add nothing; keyframe stops and property blocks are skipped.
 */
function styleRuleDepths(content, scss = true) {
  const out = [];
  const stack = []; // "rule" | "transparent" | "opaque"
  let depth = 0;
  let opaque = 0;
  let preludeStart = 0;
  let i = 0;
  const n = content.length;
  const reset = (at) => { preludeStart = at; };
  while (i < n) {
    const c = content[i];
    const next = content[i + 1];
    if (c === "/" && next === "*") {
      const e = content.indexOf("*/", i + 2);
      const end = e === -1 ? n : e + 2;
      if (content.slice(preludeStart, i).trim() === "") preludeStart = end; // a comment before a rule is not part of its selector
      i = end; continue;
    }
    // // starts a comment in SCSS only, and not inside a URL: url(//cdn.test/a.png), https://
    if (scss && c === "/" && next === "/" && content[i - 1] !== ":" && content[i - 1] !== "(") {
      const e = content.indexOf("\n", i);
      const end = e === -1 ? n : e;
      if (content.slice(preludeStart, i).trim() === "") preludeStart = end;
      i = end; continue;
    }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && content[j] !== c && content[j] !== "\n") j += content[j] === "\\" ? 2 : 1; i = j + 1; continue; }
    if (c === "#" && next === "{") { let d = 1, j = i + 2; while (j < n && d > 0) { if (content[j] === "{") d++; else if (content[j] === "}") d--; j++; } i = j; continue; }
    if (c === ";") { reset(i + 1); i++; continue; }
    if (c === "{") {
      const prelude = content.slice(preludeStart, i).replace(/\s+/g, " ").trim();
      if (opaque > 0) { stack.push("opaque"); opaque++; }
      else if (prelude.startsWith("@")) {
        if (OPAQUE_AT_RULES.test(prelude)) { stack.push("opaque"); opaque++; }
        else stack.push("transparent");
      } else if (prelude === "" || /:$/.test(prelude)) {
        // SCSS property nesting ("font: {") or a stray block: not a selector
        stack.push("opaque"); opaque++;
      } else {
        depth++;
        stack.push("rule");
        out.push({ depth, index: preludeStart + (content.slice(preludeStart, i).search(/\S/) || 0), selector: prelude });
      }
      reset(i + 1); i++; continue;
    }
    if (c === "}") {
      const closed = stack.pop();
      if (closed === "rule") depth = Math.max(0, depth - 1);
      else if (closed === "opaque") opaque = Math.max(0, opaque - 1);
      reset(i + 1); i++; continue;
    }
    i++;
  }
  return out;
}

export const RULES = [
  {
    id: "DS-COLOR-001",
    title: "Hardcoded hex color",
    severity: "quality", // advisory-only — overlaps with the token-drift MCP's job, see hooks.md
    extensions: ALL_EXT,
    fixHint: "Use a color token (e.g. var(--color-*) or the Tailwind token class) instead of a literal hex value.",
    check({ content, lines }) {
      const findings = [];
      // An attribute selector such as [stroke='#ccc'] looks for a color, it doesn't set one. shadcn's chart.tsx finds
      // Recharts' own grays that way, to put a token over them. Blanked at the same length, so lines still match.
      const code = content.replace(/(\[[\w-]+[~|^$*]?=(\\?["']?))(#[0-9a-fA-F]{3,8})(?=\2(?: ?[is])?\])/g, (all, before, quote, hex) => before + " ".repeat(hex.length));
      for (const raw of scanRegex(code, lines, /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/, "Hardcoded hex color — use a color token.")) {
        // Skip token *definitions* themselves (custom property declarations: --color-x: #fff;)
        if (/^\s*--[\w-]+\s*:/.test(lines[raw.line - 1] || "")) continue;
        findings.push(raw);
      }
      return findings;
    },
  },
  {
    id: "DS-COLOR-002",
    title: "Raw Tailwind palette utility",
    severity: "quality", // advisory-only — overlaps with the token-drift MCP's job, see hooks.md
    extensions: CODE_EXT,
    fixHint: "Use the workspace's semantic token class instead of a raw Tailwind palette color.",
    check({ content, lines }) {
      const pattern = new RegExp(
        `\\b(?:${TAILWIND_COLOR_PREFIXES.join("|")})-(?:${TAILWIND_COLORS.join("|")})-(?:50|100|150|200|250|300|350|400|450|500|550|600|650|700|750|800|850|900|950)\\b`,
        "g"
      );
      return scanRegex(content, lines, pattern, (m) => `Raw Tailwind palette class "${m[0]}" — use a semantic token class.`);
    },
  },
  {
    id: "DS-TOKEN-001",
    title: "Global palette step used directly",
    severity: "quality", // advisory: a brand may alias a step on purpose, and the hook never blocks on it
    extensions: ALL_EXT,
    fixHint: "Use the System or Component token that aliases the step (--text-primary, --action-primary-resting), or alias it in a token file.",
    check: paletteRefs,
  },
  {
    id: "DS-A11Y-003",
    title: "outline removed without focus-visible replacement",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Pair outline:none / outline-none with a :focus-visible style, or don't remove the outline.",
    check({ content, lines, filePath }) {
      const findings = [];
      const sheet = /\.s?css$/i.test(filePath || "");
      let sheetText = null; // the stylesheet's blocks, with comments blanked, read once
      const re = /(outline:\s*none\b)|\boutline-none\b/g;
      let m;
      while ((m = re.exec(content)) !== null) {
        const line = lineAt(content, m.index);
        const nearby = lines.slice(Math.max(0, line - 4), Math.min(lines.length, line + 3)).join("\n");
        if (/focus-visible/.test(nearby)) continue;
        // In a stylesheet the replacement is usually the next rule for the same selector, more than three lines away.
        if (sheet && m[1]) {
          if (!sheetText) {
            const text = blankComments(content, /\.scss$/i.test(filePath));
            sheetText = { rules: styleRules(text) };
          }
          if (focusVisibleCovers(sheetText, m.index)) continue;
        }
        findings.push({ line, snippet: snippetAt(lines, line), message: "outline removed — no nearby focus-visible replacement found." });
      }
      return findings;
    },
  },
  {
    id: "DS-A11Y-010",
    title: "<img> missing alt",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Add an alt attribute (alt=\"\" is valid for purely decorative images).",
    check({ content, lines }) {
      // One opening tag at a time, so an alt on another line (or on another <img>) is read for the right tag.
      // A prop spread ({...props}) can carry alt; the detector cannot see inside it, so the tag is not flagged.
      const findings = [];
      const read = new Set();
      for (const tag of openingTags(content, ["img"])) {
        read.add(tag.index);
        const { flat, spread } = readAttrs(tag.attrs);
        if (spread) continue;
        const m = /(?<![\w$-])alt\s*=\s*/.exec(flat);
        // alt="" is valid (decorative). alt={undefined}, alt={null} and a bare alt are no text.
        if (m && !/^\{\s*(?:undefined|null)\s*\}/.test(tag.attrs.slice(m.index + m[0].length))) continue;
        const line = lineAt(content, tag.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: "img tag missing alt attribute." });
      }
      // A tag the scanner cannot read (over 3000 characters, such as an inline data: URI, or one that never closes) gets the old line check.
      const start = /<img(?=[\s/>])/g;
      let m;
      while ((m = start.exec(content)) !== null) {
        if (read.has(m.index)) continue;
        const line = lineAt(content, m.index);
        if (/(?<![\w$-])alt\s*=/.test(lines[line - 1] || "")) continue;
        findings.push({ line, snippet: snippetAt(lines, line), message: "img tag missing alt attribute." });
      }
      findings.sort((a, b) => a.line - b.line);
      return findings;
    },
  },
  {
    id: "DS-A11Y-012",
    title: "Consecutive <br> used for spacing",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Use gap/margin tokens instead of stacked <br> tags.",
    check({ content, lines }) {
      return scanRegex(content, lines, /(?:<br\s*\/?>\s*){2,}/, "Consecutive <br> tags — use spacing tokens instead.");
    },
  },
  {
    id: "DS-SPACING-001",
    title: "Arbitrary spacing value off the 4/8 scale",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Round to the nearest value on the 4/8 spacing scale, or flag as a missing token.",
    check({ content, lines, params = BASE_PARAMS }) {
      // A team may require 8 only. The base accepts anything divisible by 4 (which includes every multiple of 8).
      const divisor = Math.min(...params.get("DS-SPACING-001", "spacing_divisors"));
      const note = limitNote(params, "DS-SPACING-001", "spacing_divisors");
      const pattern = /\b(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-\[(\d+(?:\.\d+)?)px\]/g;
      const findings = [];
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const px = parseFloat(match[1]);
        if (px % divisor !== 0) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `Arbitrary value "${match[0]}" is not divisible by ${divisor}.${note}` });
        }
      }
      // StyleX: bare numeric (or quoted "Npx") spacing property values in a stylex.create() object.
      const stylexPattern = /\b(padding|margin|gap|rowGap|columnGap|paddingTop|paddingRight|paddingBottom|paddingLeft|paddingInline|paddingBlock|paddingInlineStart|paddingInlineEnd|marginTop|marginRight|marginBottom|marginLeft|marginInline|marginBlock|marginInlineStart|marginInlineEnd)\s*:\s*["']?(\d+(?:\.\d+)?)(?:px)?["']?\s*[,}]/g;
      while ((match = stylexPattern.exec(content)) !== null) {
        const val = parseFloat(match[2]);
        // A number under 1 is a ratio (React Flow's fitViewOptions padding: 0.2), not a length on the scale.
        if (val > 0 && val < 1) continue;
        if (val % divisor !== 0) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `Arbitrary value "${match[1]}: ${match[2]}" is not divisible by ${divisor}.${note}` });
        }
      }
      return findings;
    },
  },
  {
    id: "DS-TAILWIND-004",
    title: "!important usage",
    severity: "slop", // unambiguous — safe to block in Cursor
    extensions: ALL_EXT,
    fixHint: "Remove !important. If you must override, document why and scope it explicitly.",
    check({ content, lines }) {
      return scanRegex(content, lines, /!important\b/, "!important usage — should be rare and explicitly justified.");
    },
  },
  {
    id: "DS-TAILWIND-005",
    title: "transition: all / transition-all",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "List transitioned properties explicitly instead of transitioning all of them.",
    check({ content, lines }) {
      // Tailwind's transition-all / hand-authored CSS transition(-property): all, and StyleX's
      // camelCase transitionProperty: "all" — one rule, checked across both engines' syntax.
      return scanRegex(content, lines, /\btransition-all\b|transition(?:-property)?:\s*all\b|transitionProperty:\s*["']all["']/, "Transitioning \"all\" — list properties explicitly.");
    },
  },
  {
    id: "DS-ANIMATION-001",
    title: "Animation duration over 300ms",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Keep UI animations under 300ms (large elements up to 500ms).",
    check({ content, lines, params = BASE_PARAMS }) {
      const findings = [];
      const standard = params.get("DS-ANIMATION-001", "max_duration_ms");
      // The large-element ceiling can never sit below the standard one.
      const ceiling = Math.max(params.get("DS-ANIMATION-002", "max_duration_ms"), standard);
      const standardNote = limitNote(params, "DS-ANIMATION-001", "max_duration_ms");
      const ceilingNote = limitNote(params, "DS-ANIMATION-002", "max_duration_ms");
      // The ceiling note names a team only when a team set the ceiling in force.
      const ceilingCredit = ceilingNote || (ceiling === standard ? standardNote : "");
      // Tailwind, CSS and StyleX spellings, in ms or s: duration-300, duration-[0.6s], transition-duration: 300ms, transitionDuration: "0.3s".
      const durationPattern = /\bduration-\[(\d*\.?\d+)(ms|s)\]|\bduration-(\d{3,4})\b|transition-duration:\s*(\d*\.?\d+)(ms|s)\b|transitionDuration:\s*["'](\d*\.?\d+)(ms|s)["']/g;
      let match;
      while ((match = durationPattern.exec(content)) !== null) {
        const [num, unit] = match[3] !== undefined ? [match[3], "ms"] : match[1] !== undefined ? [match[1], match[2]] : match[4] !== undefined ? [match[4], match[5]] : [match[6], match[7]];
        const ms = Math.round(Number(num) * (unit === "s" ? 1000 : 1));
        const line = lineAt(content, match.index);
        if (ms > ceiling) {
          findings.push({ line, snippet: snippetAt(lines, line), message: `Duration ${ms}ms exceeds the ${ceiling}ms ceiling (${standard}ms for most UI).${ceilingCredit}` });
        } else if (ms > standard) {
          findings.push({ line, snippet: snippetAt(lines, line), message: `Duration ${ms}ms exceeds ${standard}ms — only acceptable for large elements.${standardNote}` });
        }
      }
      return findings;
    },
  },
  {
    id: "DS-ANIMATION-004",
    title: "Animation present without prefers-reduced-motion handling",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Add a prefers-reduced-motion branch: nothing moves, and anything that would have moved crossfades in place over --motion-duration-fast.",
    check({ content }) {
      // `animate-[spin_1s_linear_infinite]` (an arbitrary animation) counts as animation; `animate-none`
      // switches animation off, so on its own it does not.
      const hasAnimation = /@keyframes|\banimate-(?!none\b)(?:\[|[\w-])|\bmotion\.[A-Za-z]+|from\s+["']motion\/react["']|from\s+["']framer-motion["']|transition(?:-[\w]+)?:/.test(content);
      // Tailwind's motion-reduce: and motion-safe: variants compile to the prefers-reduced-motion query.
      // Motion's useReducedMotion() hook counts when it is called (importing it does not), and so does a MotionConfig set to reducedMotion="user" or "always".
      const hasReducedMotion = /prefers-reduced-motion|\bmotion-(?:reduce|safe):|(?<![\w$])(?<!\bfunction\s+)useReducedMotion\s*\(/.test(content) || motionConfigReduces(content);
      if (hasAnimation && !hasReducedMotion) {
        return [{ line: 1, snippet: "(file-level)", message: "File uses animation/transitions but has no prefers-reduced-motion handling anywhere in it." }];
      }
      return [];
    },
  },
  {
    id: "DS-ANIMATION-005",
    title: "Animating from scale(0), or from below the start floor",
    severity: "slop", // unambiguous — safe to block in Cursor
    extensions: ALL_EXT,
    fixHint: "Start an enter animation at scale 0.9 or higher, never from 0.",
    check({ content, lines, params = BASE_PARAMS }) {
      // scale(0) stays the blocking check. The findings below it are the rest of the rule ("start at 0.9 or higher"), so they are quality only.
      // The left boundary keeps xscale: 0, rescale(0), d3.scale(0) and --icon-scale: 0 out of a blocking rule.
      const findings = scanRegex(content, lines, /(?<![\w$.-])scale\(\s*0\s*\)|(?<![\w$.-])scale:\s*0\b(?!\.\d)/, "Animating from scale(0) — start from a small non-zero scale instead.");
      const floor = params.get("DS-ANIMATION-005", "min_start_scale");
      const note = limitNote(params, "DS-ANIMATION-005", "min_start_scale");
      // scale 0 is the blocking check's job where it reads it (CSS and motion). The Tailwind spellings below it does not read, so zero counts there.
      const low = (start, label, at, { zero = false } = {}) => {
        if (!(start < floor && (zero ? start >= 0 : start > 0))) return;
        const line = lineAt(content, at);
        findings.push({ line, snippet: snippetAt(lines, line), severity: "quality", message: `${label} starts at scale ${start}, below the ${floor} floor.${note}` });
      };
      let match;
      // The icon-swap recipe (DS-SURFACE-014) starts at scale 0.25 with a blur on purpose, so a start that also blurs is left alone.
      // motion / framer-motion: initial={{ scale: 0.5 }}, or a variant object { hidden: { scale: 0.5 } }. The object is read whole, so a nested transition: { ... } before scale does not hide it.
      const motionStart = /\b(?:initial|hidden)\s*(?:=\s*\{\{|:\s*\{)/g;
      while ((match = motionStart.exec(content)) !== null) {
        const body = objectBody(content, match.index + match[0].length - 1);
        if (body === null || /blur\(/.test(body)) continue;
        const start = topLevelNumber(body, "scale");
        if (start !== null) low(start, "Enter animation", match.index);
      }
      // CSS: the first keyframe, from { transform: scale(0.5) } or 0% { scale: 0.5 }
      // The block is bounded: an unbounded [^}]* rescans to the end of the file from every unclosed "from {", which is quadratic. A block over 1000 characters is not read.
      const keyframeStart = /(?:\bfrom|\b0%)\s*\{([^}]{0,1000})\}/g;
      while ((match = keyframeStart.exec(content)) !== null) {
        const m = /\bscale(?:\(|:)\s*(\d*\.?\d+)/.exec(match[1]);
        if (m && !/blur\(/.test(match[1])) low(Number(m[1]), "Keyframe", match.index);
      }
      // Tailwind: starting:scale-50, starting:scale-[0.5], and tailwindcss-animate's zoom-in-50 (a percentage).
      // Both match only the last piece. A (?:[\w-]+:)* chain in front of it is quadratic on "a:a:a:...", so for starting: the variants in front are read backwards from the match, at most MAX_VARIANTS pieces.
      const MAX_VARIANTS = 32; // pieces walked back from scale, starting: included, so 31 variants sit between them
      const startingBefore = (at) => {
        let pos = at;
        for (let n = 0; n < MAX_VARIANTS && pos > 0 && content[pos - 1] === ":"; n++) {
          let from = pos - 1;
          while (from > 0 && /[\w-]/.test(content[from - 1])) from--;
          if (content.slice(from, pos - 1) === "starting") return from;
          if (from === pos - 1) return -1;
          pos = from;
        }
        return -1;
      };
      const tailwindStart = /(?<=:)scale-(?:(\d+)|\[(\d*\.?\d+)\])(?![\w.-])/g;
      while ((match = tailwindStart.exec(content)) !== null) {
        const from = startingBefore(match.index);
        if (from >= 0) low(match[1] !== undefined ? Number(match[1]) / 100 : Number(match[2]), "Enter animation", from, { zero: true });
      }
      const zoomIn = /(?<![\w-])zoom-in-(\d+)(?![\w.-])/g;
      while ((match = zoomIn.exec(content)) !== null) low(Number(match[1]) / 100, "zoom-in", match.index, { zero: true });
      return findings;
    },
  },
  {
    id: "DS-ANIMATION-008",
    title: "Press/active scale below 0.95",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Keep press/active scale at 0.96 or above; never below 0.95.",
    check({ content, lines, params = BASE_PARAMS }) {
      const findings = [];
      const floor = params.get("DS-ANIMATION-008", "min_press_scale");
      const note = limitNote(params, "DS-ANIMATION-008", "min_press_scale");
      let match;
      const twPattern = /active:scale-(\d{1,3})\b/g;
      while ((match = twPattern.exec(content)) !== null) {
        const scale = Number(match[1]) / 100;
        if (scale < floor) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `active:scale-${match[1]} (${scale}) is below the ${floor} floor.${note}` });
        }
      }
      const twArbitrary = /active:scale-\[(\d*\.?\d+)\]/g;
      while ((match = twArbitrary.exec(content)) !== null) {
        const scale = Number(match[1]);
        if (scale < floor) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `active:scale-[${match[1]}] is below the ${floor} floor.${note}` });
        }
      }
      const motionPattern = /whileTap\s*=\s*\{\{[^}]*scale:\s*([\d.]+)/g;
      while ((match = motionPattern.exec(content)) !== null) {
        const scale = Number(match[1]);
        if (scale < floor) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `whileTap scale ${scale} is below the ${floor} floor.${note}` });
        }
      }
      // StyleX: a ":active" pseudo-key with a scale value in the same stylex.create() object.
      const stylexPattern = /["']:active["']\s*:\s*\{[^}]*?\bscale:\s*([\d.]+)/g;
      while ((match = stylexPattern.exec(content)) !== null) {
        const scale = Number(match[1]);
        if (scale < floor) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `:active scale ${scale} is below the ${floor} floor.${note}` });
        }
      }
      return findings;
    },
  },
  {
    id: "DS-ANIMATION-009",
    title: "will-change on a disallowed property",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Only set will-change on transform, opacity, or filter.",
    check({ content, lines }) {
      const findings = [];
      let match;
      const cssPattern = /will-change:\s*([^;]+);/g;
      while ((match = cssPattern.exec(content)) !== null) {
        const values = match[1].split(",").map((v) => v.trim());
        const bad = values.filter((v) => !["transform", "opacity", "filter", "auto"].includes(v));
        if (bad.length) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `will-change: ${match[1].trim()} — only transform/opacity/filter are allowed.` });
        }
      }
      const twPattern = /\bwill-change-(\w+)\b/g;
      while ((match = twPattern.exec(content)) !== null) {
        if (!["transform", "auto"].includes(match[1])) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `will-change-${match[1]} — only transform/opacity/filter are allowed.` });
        }
      }
      // StyleX: camelCase willChange as a quoted, comma-separated string.
      const stylexPattern = /willChange:\s*["']([^"']+)["']/g;
      while ((match = stylexPattern.exec(content)) !== null) {
        const values = match[1].split(",").map((v) => v.trim());
        const bad = values.filter((v) => !["transform", "opacity", "filter", "auto"].includes(v));
        if (bad.length) {
          const line = lineAt(content, match.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: `willChange: "${match[1].trim()}" — only transform/opacity/filter are allowed.` });
        }
      }
      return findings;
    },
  },
  {
    id: "DS-MOTION-008",
    title: "App chrome animated in a page transition",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Keep the header, nav, sidebar and tab bar still: wrap only the page content, and switch off the chrome's view transition animations.",
    check: chromeTransition,
  },
  {
    id: "DS-MOTION-009",
    title: "Page transition scales, or blurs the new page",
    severity: "quality",
    extensions: CSS_EXT,
    fixHint: "Slide the page by --motion-distance-short and fade it. Do not scale it, and do not blur the new page.",
    check: pageScaleBlur,
  },
  {
    id: "DS-MOTION-011",
    title: "One view transition name on every item of a list",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Make each name unique: build it from the item's id, or use match-element.",
    check: repeatedListName,
  },
  {
    id: "DS-DATE-005",
    title: "Today taken from toISOString()",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Count the day in the user's time zone, for example Intl.DateTimeFormat(\"en-CA\", { timeZone }).format(date).",
    check: todayFromIso,
  },
  {
    id: "DS-DATE-007",
    title: "Date-only string parsed by Date",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Keep a calendar day as YYYY-MM-DD text; build a Date from its parts in local time only where a component needs one.",
    check: dateOnlyParse,
  },
  {
    id: "DS-DATE-009",
    title: "Date math in milliseconds, or months with no clamp",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Add days to the calendar date with setDate, and clamp an added month to the last day of the target month.",
    check: calendarMath,
  },
  {
    id: "DS-DATE-013",
    title: "Date format only in a placeholder",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Put the format example in hint text under the label and tie it to the field with aria-describedby.",
    check: placeholderOnlyFormat,
  },
  {
    id: "DS-LAYOUT-001",
    title: "vh used instead of svh/dvh/lvh",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Use svh/dvh/lvh depending on context instead of plain vh.",
    check({ content, lines }) {
      const findings = [];
      findings.push(...scanRegex(content, lines, /(?<![sdl])\b100vh\b/, "Plain 100vh — use svh/dvh/lvh for the right viewport behavior."));
      findings.push(...scanRegex(content, lines, /\b(?:h|min-h|max-h)-screen\b/, "Tailwind *-screen utility resolves to 100vh — prefer the svh/dvh/lvh equivalents."));
      return findings;
    },
  },
  {
    id: "DS-RESPONSIVE-014",
    title: "Viewport tag that blocks zoom",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Remove maximum-scale and user-scalable=no (maximumScale and userScalable in a Next.js viewport export). To stop iOS zooming into a field, keep its text at 16px on touch.",
    check: zoomBlocked,
  },
  {
    id: "DS-TYPOGRAPHY-015",
    title: "Fluid font size that cannot zoom",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Give the size a rem term (clamp(1rem, 0.5rem + 2vw, 2rem)) and keep the maximum at most 2.5 times the minimum.",
    check: fluidTypeZoom,
  },
  {
    id: "DS-RESPONSIVE-016",
    title: "Hidden until hover on every device",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Hide it only inside @media (hover: hover) and (pointer: fine), and reveal it on :focus-within as well as :hover.",
    check: hoverOnlyReveal,
  },
  {
    id: "DS-RESPONSIVE-017",
    title: "Container query that styles its own container, or a size container with no height",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Put the container on a wrapper and the query's styles on its children. Use container-type: inline-size unless the box has a set height.",
    check: containerSetup,
  },
  {
    id: "DS-GRID-007",
    title: "Hard-coded column count",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Let the item width set the count: repeat(auto-fill, minmax(var(--item-min-card), 1fr)), or the formula in DS-GRID-007 capped by the page template. A count of 4, 8 or 12 is read as the page grid and is not flagged.",
    check: rawColumnCount,
  },
  {
    id: "DS-GRID-004",
    title: "Raw gutter on a grid container",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Use var(--grid-gutter) for the gap on a grid container.",
    check: rawGridGutter,
  },
  {
    id: "DS-PANEL-008",
    title: "Hard-coded panel or pane width",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Use a panel token: --panel-push-default (between --panel-push-min and --panel-push-max), a --panel-overlay-sm, -md or -lg tier, or --pane-min.",
    check: rawPanelWidth,
  },
  {
    id: "DS-COMPONENT-009",
    title: "Design-system component restyled where it is used",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Take these off and use a variant or prop the component already has. If none fits, propose a new variant in the component itself. Classes for margin, width, flex and grid are fine.",
    check: restyledComponent,
  },
  {
    id: "DS-SPLIT-002",
    title: "Resizable panel with no minimum size",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Give every panel a minSize (pixels from the panel tokens for chrome, a percentage for a content split), and every panel but the fill pane a maxSize.",
    check: panelWithoutMin,
  },
  {
    id: "DS-SPLIT-005",
    title: "Divider with no name, or a drag handle the keyboard cannot use",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Name each divider (aria-label=\"Resize sidebar\"). A hand-built divider needs role=\"separator\", tabIndex={0}, aria-valuenow and its range, and keys for the arrows, Home and End.",
    check: dividerAccess,
  },
  {
    id: "DS-SPLIT-006",
    title: "Resizable group that never saves its sizes",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Save the layout in onLayoutChanged and pass it back as defaultLayout, read from a cookie on the server so the first paint already has it.",
    check: groupWithoutSave,
  },
  {
    id: "DS-SPLIT-007",
    title: "CSS transition on a resizable panel's size",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Take the transition off the panel. A dragged size follows the pointer at once; animate a collapse or reset from code, for that move only.",
    check: panelSizeTransition,
  },
  {
    id: "DS-TYPOGRAPHY-009",
    title: "Three-period ellipsis instead of the … character",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Use the … character, not three periods.",
    check({ content, lines }) {
      return scanRegex(content, lines, /[a-zA-Z]\.\.\.(?!\w)/, "Three-period ellipsis — use the … character.");
    },
  },
  {
    id: "DS-CSS-002",
    title: "#id selector used for styling",
    severity: "quality",
    extensions: CSS_EXT,
    fixHint: "Use a class selector instead of an #id selector.",
    check({ content, lines }) {
      return scanRegex(content, lines, /#[a-zA-Z][\w-]*\s*\{/, "#id selector — use a class instead.");
    },
  },
  {
    id: "DS-CSS-007",
    title: "Hand-authored @media or @container query in px",
    severity: "quality",
    extensions: CSS_EXT,
    fixHint: "Use em for hand-authored breakpoints, not px, in @media and @container queries.",
    check({ content, lines }) {
      return [
        ...scanRegex(content, lines, /@media[^{]*\d+px[^{]*\{/, "Hand-authored @media query uses px — use em."),
        ...scanRegex(content, lines, /@container[^{]*\d+px[^{]*\{/, "Hand-authored @container query uses px — use em."),
      ];
    },
  },
  {
    id: "DS-CSS-003",
    title: "Selector nested more than 2 levels deep",
    severity: "quality",
    extensions: CSS_EXT,
    fixHint: "Add a class instead of nesting another level of selector.",
    check({ content, lines, filePath = "", params = BASE_PARAMS }) {
      const limit = params.get("DS-CSS-003", "max_selector_nesting");
      const note = limitNote(params, "DS-CSS-003", "max_selector_nesting");
      const findings = [];
      for (const rule of styleRuleDepths(content, filePath.toLowerCase().endsWith(".scss"))) {
        if (rule.depth <= limit) continue;
        const line = lineAt(content, rule.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: `Selector "${rule.selector.slice(0, 60)}" is nested ${rule.depth} levels deep, past the ${limit} allowed.${note}` });
      }
      return findings;
    },
  },
  {
    id: "DS-ELEVATION-007",
    title: "Raw shadow with blur instead of a tier token",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Use a tier token, var(--shadow-base) to var(--shadow-xlarge). A zero-blur ring such as 0 0 0 1px var(--border-interactive) is fine.",
    check: rawShadow,
  },
  {
    id: "DS-MODAL-005",
    title: "More than two buttons in a dialog footer",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Keep Cancel and one primary action on the right. A third action is a ghost or link button on the left, only when the dialog is wider than 400px, or it moves into the body or a second view.",
    check: footerButtons,
  },
  {
    id: "DS-MODAL-006",
    title: "Dialog, sheet or drawer opened inside another one",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Replace the content of the same dialog with a second view and a Back control, or make the second step a page. A destructive confirmation does the same.",
    check: nestedModal,
  },
  {
    id: "DS-ELEVATION-006",
    title: "Docked panel with a shadow that is not directional",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "A panel fixed to one edge uses the shadow for that edge: --shadow-large-right, -left, -bottom or -top.",
    check: dockedShadow,
  },
  {
    id: "DS-GLASS-003",
    title: "backdrop-filter with no -webkit- twin",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Write -webkit-backdrop-filter with the same value next to it (WebkitBackdropFilter in a style object). Tailwind's backdrop-blur utilities write both.",
    check: missingWebkitTwin,
  },
  {
    id: "DS-GLASS-004",
    title: "Literal backdrop blur instead of a glass token",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Use var(--glass-blur-subtle), -standard or -strong (8, 16, 24), or the registry's glass classes.",
    check: literalGlassBlur,
  },
  {
    id: "DS-GLASS-005",
    title: "backdrop-filter animated",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Do not transition or keyframe backdrop-filter. Fade the surface's opacity instead, or show it at once.",
    check: animatedGlassBlur,
  },
  {
    id: "DS-ICON-001",
    title: "Icon stroke width differs from the set's",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Use one stroke width for every icon: remove the strokeWidth prop or set it to the project's width.",
    check({ content, lines, params = BASE_PARAMS }) {
      const names = lucideNames(content);
      if (names.length === 0) return [];
      const width = params.get("DS-ICON-001", "stroke_width_px");
      const note = limitNote(params, "DS-ICON-001", "stroke_width_px");
      const findings = [];
      for (const tag of openingTags(content, names)) {
        const m = /(?<![\w-])strokeWidth\s*=\s*(?:\{\s*(\d*\.?\d+)\s*\}|["'](\d*\.?\d+)["'])/.exec(tag.attrs);
        if (!m) continue;
        const value = Number(m[1] ?? m[2]);
        if (Math.abs(value - width) < 1e-9) continue;
        const line = lineAt(content, tag.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: `<${tag.name}> sets strokeWidth ${value}, not the set's ${width}.${note}` });
      }
      return findings;
    },
  },
  {
    id: "DS-ICON-002",
    title: "Icon size outside the defined sizes",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Round the icon to the nearest defined size (16, 20, 24 or 32px).",
    check({ content, lines, params = BASE_PARAMS }) {
      const names = lucideNames(content);
      if (names.length === 0) return [];
      const allowed = params.get("DS-ICON-002", "icon_sizes_px");
      const note = limitNote(params, "DS-ICON-002", "icon_sizes_px");
      const findings = [];
      for (const tag of openingTags(content, names)) {
        const off = new Set();
        const take = (px) => { if (Number.isFinite(px) && !allowed.includes(px)) off.add(px); };
        const prop = /(?<![\w-])(?:size|width|height)\s*=\s*(?:\{\s*(\d*\.?\d+)\s*\}|["'](\d*\.?\d+)(?:px)?["'])/g;
        let m;
        while ((m = prop.exec(tag.attrs)) !== null) take(Number(m[1] ?? m[2]));
        // Tailwind: size-5, h-5 w-5, size-[18px]. A step is 4px. Variants such as md: are read like the plain class.
        const cls = /(?<![\w:\[.-])(?:[\w-]+:)*(?:size|h|w)-(?:(\d*\.?\d+)|\[(\d*\.?\d+)px\])(?![\w./%-])/g;
        while ((m = cls.exec(tag.attrs)) !== null) take(m[1] !== undefined ? Number(m[1]) * 4 : Number(m[2]));
        if (off.size === 0) continue;
        const line = lineAt(content, tag.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: `<${tag.name}> is ${[...off].sort((a, b) => a - b).join("px, ")}px, not one of ${allowed.join("/")}px.${note}` });
      }
      return findings;
    },
  },
  {
    id: "DS-ICON-005",
    title: "Icon-only Button with no accessible name",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: 'Name the action: aria-label="Add to favorites" (not "Heart"), aria-labelledby, or sr-only text inside the Button.',
    check({ content, lines }) {
      // An icon size written as a literal: size="icon", size='icon-sm', size={"icon-lg"}, size="circular".
      // A computed size (size={compact ? "icon-sm" : "icon"}) is not read. data-size= does not count.
      const iconSize = /(?<![\w-])size\s*=\s*(?:(["'])(?:icon|icon-sm|icon-lg|circular)\1|\{\s*(["'`])(?:icon|icon-sm|icon-lg|circular)\2\s*\})/;
      const findings = [];
      for (const tag of openingTags(content, ["Button"])) {
        const a = tag.attrs;
        if (!iconSize.test(a)) continue;
        // A prop spread ({...props}) can carry the name; the detector cannot see inside it. An object spread
        // inside a value (style={{...base}}, className={cn({...x})}) is not a prop spread.
        if (readAttrs(a).spread) continue;
        if (hasName(a)) continue;
        if (!/\/\s*$/.test(a)) {
          const from = tag.index + 1 + tag.name.length + a.length + 1;
          const close = content.indexOf("</Button>", from);
          if (close === -1) continue; // never closes: not read
          const body = content.slice(from, close);
          // A labelled child (asChild with <Link aria-label=...>) names it.
          if (hasName(body)) continue;
          // Text among the children (visible or sr-only) names it. An expression child ({label}) may be text: not read.
          if (childContent(body) !== "none") continue;
        }
        const line = lineAt(content, tag.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: "Icon-only Button has no accessible name. Add an aria-label that names the action." });
      }
      return findings;
    },
  },
  {
    id: "DS-MODAL",
    // The one detector that reports a single id for several rules: it checks inert (-001) and overscroll-behavior (-002).
    // The verification check reads this to link the detector to its rules in data/vois-rules.json:
    // scripts/validate-data.py in ommakes/vois-skills, scripts/check-verification.py in ommakes/Skills.
    covers: ["DS-MODAL-001", "DS-MODAL-002"],
    title: "Dialog/Modal missing inert / overscroll-behavior safeguards",
    severity: "quality",
    extensions: CODE_EXT,
    fixHint: "Add inert on background content and overscroll-behavior: contain on the scroll container.",
    check({ content, lines }) {
      const modalMatch = /<Dialog\b|<Modal\b|\bfunction\s+\w*(?:Dialog|Modal)\w*/.exec(content);
      if (!modalMatch) return [];
      const usesRadix = /from\s+["']@radix-ui\/react-dialog["']|from\s+["']radix-ui["']/.test(content);
      if (usesRadix) return []; // Radix handles inert/focus-trap automatically
      // A file that imports a Dialog component from the project's own dialog module ("@/components/ui/dialog",
      // "./Dialog", "./dialog/index") wraps it, and that Dialog does the safeguards. The imported name must start with
      // Dialog, so a helper such as `import { openDialog } from "@/lib/dialog"` does not exempt a hand-built modal.
      if (/import\s+(?:type\s+)?(?:\w+\s*,\s*)?(?:\{[^}]*\bDialog\w*\b[^}]*\}|Dialog\w*)\s*from\s*["'](?:[^"']*\/)?(?:react-)?dialog(?:\/index)?(?:\.[jt]sx?)?["']/i.test(content)) return [];
      const missing = [];
      if (!/\binert\b/.test(content)) missing.push("inert");
      if (!/overscroll-behavior:\s*contain/.test(content)) missing.push("overscroll-behavior: contain");
      if (!missing.length) return [];
      const line = lineAt(content, modalMatch.index);
      return [{ line, snippet: snippetAt(lines, line), message: `Custom Dialog/Modal missing: ${missing.join(", ")}.` }];
    },
  },
  {
    id: "DS-SLOP-002",
    title: "AI gradient (purple/indigo → blue/cyan)",
    severity: "quality", // advisory heuristic — a real brand can own this gradient; see references/anti-slop.md
    extensions: ALL_EXT,
    fixHint: "The purple/indigo→blue gradient is the template-output signature. Use the workspace's own accent tokens, or waive with ignore-rule DS-SLOP-002 if it's a genuine brand asset.",
    check({ content, lines }) {
      const AI_HUES = "violet|purple|indigo|fuchsia|blue|sky|cyan";
      const findings = [];
      // Tailwind gradient: bg-gradient-to-* with from-<hue> and to-<hue> both in the AI family.
      const twPattern = new RegExp(
        `\\bfrom-(?:${AI_HUES})-\\d{2,3}\\b[^"'\\n]*?\\bto-(?:${AI_HUES})-\\d{2,3}\\b`,
        "g"
      );
      for (const raw of scanRegex(content, lines, twPattern, "Purple/indigo→blue gradient — the AI-slop gradient signature.")) {
        // Only flag when the two stops are actually different hues (from-blue-500 to-blue-700 is a fine monochrome ramp).
        const hues = raw.snippet.match(new RegExp(`(?:from|to)-(${AI_HUES})-`, "g")) || [];
        const distinct = new Set(hues.map((h) => h.replace(/(?:from|to)-|-$/g, "")));
        if (distinct.size >= 2) findings.push(raw);
      }
      // CSS linear-gradient() between two distinct AI-family hue keywords.
      const cssPattern = /linear-gradient\([^)]*\)/g;
      let m;
      while ((m = cssPattern.exec(content)) !== null) {
        const named = m[0].match(new RegExp(`\\b(${AI_HUES})\\b`, "g")) || [];
        if (new Set(named).size >= 2) {
          const line = lineAt(content, m.index);
          findings.push({ line, snippet: snippetAt(lines, line), message: "linear-gradient between purple/indigo and blue — the AI-slop gradient signature." });
        }
      }
      return findings;
    },
  },
  {
    id: "DS-TABLE-001",
    title: "Scroll wrapper that cannot hold a sticky table header",
    severity: "quality", // advisory-only: one file at a time, so it cannot see a wrapper and header split across files
    extensions: ALL_EXT,
    fixHint: "Pick one scroll owner. Complex table: wrapper with overflow: auto and a bounded block size, header sticky inside it. Simple table: no overflow on the wrapper, header sticky to the page. overflow: auto clip does not help, because clip computes to hidden. See references/data-tables.md.",
    check({ content, lines }) {
      const findings = [];
      const seen = new Set();
      const push = (line, message) => {
        if (seen.has(line)) return;
        seen.add(line);
        findings.push({ line, snippet: snippetAt(lines, line), message });
      };
      const clipMessage = "clip next to auto computes to hidden, so the wrapper is still a scroll container and a sticky header does not stick to the page.";

      // Shape 1: clip used as a workaround next to a scrolling axis.
      for (const raw of scanRegex(content, lines, /overflow\s*:\s*(?:auto|scroll)\s+clip\b/, clipMessage)) push(raw.line, raw.message);
      const blocks = cssBlocks(content);
      for (const b of blocks) {
        if (/overflow-x\s*:\s*(?:auto|scroll)\b/.test(b.body) && /overflow-y\s*:\s*clip\b/.test(b.body)) {
          push(lineAt(content, b.index), clipMessage);
        }
      }
      lines.forEach((l, i) => {
        if (/\boverflow-x-(?:auto|scroll)\b/.test(l) && /\boverflow-y-clip\b/.test(l)) push(i + 1, clipMessage);
      });

      // Shape 2: a scroll wrapper with no bounded block size, plus a sticky header, in the same file.
      const stickyCss = blocks.some((b) => /\b(?:thead|th)\b/.test(b.selector) && /position\s*:\s*sticky/.test(b.body));
      const stickyJsx = lines.some((l) => /<(?:thead|th|TableHeader|TableHead)\b[^>]*\bsticky\b/.test(l));
      if (stickyCss || stickyJsx) {
        const wrapMessage = "This scroll wrapper has no bounded block size, so it never scrolls vertically and the sticky table header sticks to nothing. Bound the height, or remove the overflow.";
        for (const b of blocks) {
          if (/overflow(?:-x|-y)?\s*:\s*(?:auto|scroll)\b/.test(b.body) && !/(?:max-)?(?:height|block-size)\s*:/.test(b.body)) {
            push(lineAt(content, b.index), wrapMessage);
          }
        }
        lines.forEach((l, i) => {
          if (/\boverflow(?:-x|-y)?-(?:auto|scroll)\b/.test(l) && !/(?:^|[\s"'`:])(?:max-)?(?:h|block)-[^\s"'`]+/.test(l)) push(i + 1, wrapMessage);
        });
      }
      return findings;
    },
  },

  {
    id: "DS-MOTION-001",
    title: "Literal duration, easing, or curve instead of a motion token",
    severity: "quality",
    extensions: ALL_EXT,
    fixHint: "Use a motion token: var(--motion-duration-*) or var(--motion-ease-*). Motion (JS) reads its numbers from motion-tokens.ts.",
    check({ content, lines, filePath = "" }) {
      const findings = [];
      // Line starts are computed once, so each finding is a binary search rather than a re-split of the file.
      const starts = [0];
      for (let i = 0; i < content.length; i++) if (content.charCodeAt(i) === 10) starts.push(i + 1);
      const lineOf = (index) => {
        let lo = 0;
        let hi = starts.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (starts[mid] <= index) lo = mid;
          else hi = mid - 1;
        }
        return lo + 1;
      };
      // One finding per position. Two scans can reach the same spot, and this keeps it to one report.
      const seen = new Set();
      const report = (index, message) => {
        if (seen.has(index)) return;
        seen.add(index);
        const line = lineOf(index);
        findings.push({ line, snippet: snippetAt(lines, line), message });
      };
      const each = (pattern, fn) => {
        const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g");
        let match;
        while ((match = re.exec(content)) !== null) {
          fn(match);
          if (match[0] === "") re.lastIndex++;
        }
      };
      // Zero is "no motion". 0.01ms is the old reduced-motion kill switch (references/animation.md now says to replace
      // it); it stays allowed here so a project that still has it is not flagged for a literal on top. Neither is a literal.
      const isLiteral = (value, unit = "ms") => Math.abs(Number(value)) * (unit.toLowerCase() === "s" ? 1000 : 1) > 0.01;
      // A time: optional minus, a number (exponent allowed), then ms or s. The lookbehind keeps names like fade-150ms from matching.
      const TIME = /(?<![\w.-])(-?(?:\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+))(ms|s)\b/gi;
      // Time values inside `text`, which starts at `base` in content. Underscores stand in for spaces in Tailwind arbitrary values.
      const reportTimes = (text, base, label) => {
        const re = new RegExp(TIME.source, "gi");
        const spaced = text.replace(/_/g, " ");
        let t;
        while ((t = re.exec(spaced)) !== null) {
          if (isLiteral(t[1], t[2])) report(base + t.index, `${label} ${t[1]}${t[2]}: use a motion token.`);
        }
      };
      const hasLiteralTime = (text) => {
        const re = new RegExp(TIME.source, "gi");
        let t;
        while ((t = re.exec(text.replace(/_/g, " "))) !== null) {
          if (isLiteral(t[1], t[2])) return true;
        }
        return false;
      };
      // Curves inside `text`, one report per curve.
      const reportCurves = (text, base, label) => {
        const re = /cubic-bezier\(\s*-?[\d.]/g;
        let c;
        while ((c = re.exec(text)) !== null) report(base + c.index, `${label}: use a motion easing token.`);
      };
      // The token file may DEFINE literal values. Usage is checked in every file. A file with a transition={{...}} JSX prop is a component, so it gets no exemption.
      const isTokenFile = MOTION_TOKEN_FILE.test(String(filePath).split(/[\\/]/).pop()) && !/\btransition=\{/.test(content);
      const isStylesheet = /\.(css|scss)$/i.test(String(filePath));

      // Usage (every file).
      // Tailwind arbitrary values: duration-[150ms], delay-[-200ms], animate-[spin_1s_..], ease-[cubic-bezier(..)].
      each(/\b(duration|delay|animate|ease)-\[([^\]\n]*)\]/, (m) => {
        const base = m.index + m[0].indexOf(m[2]);
        if (m[1] === "ease") reportCurves(m[2], base, "Literal cubic-bezier curve in a Tailwind class");
        else reportTimes(m[2], base, `Literal ${m[1]} in a Tailwind class`);
      });
      // Tailwind numeric classes: duration-200 (ms). Zero passes.
      each(/(?<![\w-])(duration|delay)-(\d+)(?![\w.-])/, (m) => {
        if (isLiteral(m[2])) report(m.index, `Literal class ${m[0]}: use duration-[var(--motion-duration-fast)] or a motion token.`);
      });
      // CSS transition and animation declarations. Every time and curve in the value is checked.
      // Stylesheets end a value at ; or a brace. Code files also end it at a comma, unless the next segment is a CSS "prop 150ms",
      // so animation: "fade", description: "Saved 2s ago" does not read the copy as a time.
      const declaration = isStylesheet
        ? /(?<![\w-])(?:transition|animation)(?:-duration|-delay)?\s*:([^;{}]*)/g
        : /(?<![\w-])(?:transition|animation)(?:-duration|-delay)?\s*:((?:[^;{},]|,(?=\s*[a-zA-Z-]+\s+-?[\d.]))*)/g;
      each(declaration, (m) => {
        const base = m.index + m[0].length - m[1].length;
        reportTimes(m[1], base, "Literal time in a transition or animation");
        reportCurves(m[1], base, "Literal cubic-bezier curve in a transition or animation");
      });
      // StyleX and string forms: transitionDuration: "150ms", animationDelay: "200ms".
      each(/\b(?:transition|animation)(?:Duration|Delay)\s*:\s*["']([^"'\n]{0,80})["']/, (m) => {
        reportTimes(m[1], m.index + m[0].indexOf(m[1]), "Literal time in a StyleX or string transition");
      });

      // Definitions. Allowed only in the token file. Time definitions are flagged here; curve definitions are flagged by the curve scan below.
      if (!isTokenFile) {
        each(/cubic-bezier\(\s*-?[\d.]/, (m) => report(m.index, "Literal cubic-bezier curve: use a motion easing token."));
        each(/(?<![\w$])ease:\s*\[\s*-?(?:\d+(?:\.\d+)?|\.\d+)\s*,/, (m) => report(m.index, "Literal easing array: use a motion easing token."));
        // Motion seconds inside a transition: transition={{ duration: 0.2 }}, transition: { duration: 0.2 }, const transition = { duration: 0.2 }, or nested per-key durations.
        // Only that context is checked, so toast({ duration: 3000 }) passes. transition-colors is a class name, not a context.
        each(/(?<![\w$])(duration|delay):\s*((?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?![\w.])/, (m) => {
          const before = content.slice(Math.max(0, m.index - 200), m.index);
          if (!/\btransition\b(?!-)/.test(before)) return;
          if (isLiteral(m[2], "s")) report(m.index, `Literal ${m[1]} ${m[2]} in a Motion transition: import it from motion-tokens.ts.`);
        });
        // Custom properties and SCSS variables whose value holds a literal time, under any name. Shorthands like "transform 200ms ease" count.
        const definedOutside = "Time defined outside motion-tokens.*: move the definition to the token file.";
        each(/(?<![\w-])--[\w-]+\s*:\s*([^;{}\n]{0,120})/, (m) => {
          if (hasLiteralTime(m[1])) report(m.index, definedOutside);
        });
        each(/\$[\w-]+\s*:\s*([^;\n]{0,120})/, (m) => {
          if (hasLiteralTime(m[1])) report(m.index, definedOutside);
        });
        // Inline style and runtime definitions: "--motion-duration-fast": "150ms", setProperty("--x", "150ms").
        each(/["']--[\w-]+["']\s*[:,]\s*["']([^"'\n]{0,120})["']/, (m) => {
          if (hasLiteralTime(m[1])) report(m.index, definedOutside);
        });
      }
      return findings;
    },
  },
];

// --- Shared attribute and stylesheet readers ---------------------------------------------------

/**
 * The attribute text of one JSX tag, read at its top level. `flat` is the text with the inside of every quoted value
 * and every {expression} blanked out (same length, so an index in it is an index in the original); `spread` is true
 * when a prop spread ({...props}) sits at the top level. An object spread inside a value (style={{...base}}) is not one.
 */
function readAttrs(attrs) {
  let flat = "";
  let spread = false;
  for (let i = 0; i < attrs.length; ) {
    const c = attrs[i];
    let end = -1;
    if (c === '"' || c === "'") {
      const e = attrs.indexOf(c, i + 1);
      end = e === -1 ? attrs.length : e + 1;
      flat += c + " ".repeat(Math.max(0, end - i - 2)) + (e === -1 ? "" : c);
    } else if (c === "{") {
      const e = braceEnd(attrs, i);
      end = e === -1 ? attrs.length : e;
      if (/^\{\s*\.\.\./.test(attrs.slice(i, end))) spread = true;
      flat += "{" + " ".repeat(Math.max(0, end - i - 2)) + (e === -1 ? "" : "}");
    } else {
      end = i + 1;
      flat += c;
    }
    i = end;
  }
  return { flat, spread };
}

/** Whether a <MotionConfig reducedMotion="user"> (or "always", or an expression that may be one) is in the file. "never" and a missing prop are not. */
function motionConfigReduces(content) {
  for (const tag of openingTags(content, ["(?:[A-Za-z_$][\\w$]*\\.)?MotionConfig"])) {
    const m = /(?<![\w$-])reducedMotion\s*=\s*/.exec(readAttrs(tag.attrs).flat);
    if (!m) continue;
    const value = tag.attrs.slice(m.index + m[0].length);
    if (/^(["'])(?:user|always)\1/.test(value) || /^\{\s*(["'`])(?:user|always)\1\s*\}/.test(value)) return true;
    // A computed value (reducedMotion={mode}) is not read; it may be "user". A string literal that is anything else is not handling.
    if (value.startsWith("{") && !/^\{\s*["'`]/.test(value)) return true;
  }
  return false;
}

/** Comments replaced by spaces (newlines kept), so an index in the result is an index in the original. `//` comments only in SCSS. */
function blankComments(content, scss) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  let out = content.replace(/\/\*[\s\S]*?\*\//g, blank);
  // A // starts a comment at the start of a line or after whitespace, ";", "{" or "}"; not in url(//host/x.png) or http://.
  if (scss) out = out.replace(/(^|[\s;{}])\/\/[^\n]*/gm, (m, pre) => pre + blank(m.slice(pre.length)));
  return out;
}

/** The selector text just before the "{" at `open`: back to the last ";", "{" or "}". Empty for an at-rule. */
function selectorBefore(text, open) {
  let start = open;
  while (start > 0 && text[start - 1] !== ";" && text[start - 1] !== "{" && text[start - 1] !== "}") start--;
  const sel = text.slice(start, open).trim();
  return sel.startsWith("@") ? "" : sel;
}

/** A selector list split on its top-level commas (not the ones inside :is(.a, .b)), whitespace collapsed. */
function selectorList(sel) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= sel.length; i++) {
    const c = sel[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
    else if ((c === "," && depth === 0) || i === sel.length) {
      const one = sel.slice(from, i).replace(/\s+/g, " ").trim();
      if (one) out.push(one);
      from = i + 1;
    }
  }
  return out;
}

/**
 * Every {...} block of comment-free stylesheet text, nested ones too: its "{" and "}" indexes (close is -1 if it never
 * closes), its selectors (empty for an at-rule such as @media, which is transparent), the block it sits in (`outer`)
 * and the nearest enclosing real rule (`parent`, an "{" index, or -1 at the top level).
 */
function styleRules(text) {
  const rules = [];
  const stack = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "{") {
      const selectors = selectorList(selectorBefore(text, i));
      let parent = -1;
      for (let k = stack.length - 1; k >= 0; k--) if (stack[k].selectors.length) { parent = stack[k].open; break; }
      const rule = { open: i, close: -1, selectors, outer: stack[stack.length - 1] || null, parent };
      rules.push(rule);
      stack.push(rule);
    } else if (c === "}") {
      const rule = stack.pop();
      if (rule) rule.close = i;
    }
  }
  return rules;
}

/**
 * Whether the declaration at `index` (in comment-free stylesheet text) has a :focus-visible replacement: a &:focus-visible
 * rule nested directly in the same block, or, for every selector of its rule, a rule for that selector with :focus-visible
 * (a rule for ".a:focus" counts as ".a") among the rules that share its parent: the whole file at the top level, the same
 * parent block when nested (so "&:focus-visible" under another parent does not count). The rule can be anywhere in that
 * scope. Unreadable braces, or a declaration directly in an at-rule: false.
 */
function focusVisibleCovers({ rules }, index) {
  let own = null;
  for (const r of rules) if (r.open < index && (r.close === -1 || index < r.close) && (!own || r.open > own.open)) own = r;
  if (!own || own.close === -1 || own.selectors.length === 0) return false;
  if (rules.some((r) => r.outer === own && r.selectors.some((s) => /^&:focus-visible(?![\w-])/.test(s)))) return true;
  const siblings = rules.filter((r) => r.parent === own.parent && r.selectors.length).flatMap((r) => r.selectors);
  return own.selectors.every((sel) => {
    if (/:focus-visible(?![\w-])/.test(sel)) return true;
    const base = sel.replace(/:focus$/, "") + ":focus-visible";
    return siblings.some((o) => o.startsWith(base) && !/[\w-]/.test(o[base.length] || " "));
  });
}

// --- DS-ICON-005 helpers -----------------------------------------------------------------------

/** aria-label or aria-labelledby with a non-empty value. {undefined}, {null} and an empty string are no name. data-aria-label= does not count. */
function hasName(text) {
  const re = /(?<![\w-])aria-(?:label|labelledby)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\{))/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[3]) {
      if (/^\{\s*(?:undefined|null|""|''|``)\s*\}/.test(text.slice(m.index + m[0].length - 1))) continue;
      return true;
    }
    if ((m[1] ?? m[2]).trim() !== "") return true;
  }
  return false;
}

/** The index just past the brace that closes the one at `i`, skipping strings and comments; -1 if it never closes. */
function braceEnd(text, i) {
  let depth = 0;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (c === '"' || c === "'" || c === "`") {
      j++;
      while (j < text.length && text[j] !== c) j += text[j] === "\\" ? 2 : 1;
    } else if (c === "/" && text[j + 1] === "*") {
      const e = text.indexOf("*/", j + 2);
      if (e === -1) return -1;
      j = e + 1;
    } else if (c === "/" && text[j + 1] === "/" && text[j - 1] !== ":") {
      // A line comment (a // inside a string was skipped above). An apostrophe or brace in it is not code.
      const e = text.indexOf("\n", j);
      if (e === -1) return -1;
      j = e;
    } else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return j + 1;
  }
  return -1;
}

/** The index just past the tag that starts at `i` (its ">"), skipping quoted values and {expressions}; -1 if it never closes. */
function tagEnd(text, i) {
  for (let j = i + 1; j < text.length; j++) {
    const c = text[j];
    if (c === '"' || c === "'") {
      const e = text.indexOf(c, j + 1);
      if (e === -1) return -1;
      j = e;
    } else if (c === "{") {
      const e = braceEnd(text, j);
      if (e === -1) return -1;
      j = e - 1;
    } else if (c === ">") return j + 1;
  }
  return -1;
}

/** What JSX children hold: "text", "expr" (an expression that may be text, or something unreadable) or "none" (tags, whitespace and comments only). */
function childContent(body) {
  let found = "none";
  for (let i = 0; i < body.length; ) {
    const c = body[i];
    if (c === "<") {
      const e = tagEnd(body, i);
      if (e === -1) return "expr";
      i = e;
    } else if (c === "{") {
      const e = braceEnd(body, i);
      if (e === -1) return "expr";
      const inner = body.slice(i + 1, e - 1).trim();
      if (inner !== "" && !/^\/\*[\s\S]*\*\/$/.test(inner)) found = "expr";
      i = e;
    } else if (/\s/.test(c)) i++;
    else return "text";
  }
  return found;
}

// ---------------------------------------------------------------------------
// Lookalikes: markup that does a component's job without the component.
// Ids match the rows in vois-components/data/components-rules.json under
// `lookalikes`; detect.test.mjs checks every id here exists there. Rows 004
// (numbered circles) and 006 (a fixed inset-0 backdrop) have no precise regex
// and stay judgment-only. All of these are advisory ("quality").
// ---------------------------------------------------------------------------

// shadcn primitives (components/ui/*) are where the raw elements legitimately live. The Vois registry
// sources (registry/vois/<item>/<item>.tsx) install as components/ui/<item>.tsx, so they count too.
function isUiPrimitive(filePath) {
  return /(?:^|[\\/])(?:components[\\/]ui|registry[\\/]vois)[\\/]/.test(filePath || "");
}

/** Whether the file imports one of these components from anywhere: "@/components/ui/x", "./ui/x", "@workspace/ui/components/x", "react-x" or a bare "x". */
function importsFrom(content, names) {
  return names.some((n) => new RegExp(`from\\s+["'](?:[^"']*/)?(?:react-)?${n}["']`).test(content));
}

/** One finding per opening tag in `names` whose attribute text passes `keep`. */
function tagFindings(content, lines, names, keep, message) {
  const findings = [];
  for (const t of openingTags(content, names)) {
    if (!keep(t.attrs)) continue;
    const line = lineAt(content, t.index);
    findings.push({ line, snippet: snippetAt(lines, line), message });
  }
  return findings;
}

/** First match only: one finding per file for rules about a whole-file pattern. */
function firstMatch(content, lines, pattern, message) {
  const found = scanRegex(content, lines, pattern, message);
  return found.length ? [found[0]] : [];
}

const LOOKALIKE_RULES = [
  {
    id: "LOOKALIKE-001",
    title: "Raw <button> with a hand-written focus ring",
    fixHint: 'Use Button: variant="link" for text, variant="ghost" with an icon size and aria-label for icons, asChild as a trigger.',
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath)) return [];
      return tagFindings(content, lines, ["button"], (a) => /\bfocus-visible:(?:ring|outline)/.test(a), "Raw <button> with its own focus ring. Use Button.");
    },
  },
  {
    id: "LOOKALIKE-002",
    title: "Hand-rolled spinner",
    fixHint: "Use the Spinner component.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath) || importsFrom(content, ["spinner"])) return [];
      return firstMatch(content, lines, /\banimate-spin\b/, "animate-spin on a hand-built element. Use Spinner.");
    },
  },
  {
    id: "LOOKALIKE-003",
    title: 'Buttons with role="radio"',
    fixHint: "Use RadioGroup, or ToggleGroup (single) for a segmented control.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath) || importsFrom(content, ["radio-group", "toggle-group"])) return [];
      return firstMatch(content, lines, /\brole=["']radio["']/, 'role="radio" on hand-built markup. Use RadioGroup or ToggleGroup.');
    },
  },
  {
    id: "LOOKALIKE-005",
    title: "div, span, li or p with onClick",
    fixHint: "Use Button, or a link for navigation.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath)) return [];
      return tagFindings(content, lines, ["div", "span", "li", "p"], (a) => /\bonClick=/.test(a) && !/\brole=/.test(a) && !/stopPropagation/.test(a), "Clickable non-button element. Use Button, or a link for navigation.");
    },
  },
  {
    id: "LOOKALIKE-007",
    title: "setTimeout that hides a message held in state",
    fixHint: "Use a Sonner toast.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath) || /from\s+["'](?:@\/components\/ui\/)?sonner["']/.test(content)) return [];
      // () => setX(false) as the first argument, then a delay of 1.5s or more. Loading and busy flags are not toasts.
      const re = /setTimeout\(\s*(?:\(\s*\)\s*=>|function\s*\(\s*\))\s*\{?\s*(set[A-Z]\w*)\(\s*(?:false|null|""|'')\s*\)\s*;?\s*\}?\s*,\s*(\d[\d_]*(?:\s*\*\s*\d[\d_]*)*)/g;
      const busyFlag = /^set(?:Is)?(?:Loading|Pending|Busy|Saving|Fetching|Submitting|Uploading|Processing)$/;
      const findings = [];
      let m;
      while ((m = re.exec(content)) !== null) {
        const delay = m[2].split("*").reduce((n, part) => n * Number(part.replace(/_/g, "")), 1);
        if (busyFlag.test(m[1]) || delay < 1500) continue;
        const line = lineAt(content, m.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: "A timer hides a message held in state. Use a Sonner toast." });
      }
      return findings;
    },
  },
  {
    id: "LOOKALIKE-008",
    title: "x or × as text for a close control",
    fixHint: "Use the Dialog or Sheet close, or a ghost icon Button with aria-label.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath)) return [];
      return scanRegex(content, lines, />\s*(?:×|✕|✖|&times;)\s*</, "A glyph used as a close control. Use the component's close, or an icon Button with aria-label.");
    },
  },
  {
    id: "LOOKALIKE-009",
    title: "window.confirm, alert or prompt",
    fixHint: "Use AlertDialog for confirmation, Sonner for notices, a Dialog with an Input for a prompt.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath)) return [];
      const findings = [];
      for (const name of ["confirm", "alert", "prompt"]) {
        // Declared in this file (a hook result, a parameter, a method): it is not the browser's.
        const declared = new RegExp(`\\b(?:const|let|var|function|class)\\s+${name}\\b|[{,]\\s*${name}\\s*[,}]|\\bimport\\s+${name}\\b|\\bimport\\s+(?:[\\w$]+\\s*,\\s*)?\\{[^}]*\\b${name}\\b[^}]*\\}|\\(\\s*${name}\\s*[,)=:]|(?:^|[,{;]\\s*|\\basync\\s+|\\bstatic\\s+)${name}\\s*\\([^)]*\\)\\s*\\{`, "m").test(content);
        const re = new RegExp(declared ? `\\b(?:window|globalThis)\\.${name}\\s*\\(` : `(?:\\b(?:window|globalThis)\\.|(?<![.\\w$]))${name}\\s*\\(`, "g");
        let m;
        while ((m = re.exec(content)) !== null) {
          const line = lineAt(content, m.index);
          const before = (lines[line - 1] || "").slice(0, m.index - content.lastIndexOf("\n", m.index - 1) - 1);
          if (/(?<!:)\/\/|^\s*(?:\/?\*)/.test(before)) continue; // in a comment (a "//" in a URL does not count)
          // Prose in JSX text ("Please confirm (this ...)"): a call follows an operator, a bracket or one of these keywords, not another word.
          if (!/window\.$|globalThis\.$/.test(before) && /\w\s+$/.test(before) && !/\b(?:return|await|if|else|typeof|void|case|yield)\s+$/.test(before)) continue;
          findings.push({ line, snippet: snippetAt(lines, line), message: "Native browser dialog. Use AlertDialog, Sonner or a Dialog." });
        }
      }
      return findings.sort((x, y) => x.line - y.line);
    },
  },
  {
    id: "LOOKALIKE-010",
    title: "Hand-built alert box",
    fixHint: "Use Alert with a status role (info, positive, negative, notice).",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath) || importsFrom(content, ["alert"])) return [];
      return tagFindings(content, lines, ["div", "p", "section", "span"], (a) => /\brole=["']alert["']/.test(a) && /border-l-4|\bbg-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d|(?<![:\w-])bg-destructive\/\d/.test(a), "A colored box with role=alert. Use Alert with a status role.");
    },
  },
  {
    id: "LOOKALIKE-011",
    title: "title attribute as a tooltip",
    fixHint: "Use Tooltip.",
    check({ content, lines, filePath }) {
      if (isUiPrimitive(filePath) || importsFrom(content, ["tooltip"])) return [];
      return tagFindings(content, lines, ["div", "span", "button", "a", "svg", "img", "td", "th", "p", "i"], (a) => /(?<![\w-])title=["'{]/.test(a), "title= used as a tooltip. Use Tooltip.");
    },
  },
  {
    id: "LOOKALIKE-012",
    title: "Hand-built avatar",
    fixHint: "Use Avatar with AvatarImage and AvatarFallback.",
    check({ content, lines, filePath }) {
      // The file that defines an avatar, and a file that already imports one (any path with "avatar" in it,
      // or an import line that mentions Avatar), are left alone.
      if (isUiPrimitive(filePath) || /avatar[^\\/]*\.[a-z]+$/i.test(filePath || "")) return [];
      if (/^[^\S\r\n\u2028\u2029]*import\b[^\n]*Avatar/m.test(content) || /\bfrom\s*["'][^"']*avatar[^"']*["']/i.test(content)) return [];
      // A round box of avatar size (24 to 80px: size-6 to size-20, size-[var(--size-avatar-*)], or h-N with w-N)
      // whose first content is an <img>, a Next <Image>, or one or two capital letters. A dot (size-2), a bare
      // round box, an icon, a word, a self-closing box and a prefixed (md:, hover:) class do not match.
      const N = "(?:6|7|8|9|10|11|12|14|16|20)";
      const round = /(?<![\w:-])rounded-(?:full|\[var\(--shape-circle\)\])(?![\w-])/;
      const sizeBoth = new RegExp(`(?<![\\w:-])size-(?:${N}(?![\\w./-])|\\[var\\(--size-avatar-[a-z-]+\\)\\])`);
      const h = new RegExp(`(?<![\\w:-])h-${N}(?![\\w./-])`), w = new RegExp(`(?<![\\w:-])w-${N}(?![\\w./-])`);
      const findings = [];
      for (const t of openingTags(content, ["div", "span"])) {
        const a = t.attrs;
        if (/\/\s*$/.test(a)) continue; // <div ... />: no children
        if (!round.test(a)) continue;
        if (!(sizeBoth.test(a) || (h.test(a) && w.test(a)))) continue;
        const from = t.index + 1 + t.name.length + a.length + 1;
        if (!/^\s*(?:<(?:img|Image)[\s/>]|[A-Z]{1,2}\s*<)/.test(content.slice(from, from + 120))) continue;
        const line = lineAt(content, t.index);
        findings.push({ line, snippet: snippetAt(lines, line), message: "Round box with an image or initials built by hand. Use Avatar." });
      }
      return findings;
    },
  },
].map((r) => ({ severity: "quality", extensions: CODE_EXT, ...r }));

RULES.push(...LOOKALIKE_RULES);

export function rulesForFile(filePath) {
  const ext = filePath.slice(filePath.lastIndexOf(".")).toLowerCase();
  return RULES.filter((r) => r.extensions.includes(ext));
}

export function getRule(id) {
  return RULES.find((r) => r.id === id);
}
