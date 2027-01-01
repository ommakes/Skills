#!/usr/bin/env node
// The Vois end check. The `vois` plugin runs it as a Claude Code Stop hook, each time Claude is about to finish.
// It compares the interface code written since your last message with the route in vois-route.md. When steps were skipped, it lists them and
// Claude carries on. It does this once per message, so it can't loop: Claude does the steps, or says why one doesn't apply, and finishes.
//
// It reads this session's own transcript and nothing else, changes nothing, and sends nothing anywhere. If it can't read something, it stays silent.
// Turn it off with VOIS_END_CHECK=off in the environment.
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = ["design-ask", "vois-patterns", "vois-components", "vois-tokens", "righter", "vois-dataviz", "vois-fields", "conversion-patterns", "onboarding-flow", "vois-router", "vois-loop"];
const SCREEN = /\.(tsx|jsx|vue|svelte|astro)$/i;
const NOT_SCREEN = /(^|\/)(node_modules|\.claude|\.storybook|__tests__|__mocks__|tests?|e2e|emails?)\/|\.(test|spec|stories)\.\w+$/i;
const OWN_KIT = /(^|\/)components\/ui\//; // a file here is a component, not a screen
const DENIED = /^(?:<[^>]*>)?\s*(?:permission\b|this command requires approval|the user (?:doesn't|does not) want)|\bpermission\b.{0,60}\bdenied\b/i;

const count = (text, re) => (text.match(re) ?? []).length;
const plain = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
/** What only a new screen, form, dialog or table brings. Headings count in a new file only: adding one to a page is a small change. */
const PARTS = /<(?:form|table|DataTable|PageFrame|(?:AlertDialog|Dialog|Drawer|Sheet|Tray)Title)\b/g, HEADINGS = /<h[12]\b/g;
const CONTROLS = /<(?:button|input|select|textarea|dialog)\b/g;
const ELEMENTS = /<[A-Za-z][\w.]*(?=[\s/>])/g;

/** Code, without its comments, where something changes on screen after it loads: a result shown in place, a morph, or movement written by hand. What a component does by itself, such as a Select opening, is not in here. */
const MOVES = /(?<![\w-])(?:loading|isLoading)=(?!\{[^}]*\b(?:lazy|eager)\b|["'](?:lazy|eager)\b)|\sloading(?=\s*\/?>|\s+[\w-]+=)|(?<![\w-])(?:aria-busy|layoutId)=|<(?:Spinner|Skeleton|TextMorph|IconMorph|NumberRoll|SharedElement|Tray|AnimatePresence|motion\.\w+)\b|\buse(?:FormStatus|ActionState|Optimistic|Transition)(?:<[^()]*>)?\(|@keyframes\b|\banimate-(?!none\b)[\w[]|\btransition-(?:all|transform|opacity|\[[^\]]*(?:all|transform|translate|scale|rotate|width|height|inset|top|left|margin|opacity|grid|clip|filter))/g;

// Guides that only some requests need. Each takes two signs, because one word proves little: what the person asked for (or the name of the file), and what the code shows.
const SURVEY = { ask: /\b(?:survey|questionnaire|quiz|intake form|feedback form\b.{0,40}\bquestions|(?:a|an|our|the|live|quick|question) poll)\b(?! (?:results?|reports?|dashboards?|builder|editor|templates?|lists?|table|data|api)\b)/i,
  path: /(?:^|[/_.-])(?:survey|questionnaire|quiz|poll)(?:[/_.-]|$)(?!(?:results?|reports?|dashboard|builder|editor|list|table)\b)/i,
  code: /<(?:RadioGroup|Checkbox|Choice\w*|Question|Likert\w*|TapToRank|Rating|Slider|SegmentedControl|Select|Textarea|textarea|input|Input)\b/, sure: /\bfrom\s+["'][^"']*\/questionnaire(?:\/[^"']*)?["']|<PollResults\b/ };
const CONVERSION = { ask: /\b(?:paywall|upgrad(?:e|es|ing)|upsell|(?:free|paid) (?:plans?|tiers?|users?|trials?|accounts?)|trial (?:ends?|ending|expires?|expired|banner|offer)|(?:plan|usage|monthly|account|seat|free) limits?|pricing page|checkout|abandoned carts?|referrals?|(?:refer|invite) (?:a |their |your )?friends?|win(?:ning)? (?:people |them |customers )?back|streaks?)\b/i,
  path: /(?:^|[/_.-])(?:paywall|upsell|upgrade|pricing|checkout|free-?trial)(?:[/_.-]|$)/i,
  words: /\b(?:upgrade|see (?:all |the )?plans|free trial|(?:start|extend) (?:your |my |a )?trial|trial ends|checkout|pay now|place (?:your )?order|refer a friend|invite (?:a )?friends?|referral (?:link|code|reward)|day streak|unlock)\b/i };
const LANDING = { path: /landing|marketing/i, ask: /\b(?:landing page|marketing (?:page|site)|website home ?page)\b/i,
  root: /(?:^|\/)(?:app|pages|routes|src)\/(?:(?:\([^/)]*\)|\[(?:locale|lang)\])\/)*(?:\+?page|_?index|app)\.\w+$|hero/im }; // the site's first page, when its path doesn't say landing

let names;
/** Tags of the components Vois knows, such as <Button> and <Select>. */
function known(text) {
  if (!names) { try { names = new Set(JSON.parse(readFileSync(join(ROOT, "vois-components/data/retrieval-index.json"), "utf8")).components.map((c) => c.id)); } catch { names = new Set(); } }
  return (text.match(ELEMENTS) ?? []).filter((t) => names.has(t.slice(1))).length;
}
/** The words people will read: text between tags, label-like props, and longer sentences in the code. Not every string, on purpose. */
export function strings(code) {
  const text = plain(code), out = [];
  for (const m of text.matchAll(/>([^<>{}=;]*[A-Za-z]{2}[^<>{}=;]*)<\//g)) out.push(m[1]);
  for (const m of text.matchAll(/\b(?:label|title|description|placeholder|alt|aria-label|helperText|loadingLabel)=(?:"([^"]+)"|\{"([^"]+)"\})/g)) out.push(m[1] ?? m[2]);
  for (const m of text.matchAll(/(?<!(?:Error|log|warn|error)\()["`]([A-Z][^"`\n]* [^"`\n]* [^"`\n]*)["`]/g)) out.push(m[1]);
  return [...new Set(out.map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean))];
}
const moreThanALabel = (list) => list.length >= 3 || list.some((s) => s.split(" ").length >= 3);

/** A command with the guide files it opens written out: {a,b}.md, *.md, and "$f.md" in a loop over names. */
function spell(line, skill) {
  const braces = line.replace(/([^\s"'{}]*)\{([^{}\s]*,[^{}\s]*)\}([^\s"'{}]*)/g, (_, a, list, b) => list.split(",").map((x) => a + x + b).join(" ")), out = [line, braces];
  for (const [, dir, name] of braces.matchAll(/\b(references|data)\/([^\s"';|&)]*[*$][^\s"';|&)]*)/g)) {
    let files = []; try { files = readdirSync(join(ROOT, skill, dir)); } catch { /* not installed here */ }
    const glob = new RegExp(`^${name.replace(/[.+?^()[\]\\]/g, "\\$&").replace(/\$\{?\w+\}?|\*+/g, "[^/]*").replace(/[{}]/g, "")}$`);
    for (const f of files) if (glob.test(f) && (!name.includes("$") || new RegExp(`(?<![\\w-])${f.replace(/\.\w+$/, "")}(?![\\w-])`).test(line))) out.push(`${dir}/${f}`);
  }
  return out.join(" ");
}

/** One write to a screen file, as what it added. */
function writeFact(path, before, after, created) {
  const kit = OWN_KIT.test(path), added = (re) => count(after, re) - count(before, re);
  const old = new Set(strings(before)), words = strings(after).filter((s) => !old.has(s));
  return { t: "write", path, code: after, words,
    big: !kit && (added(PARTS) > 0 || (created && count(after, HEADINGS) > 0)),
    small: added(CONTROLS) > 0 || known(after) > known(before),
    moves: count(plain(after), MOVES) > count(plain(before), MOVES),
    elements: added(ELEMENTS) };
}

/** Transcript lines to an ordered list of facts: prompt, skill, file, lookup, blocked lookup, write. */
export function facts(lines) {
  const out = [], pending = new Map(), cwd = (lines.find((e) => e?.cwd)?.cwd ?? "").replace(/\\/g, "/").replace(/\/$/, "");
  // Inside the project, a path starts at the project: a folder above it, such as ~/quiz-app, says nothing about the screen.
  const local = (path) => { const p = String(path ?? "").replace(/\\/g, "/"); return cwd && p.startsWith(`${cwd}/`) ? p.slice(cwd.length + 1) : p; };
  for (const e of lines) {
    const content = e?.message?.content;
    if (e?.type === "user" && !e.isMeta) {
      const text = typeof content === "string" ? content : Array.isArray(content) && !content.some((b) => b.type === "tool_result") ? content.map((b) => b.text ?? "").join("\n") : null;
      if (text !== null) {
        const command = text.match(/<command-name>\/?([\w:-]+)/);
        if (command) out.push({ t: "prompt", text: text.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1] ?? "" }, { t: "skill", skill: command[1].split(":").pop() });
        else if (!/^\s*<(local-command|system-reminder|task-notification)/.test(text)) out.push({ t: "prompt", text });
        continue;
      }
      for (const b of content ?? []) if (b.type === "tool_result" && pending.has(b.tool_use_id)) {
        const call = pending.get(b.tool_use_id); pending.delete(b.tool_use_id);
        const said = typeof b.content === "string" ? b.content : (b.content ?? []).map((x) => x.text ?? "").join(" ");
        use(call, { failed: b.is_error === true, denied: b.is_error === true && DENIED.test(said), said, result: e.toolUseResult });
      }
    } else if (e?.type === "assistant" && Array.isArray(content)) for (const b of content) if (b.type === "tool_use") pending.set(b.id, b);
  }
  return out;

  function use({ name, input: i = {} }, { failed, denied, said, result }) {
    if (name === "Bash") {
      const line = String(i.command ?? "");
      if (/query\.mjs/.test(line)) { if (denied) out.push({ t: "blocked" }); else out.push({ t: "lookup" }); } // "not found" is an answer too
      // The chart guide as a command. An older copy of the script lists form names only, so what it printed decides.
      if (/check-spec\.mjs\b.*--tree\b/.test(line)) { if (denied) out.push({ t: "guide blocked" }); else if (/\bCHART-[QR]-/.test(said)) out.push({ t: "file", skill: "vois-dataviz", path: "vois-dataviz/references/decision-tree.md" }); }
      const saved = [...line.matchAll(/>\s*["']?([^\s"'<>|;&]+)["']?\s*<<|<<-?\s*["']?\w+["']?\s*>\s*["']?([^\s"'<>|;&]+)/g)].map((m) => m[1] ?? m[2]).filter((path) => SCREEN.test(path) && !NOT_SCREEN.test(path));
      if (denied) { for (const path of saved) out.push({ ...writeFact(path, "", line, true), t: "refused" }); return; }
      const head = line.replace(/<<-?\s*["']?(\w+)["']?[^\n]*\n[\s\S]*?\n\s*\1\b/g, " ").slice(0, 4000); // code saved on the command line is not reading
      const reads = !/^\s*(ls|wc|find)\b[^;&|\n]*$/.test(line); // only listing or counting files is not reading them
      for (const s of SKILLS) if (reads && new RegExp(`(?<![\\w-])${s}(?![\\w-])`).test(line)) { const spelled = spell(head, s); if (/SKILL\.md/.test(line)) out.push({ t: "skill", skill: s }); if (new RegExp(`${s}/(references|data|scripts)(?![\\w-])`).test(spelled) || new RegExp(`\\bcd\\s[^;&|\\n]*${s}/?["']?\\s*(?:;|&&|\\n)[\\s\\S]*(?<![\\w/-])(?:\\./)?(references|data)/`).test(head)) out.push({ t: "file", skill: s, path: spelled }); }
      if (!failed) for (const path of saved) out.push(writeFact(path, "", line, true));
      return;
    }
    if (failed) return;
    if (name === "Skill") out.push({ t: "skill", skill: String(i.skill ?? i.command ?? "").split(":").pop() });
    else if (name === "Read" || name === "Grep") {
      const m = String(i.file_path ?? i.path ?? "").replace(/\\/g, "/").match(/\/([\w-]+)\/(SKILL\.md|(?:references|data|scripts)\/.+)$/);
      if (m && SKILLS.includes(m[1])) out.push(m[2] === "SKILL.md" ? { t: "skill", skill: m[1] } : { t: "file", skill: m[1], path: `${m[1]}/${m[2]}` });
    } else if (name === "Write" || name === "Edit") {
      const path = local(i.file_path); if (!SCREEN.test(path) || NOT_SCREEN.test(path)) return;
      if (name === "Edit") out.push(writeFact(path, String(i.old_string ?? ""), String(i.new_string ?? ""), false));
      else {
        const before = result?.originalFile ?? "", fact = writeFact(path, before, String(i.content ?? ""), !before.trim() || !strings(before).length);
        // Some agents save with `cat > file <<EOF`, get refused, and save it with Write later, with righter's fixes in it. It was written at the first try.
        const first = out.findLast((f) => f.t === "refused" && `/${path}`.endsWith(`/${f.path.replace(/^(\.?\/)+/, "")}`));
        if (first && fact.words.filter((w) => first.words.includes(w)).length * 2 >= fact.words.length) Object.assign(first, fact);
        else out.push(fact);
      }
    }
  }
}

const GO_ON = new Set("yes yep yeah y ok okay sure please go ahead on continue keep going carry do it that this these all looks look sounds good great perfect nice fine right correct thanks thank you lets let's build start make proceed approved lgtm and then the plan option one first second with is a b c now".split(" "));
/** What the person asked for: this message, or the one before it when this one only says to go on ("Yes, that looks good, build it") or is an interruption. */
function asked(list, start) {
  const said = list.slice(0, start + 1).filter((f) => f.t === "prompt").map((f) => f.text.replace(/\[Request interrupted[^\]]*\]/g, "").trim());
  return said.findLast((text) => text && !text.slice(0, 200).toLowerCase().split(/[^a-z']+/).every((w) => !w || GO_ON.has(w))) ?? said.at(-1) ?? "";
}
/** Paths with SurveyForm.tsx split into Survey-Form.tsx, so a name reads the same in any casing. */
const spaced = (paths) => paths.replace(/([a-z0-9])([A-Z])/g, "$1-$2");

/** The steps this message's work skipped, as {kind, missing: [{step, why}], files}. Null when there is nothing to say. */
export function check(list) {
  if (list.some((f) => f.t === "skill" && /^vois-(router|loop)$/.test(f.skill))) return null; // those run their own order and their own last check
  const start = list.findLastIndex((f) => f.t === "prompt"), turn = list.slice(start + 1), writes = turn.filter((f) => f.t === "write");
  const big = writes.some((w) => w.big), small = !big && writes.some((w) => w.small), moves = writes.some((w) => w.moves); if (!big && !small && !moves) return null; // nothing to look at, or only words and styles changed
  const opened = (s) => list.some((f) => f.t === "skill" && f.skill === s), read = (re) => list.some((f) => f.t === "file" && re.test(f.path));
  const looked = list.some((f) => f.t === "lookup"), blocked = !looked && list.some((f) => f.t === "blocked"), missing = [], add = (step, why) => missing.push({ step, why });
  if (big) {
    const at = writes.map((w) => w.path).join("\n");
    if (!opened("vois-patterns")) add("vois-patterns", "not opened. Open it and check the structure you built against it.");
    if (/chart|dashboard|sparkline|trend(?!ing)/i.test(at)) {
      const guide = read(/decision-tree/), stopped = list.some((f) => f.t === "guide blocked"); // the guide is one file, or the command that prints part of it
      if (!opened("vois-dataviz")) add("vois-dataviz", `not opened, and this shows data. Open it${guide ? "" : ", get the chart guide it names"}, and check each chart against it.`);
      else if (!guide) add("the chart guide in vois-dataviz", stopped ? "the command was blocked, not skipped. Read `vois-dataviz/references/decision-tree.md` instead, and check that each chart's form is where you land." : "not opened. Get it the way `vois-dataviz` says, or read `references/decision-tree.md` there, and check that each chart's form is where you land.");
    }
    if (/onboarding|welcome|get-?started|first-run/i.test(at) && !opened("conversion-patterns")) add("conversion-patterns", "not opened, and this looks like onboarding.");
    if (LANDING.path.test(at) || (LANDING.ask.test(asked(list, start)) && LANDING.root.test(at))) {
      const files = ["vois-patterns/references/marketing-pages.md", "vois-patterns/references/marketing-sections.md", "vois-tokens/references/marketing-type-and-spacing.md"].filter((f) => !read(new RegExp(`\\b${f.split("/").pop().replace(".", "\\.")}`)));
      if (files.length) add(files.length > 1 ? "the marketing guides" : "the marketing guide", `not opened, and this is a landing page: ${files.map((f) => `\`${f}\``).join(", ")}.`);
    }
    if (/pricing/i.test(at) && !read(/pricing-pages\.md/)) add("vois-patterns/references/pricing-pages.md", "not opened, and this is a pricing page.");
    if (!opened("vois-components") && !looked) add("vois-components", blocked ? "the lookup was blocked, not skipped. Open the skill itself, and check that you used the components the project has." : "not opened, and no lookup was run. Check that you used the components the project has.");
    if (!opened("vois-tokens")) add("vois-tokens", "not opened. Check spacing, type, color and motion against it.");
  } else if (small && !looked && !opened("vois-components")) add("the component lookup", blocked ? "it was blocked, not skipped. Open `vois-components` instead." : "not run. Look up the component you changed.");
  // Motion, every time. A screen needs the guide. A small change gets the short check the lookup prints, so it needs the guide only when something changes on screen.
  if (!read(/\bmotion\.md\b/)) {
    if (big) add("the motion guide", "`vois-patterns/references/motion.md` was not opened. Run its decision test on everything here that opens, closes, saves, loads, moves or changes in place. \"Nothing moves\" is a fine answer.");
    else if (moves) add("the motion guide", "something changes on screen here, and `vois-patterns/references/motion.md` was not opened. Run its decision test on that change.");
  }
  const words = [...new Set(writes.flatMap((w) => w.words))], paths = spaced(writes.map((w) => w.path).join("\n")), code = writes.map((w) => plain(w.code)).join("\n"), ask = asked(list, start);
  if (SURVEY.sure.test(code) || ((SURVEY.ask.test(ask) || SURVEY.path.test(paths)) && SURVEY.code.test(code))) {
    const files = [["vois-patterns/references/questionnaires.md", /\bquestionnaires\.md\b/], ["vois-tokens/references/questionnaire-ui.md", /\bquestionnaire-ui\.md\b/]].filter(([, re]) => !read(re)).map(([f]) => `\`${f}\``);
    if (files.length) add(files.length > 1 ? "the survey guides" : "the survey guide", `${files.join(" and ")} ${files.length > 1 ? "were" : "was"} not opened, and this is a survey. Check the questions against ${files.length > 1 ? "them" : "it"}.`);
  }
  if ((big && CONVERSION.path.test(paths)) || (CONVERSION.ask.test(ask) && words.some((w) => CONVERSION.words.test(w)))) {
    const rules = read(/\bconversion-rules\.json\b/);
    if (!rules) add("the conversion rules", `\`conversion-patterns/data/conversion-rules.json\` was not opened${opened("conversion-patterns") ? "" : ", and neither was `conversion-patterns`"}, and this asks people to pay or upgrade. Pick the rules whose condition fits, the way \`conversion-patterns\` says, and check the screen against them.`);
  }
  if (missing.length && big && !opened("design-ask")) missing.unshift({ step: "design-ask", why: "not opened. Check that what you built answers the real request." }); // too late to be worth a trip on its own
  if (big ? words.length : moreThanALabel(words)) {
    const last = list.findLastIndex((f) => f.t === "write" && f.words.length && (f.big || (f.elements > 0 && moreThanALabel(f.words)))), wordy = last > start ? last : list.findIndex((f, i) => i > start && f.t === "write" && f.words.length);
    const checked = (from, to = Infinity) => list.some((f, i) => i > from && i < to && (f.t === "skill" || f.t === "file") && f.skill === "righter");
    if (!checked(wordy)) add("righter", checked(-1, wordy) ? "opened before the last of the screen was written, so nothing has checked the finished words. Open it again, read every word in the files, and fix them there." : "not opened. Check every word in the files, and fix them there.");
  }
  return missing.length ? { kind: big ? "screen" : "small change", missing, files: [...new Set(writes.map((w) => w.path))] } : null;
}

export function message({ missing, files }, root = ROOT) {
  return [`Vois end check: ${missing.length === 1 ? "one step was" : `${missing.length} steps were`} skipped in this build (${files.slice(0, 5).join(", ")}${files.length > 5 ? " and more" : ""}).`, "",
    ...missing.map((m) => `- ${/[ /]/.test(m.step) ? m.step : `\`${m.step}\``}: ${m.why}`), "",
    ...(missing.some((m) => /lookup|vois-components/.test(m.step + m.why)) ? [`The lookup is one plain command, alone on its line: node '${root}/vois-components/scripts/query.mjs' --local . <Component>`, ""] : []),
    `Do these now and fix what they turn up in the code. The skills are in ${root}. If a step really does not apply here, say which one and why in a line instead. Then finish with your summary again, with what changed.`].join("\n");
}

const parse = (file) => readFileSync(file, "utf8").split("\n").flatMap((l) => { if (!/"type":\s*"(user|assistant)"/.test(l)) return []; try { return [JSON.parse(l)]; } catch { return []; } });
/** The session's transcript, with what its helpers read. A helper's own writes stay out: only its reading counts. */
function transcript(path) {
  const main = facts(parse(path)), dir = join(path.replace(/\.jsonl$/, ""), "subagents");
  const helped = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".jsonl")).flatMap((f) => facts(parse(join(dir, f)))).filter((f) => ["skill", "file", "lookup"].includes(f.t) && f.skill !== "righter") : [];
  return [...helped, ...main];
}

async function run() {
  if (/^(off|0|false)$/i.test(process.env.VOIS_END_CHECK ?? "")) return;
  let raw = ""; for await (const c of process.stdin) raw += c;
  const input = JSON.parse(raw), path = input.transcript_path;
  if (input.stop_hook_active || input.permission_mode === "plan" || input.background_tasks?.some((t) => t.type === "subagent") || !path || !existsSync(path) || statSync(path).size > 80e6) return;
  let found = check(transcript(path));
  // The transcript is written a moment behind the session. Before sending anyone back, make sure the last step is in it.
  const said = JSON.stringify((input.last_assistant_message ?? "").slice(0, 80)).slice(1, -1);
  for (let i = 0; found && i < 8 && said && !readFileSync(path, "utf8").includes(said); i++) { await new Promise((r) => setTimeout(r, 250)); found = check(transcript(path)); }
  if (found) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "Stop", additionalContext: message(found) } }));
}
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await run().catch(() => {}); // never in the way
