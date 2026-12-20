// Regex-level checks for four date rules (references/dates.md). No parser, no dependency, same as registry.mjs.
//   DS-DATE-005  today taken from toISOString() or toJSON(): .slice(0, 10), .substring(0, 10), .substr(0, 10), .split("T")[0]
//   DS-DATE-007  a date-only string ("2026-03-04", "2026-03", `${y}-${m}-${d}`) passed to new Date() or Date.parse()
//   DS-DATE-009  a day added or taken away as milliseconds next to a time, and setMonth(x.getMonth() + n) with no clamp
//   DS-DATE-013  a date format ("MM/DD/YYYY") written only in an input's placeholder, with nothing tied to the field
//
// Each check reports one shape of the violation and stays quiet on anything it cannot read. A pass is
// not proof the rule is met: a date passed in a variable is not seen. Known gaps are listed in
// references/hooks.md and pinned by tests in detect.test.mjs.

import { finding } from "./check-utils.mjs";
import { openingTags } from "./jsx-tags.mjs";

const MAX_SCAN = 400_000; // a minified bundle is not worth reading

// ----- DS-DATE-005: today from toISOString() -----

// `.toISOString()` or `.toJSON()`, optional chaining allowed, then the first ten characters or the part before "T".
const ISO_DAY = /\??\.(toISOString|toJSON)\(\s*\)\s*(?:\??\.\s*(?:slice|substring|substr)\(\s*0\s*,\s*10\s*\)|\??\.\s*split\(\s*(["'`])T\2\s*\)\s*(?:\[\s*0\s*\]|\??\.\s*(?:at\(\s*0\s*\)|shift\(\s*\))))/g;

export function todayFromIso({ content, lines }) {
  if (content.length > MAX_SCAN) return [];
  const findings = [];
  let m;
  ISO_DAY.lastIndex = 0;
  while ((m = ISO_DAY.exec(content)) !== null) {
    findings.push(finding(content, lines, m.index, `A calendar day cut from ${m[1]}() is the UTC day, which is already tomorrow or still yesterday for many users. Count the day in the user's zone, for example Intl.DateTimeFormat("en-CA", { timeZone }).format(date).`));
  }
  return findings;
}

// ----- DS-DATE-007: a date-only string parsed by Date -----

const PART = "\\$\\{[^`{}]{1,200}\\}"; // one ${...} with no nested braces
const DATE_ONLY = new RegExp(
  "(?<![\\w$.])(new\\s+Date|Date\\.parse)\\(\\s*(?:" +
    "([\"'])(\\d{4}-\\d{2}(?:-\\d{2})?)\\2" + // "2026-03-04" or '2026-03'
    "|`(\\d{4}-\\d{2}(?:-\\d{2})?|" + PART + "-" + PART + "(?:-" + PART + ")?)`" + // `2026-03-04` or `${y}-${m}-${d}`
  ")\\s*\\)",
  "g",
);

export function dateOnlyParse({ content, lines }) {
  if (content.length > MAX_SCAN) return [];
  const findings = [];
  let m;
  DATE_ONLY.lastIndex = 0;
  while ((m = DATE_ONLY.exec(content)) !== null) {
    const fn = /^new/.test(m[1]) ? "new Date()" : "Date.parse()";
    findings.push(finding(content, lines, m.index, `A date-only string passed to ${fn} is read as midnight UTC, so anyone west of UTC gets the day before. Keep the day as YYYY-MM-DD text, and build a Date from its parts (new Date(y, m - 1, d)) only where a component needs one.`));
  }
  return findings;
}

// ----- DS-DATE-009: day math in milliseconds, month math with no clamp -----

const DAY_MS = 86_400_000;
const NUM = "\\d[\\d_]*(?:\\.\\d+)?(?:[eE]\\d+)?";
// A run of number literals joined by "*", not inside a longer number or name: 86400000, 864e5, 24 * 60 * 60 * 1000.
const NUM_RUN = new RegExp(`(?<![\\w.$])${NUM}(?:\\s*\\*\\s*${NUM}){0,5}(?![\\w.])`, "g");
const runValue = (text) => text.split("*").reduce((n, part) => n * Number(part.trim().replace(/_/g, "")), 1);
const MAX_DAYS = 3660; // about ten years: a larger whole number of days is a timestamp (1767225600000 is Jan 1, 2026), not a step
/** True when a literal product is a whole number of days (one day, a week, 30 days), up to about ten years. */
const isDays = (text) => {
  const v = runValue(text);
  return Number.isFinite(v) && v > 0 && v % DAY_MS === 0 && v / DAY_MS <= MAX_DAYS;
};
// A time on the same line: something that reads the clock or a Date's milliseconds.
const TIME_SOURCE = /\.getTime\(\s*\)|\.valueOf\(\s*\)|\bDate\.now\(\s*\)|(?<![\w$.])new\s+Date\b|\.setTime\(|\bDate\.UTC\(|\+\s*new\s+Date\b/;
// An optional multiplier in front of or after the day term: `7 * DAY`, `days * 86400000`, `n * (24 * 60 * 60 * 1000)`.
const LEFT_FACTOR = /[\w$.\]]+\s*\*\s*\(?\s*$|\(\s*$/;
// A lifetime (a cookie's maxAge, a token's expiry, a cache ttl) adds a duration to an instant on purpose; an hour off there is
// harmless. Read from the name the value is assigned to or the key it sits under, nearest to the left of the term, word by word.
const LIFETIME_WORDS = /(?:^|-)(?:expir\w*|exp|ttl|max-age|timeout|lifetime|retention|retry|backoff|stale\w*)(?:-|$)/;
const TARGET = /([A-Za-z_$][\w$-]*)["'`]?\s*(?::(?!:)|=(?![=>]))/g; // `name =` or `name:` (also a quoted key)
const nameWords = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split(/[-_$]+/).filter(Boolean).join("-");
/** True when the term sits in a lifetime: its nearest assignment target or object key is named like one, or it is a timer delay. */
function inLifetime(left) {
  if (/\bset(?:Timeout|Interval)\s*\(/.test(left)) return true;
  let m;
  let last = null;
  TARGET.lastIndex = 0;
  while ((m = TARGET.exec(left)) !== null) last = m[1];
  return last !== null && LIFETIME_WORDS.test(nameWords(last));
}
const RIGHT_FACTOR = /^\s*\)?\s*\*\s*[\w$.]+|^\s*\)/;

/** True when the term at [s, e) of `line` is a direct operand of + or - (or += and -=). */
function additive(line, s, e) {
  let left = line.slice(0, s).replace(/\s+$/, "");
  for (let i = 0; i < 3; i++) {
    const f = LEFT_FACTOR.exec(left);
    if (!f || !f[0].trim()) break;
    left = left.slice(0, f.index).replace(/\s+$/, "");
  }
  // A divisor or modulus is a day count (diff / 86400000, then + 1 for both ends), not a step.
  if (/[/%]$/.test(left)) return false;
  if (/[\w$)\]]\s*[+-]=?$/.test(left)) return true; // binary + or -: an operand comes before it, so not a sign
  let right = line.slice(e);
  for (let i = 0; i < 3; i++) {
    const f = RIGHT_FACTOR.exec(right);
    if (!f || !f[0].trim()) break;
    right = right.slice(f[0].length);
  }
  return /^\s*[+-](?![-+=])/.test(right);
}

function lineBounds(content, index) {
  const start = content.lastIndexOf("\n", index - 1) + 1;
  const end = content.indexOf("\n", index);
  return [start, end === -1 ? content.length : end];
}

// const DAY = 24 * 60 * 60 * 1000; (a type annotation is allowed)
const DAY_CONST = new RegExp(`(?<![\\w$.])(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*(?::\\s*number\\s*)?=\\s*\\(?\\s*(${NUM}(?:\\s*\\*\\s*${NUM}){0,5})\\s*\\)?\\s*(?:;|\\n|$)`, "g");
// x.setMonth(x.getMonth() + n): the overflow case. A second argument (the day) clamps it, so it is left alone.
const SET_MONTH = /(?<![\w$.\]])([\w$][\w$.\[\]]*?)\??\.set(?:UTC)?Month\(\s*[\w$.\]\[?]+\.get(?:UTC)?Month\(\s*\)\s*[+-]/g;
const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function calendarMath({ content, lines }) {
  if (content.length > MAX_SCAN) return [];
  const findings = [];
  const seen = new Set();
  const flag = (index, message) => {
    const f = finding(content, lines, index, message);
    const key = `${f.line}:${message}`;
    if (!seen.has(key)) { seen.add(key); findings.push(f); }
  };
  const dayMessage = "A day added as milliseconds lands an hour off on the days the clocks change, and can move the date. Add days to the calendar date (date.setDate(date.getDate() + n)) or use the project's date library.";

  // Day terms: literal products, then names bound to one.
  const terms = [];
  let m;
  NUM_RUN.lastIndex = 0;
  while ((m = NUM_RUN.exec(content)) !== null) {
    if (isDays(m[0])) terms.push({ s: m.index, e: m.index + m[0].length });
  }
  const names = new Set();
  DAY_CONST.lastIndex = 0;
  while ((m = DAY_CONST.exec(content)) !== null) if (isDays(m[2])) names.add(m[1]);
  if (names.size) {
    const nameRe = new RegExp(`(?<![\\w$.])(?:${[...names].map((n) => n.replace(/\$/g, "\\$")).join("|")})(?![\\w$])`, "g");
    while ((m = nameRe.exec(content)) !== null) terms.push({ s: m.index, e: m.index + m[0].length });
  }
  for (const { s, e } of terms) {
    const [ls, le] = lineBounds(content, s);
    const line = content.slice(ls, le);
    if (!TIME_SOURCE.test(line)) continue;
    if (!additive(line, s - ls, e - ls) || inLifetime(line.slice(0, s - ls))) continue;
    flag(s, dayMessage);
  }

  SET_MONTH.lastIndex = 0;
  while ((m = SET_MONTH.exec(content)) !== null) {
    // Read to the call's closing parenthesis: a comma at depth 1 means a day argument, which clamps it.
    const open = content.indexOf("(", m.index + m[1].length);
    let depth = 0;
    let clamped = false;
    for (let i = open; i < content.length && i < open + 500; i++) {
      const c = content[i];
      if (c === "(" || c === "[" || c === "{") depth++;
      else if (c === ")" || c === "]" || c === "}") { depth--; if (depth === 0) break; }
      else if (c === "," && depth === 1) { clamped = true; break; }
    }
    if (clamped) continue;
    // The same date moved to the 1st just before: no overflow.
    const dayOne = new RegExp(`(?<![\\w$.])${escapeRe(m[1])}\\??\\.set(?:UTC)?Date\\(\\s*1\\s*\\)`);
    if (dayOne.test(content.slice(Math.max(0, m.index - 300), m.index))) continue;
    flag(m.index, "setMonth(getMonth() + n) overflows from a long month into the next: Jan 31 plus one month becomes March 3. Clamp to the last day of the target month.");
  }
  return findings.sort((a, b) => a.line - b.line);
}

// ----- DS-DATE-013: the date format only in a placeholder -----

const PLACEHOLDER = /(?<![\w$-])placeholder\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*(?:"([^"]*)"|'([^']*)'|`([^`$]*)`)\s*\})/;
const FORMAT_TOKEN = /^(?:y{2}|y{4}|m{1,2}|d{1,2})$/i;
/** True when the text is a date format pattern: three parts, one year, one month, one day, such as MM/DD/YYYY or yyyy-mm-dd. */
export function isDateFormat(text) {
  const parts = text.trim().split(/\s*[/.\-]\s*/);
  if (parts.length !== 3 || !parts.every((p) => FORMAT_TOKEN.test(p))) return false;
  const kinds = parts.map((p) => p[0].toLowerCase()).sort().join("");
  return kinds === "dmy";
}
const WIRED_BY = ["FieldControl", "FormControl"]; // wrappers that put aria-describedby on their child
const DESCRIBED = /(?<![\w$-])aria-describedby\s*=\s*(?!""|''|\{\s*(?:undefined|null|""|''|``)\s*\})/; // an empty value ties nothing

/** Where each wrapper is open: the start of every non-self-closing <FieldControl> or <FormControl> and of every closing tag. */
function wrapperEvents(content) {
  const events = openingTags(content, WIRED_BY).filter((t) => !/\/\s*$/.test(t.attrs)).map((t) => ({ index: t.index, d: 1 }));
  const close = new RegExp(`</(?:${WIRED_BY.join("|")})\\s*>`, "g");
  let m;
  while ((m = close.exec(content)) !== null) events.push({ index: m.index, d: -1 });
  return events.sort((a, b) => a.index - b.index);
}

export function placeholderOnlyFormat({ content, lines }) {
  if (content.length > MAX_SCAN) return [];
  const findings = [];
  const events = wrapperEvents(content);
  let ev = 0;
  let depth = 0;
  for (const t of openingTags(content, ["input", "Input"])) {
    while (ev < events.length && events[ev].index < t.index) depth = Math.max(0, depth + events[ev++].d);
    const p = PLACEHOLDER.exec(t.attrs);
    if (!p) continue;
    const text = p.slice(1).find((v) => v !== undefined);
    if (!isDateFormat(text)) continue;
    if (DESCRIBED.test(t.attrs)) continue;
    if (/\{\s*\.\.\./.test(t.attrs)) continue; // spread props may carry the description
    if (depth > 0) continue; // inside a FieldControl or FormControl
    findings.push(finding(content, lines, t.index, `The date format (${text.trim()}) is only in the placeholder, which disappears once the person types. Show it in hint text under the label and tie it to the field with aria-describedby (FieldDescription inside FieldControl does this).`));
  }
  return findings;
}
