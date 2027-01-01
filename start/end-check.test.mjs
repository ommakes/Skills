// node start/end-check.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, cpSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { check, facts, message } from "./end-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
let n = 0;
const say = (text) => [{ type: "user", message: { content: text } }];
const call = (name, input, { error, result, said = "ok" } = {}) => { const id = `t${++n}`; return [{ type: "assistant", message: { content: [{ type: "tool_use", id, name, input }] } }, { type: "user", toolUseResult: result, message: { content: [{ type: "tool_result", tool_use_id: id, is_error: Boolean(error), content: error ?? said }] } }]; };
const skill = (s) => call("Skill", { skill: `vois:${s}` });
const lookup = (o) => call("Bash", { command: "node '/p/vois-components/scripts/query.mjs' --local . Dialog Button" }, o);
const write = (path, content, before = null) => call("Write", { file_path: `/app/${path}`, content }, { result: { originalFile: before } });
const edit = (path, old_string, new_string) => call("Edit", { file_path: `/app/${path}`, old_string, new_string });
const SCREEN = `export default function Page() { return <main><h1>Email settings</h1><p>Pick which emails you get.</p><Button>Save</Button></main> }`;
const upTo = (...s) => s.flatMap(skill), read = (file) => call("Read", { file_path: `/p/${file}` }), MOTION = "vois-patterns/references/motion.md";
const chain = (ask = "Build it") => [...say(ask), ...upTo("design-ask", "vois-patterns", "vois-components", "vois-tokens"), ...read(MOTION)];
const steps = (lines) => check(facts(lines.flat()))?.missing.map((m) => m.step) ?? null;
const why = (lines, step) => check(facts(lines.flat())).missing.find((m) => m.step === step).why;

test("a screen that took every step passes", () => {
  assert.equal(steps([...chain(), ...write("page.tsx", SCREEN), ...skill("righter")]), null);
  assert.equal(steps([...chain(), ...write("page.tsx", SCREEN), ...call("Read", { file_path: "/p/righter/SKILL.md" })]), null);
  assert.equal(steps([...chain(), ...write("page.tsx", SCREEN), ...call("Bash", { command: "cat /p/righter/SKILL.md | head -200" })]), null);
});
test("righter's own fixes don't ask for righter again", () => {
  const done = [...chain(), ...write("page.tsx", SCREEN), ...skill("righter")];
  assert.equal(steps([...done, ...edit("page.tsx", "<p>Pick which emails you get.</p>", "<p>Choose the emails you want to get.</p>")]), null);
  assert.equal(steps([...done, ...write("page.tsx", SCREEN.replace("Pick which", "Choose which"), SCREEN)]), null);
});
test("righter before the code does not count, and neither does code with new words after it", () => {
  assert.deepEqual(steps([...chain(), ...skill("righter"), ...write("page.tsx", SCREEN)]), ["righter"]);
  assert.match(why([...chain(), ...skill("righter"), ...write("page.tsx", SCREEN)], "righter"), /before the last/);
  assert.deepEqual(steps([...chain(), ...write("page.tsx", SCREEN), ...skill("righter"), ...write("done.tsx", SCREEN.replace("Email settings", "You are all set"))]), ["righter"]);
});
test("code refused on the command line and then saved with Write counts from the first try", () => {
  const no = { error: "This command requires approval" }, cat = (code) => call("Bash", { command: `mkdir -p app && cat > app/page.tsx <<'EOF'\n${code}\nEOF` }, no);
  assert.equal(steps([...chain(), ...cat(SCREEN), ...skill("righter"), ...write("app/page.tsx", SCREEN.replace("Pick which", "Choose which"))]), null);
  assert.deepEqual(steps([...chain(), ...cat(SCREEN), ...write("app/page.tsx", SCREEN)]), ["righter"], "still nobody checked the words");
  assert.deepEqual(steps([...chain(), ...cat(SCREEN), ...skill("righter"), ...write("app/page.tsx", "<main><h1>Pick a plan</h1><p>You can change it at any time.</p><Button>Start</Button></main>")]), ["righter"], "other words came later");
  assert.equal(steps([...chain(), ...cat(SCREEN)]), null, "nothing was saved");
});
test("a screen that skipped steps gets the list", () => {
  assert.deepEqual(steps([...say("Build it"), ...write("page.tsx", SCREEN)]), ["design-ask", "vois-patterns", "vois-components", "vois-tokens", "the motion guide", "righter"]);
  assert.deepEqual(steps([...say("Build it"), ...skill("design-ask"), ...skill("vois-patterns"), ...read(MOTION), ...lookup(), ...write("page.tsx", SCREEN), ...skill("righter")]), ["vois-tokens"]);
  assert.equal(steps([...say("Build it"), ...upTo("vois-patterns", "vois-components", "vois-tokens"), ...read(MOTION), ...write("page.tsx", SCREEN), ...skill("righter")]), null, "a missing design-ask is not worth a trip on its own");
});
test("a blocked lookup is called blocked, not skipped", () => {
  const no = { error: "Permission for this tool use was denied. It requires approval" };
  const lines = [...say("Build it"), ...skill("design-ask"), ...skill("vois-patterns"), ...read(MOTION), ...lookup(no), ...skill("vois-tokens"), ...write("page.tsx", SCREEN), ...skill("righter")];
  assert.deepEqual(steps(lines), ["vois-components"]); assert.match(why(lines, "vois-components"), /blocked, not skipped/);
  assert.equal(steps([...lines, ...lookup({ error: "Exit code 3\nnot a component" })]), null, "a lookup that found nothing still ran");
});
test("small changes need the lookup, and righter only for more than a label", () => {
  const add = (words) => edit("page.tsx", "</main>", `<Button>${words}</Button></main>`);
  assert.deepEqual(steps([...say("Add an export button"), ...add("Export")]), ["the component lookup"]);
  assert.equal(steps([...say("Add an export button"), ...lookup(), ...add("Export")]), null);
  assert.deepEqual(steps([...say("Add a save button"), ...lookup(), ...write("components/ui/save-button.tsx", `export function SaveButton() { return <div><Button>Save</Button>{failed ? "Your changes were not saved." : ""}</div> }`)]), ["righter"]);
});
test("a new dialog on a page that exists takes the whole route", () => {
  assert.ok(steps([...say("Let people delete a project"), ...edit("page.tsx", "</main>", "<AlertDialog><AlertDialogTitle>Delete this project?</AlertDialogTitle></AlertDialog></main>")]).includes("vois-patterns"));
});
test("silent when there is nothing to check", () => {
  const quiet = { "a question": say("Dialog or drawer?"), "backend code": write("lib/dedupe.ts", "export const f = () => 1"), "a copy fix": edit("page.tsx", "<p>Invalid input</p>", "<p>Enter an email address, such as ana@example.com.</p>"),
    "a style tweak": edit("page.tsx", '<Button className="p-2">', '<Button className="p-4">'), "a provider with no interface": write("theme.tsx", "export function ThemeProvider({ children }) { return <Ctx.Provider value={v}>{children}</Ctx.Provider> }"),
    "a test": write("page.test.tsx", SCREEN), "a story": write("page.stories.tsx", SCREEN), "an email": write("emails/welcome.tsx", SCREEN), "a write that failed": call("Write", { file_path: "/app/page.tsx", content: SCREEN }, { error: "File has not been read yet" }),
    "a rename": edit("page.tsx", "<Button onClick={a}>Save</Button>", "<Button onClick={save}>Save</Button>"), "a removed button": edit("page.tsx", "<Button>Save</Button>", "") };
  for (const [name, lines] of Object.entries(quiet)) assert.equal(steps([...say("Go"), ...lines]), null, name);
});
test("only this message's code is checked, and skills opened earlier still count", () => {
  assert.equal(steps([...say("Build it"), ...write("page.tsx", SCREEN), ...say("Why did you pick a button?")]), null);
  assert.equal(steps([...chain(), ...write("page.tsx", SCREEN), ...skill("righter"), ...say("Add a cancel button"), ...edit("page.tsx", "</main>", "<Button>Cancel</Button></main>")]), null);
});
test("the router and the loop keep their own order", () => assert.equal(steps([...say("Build it"), ...skill("vois-loop"), ...write("page.tsx", SCREEN)]), null));
test("extra steps for charts, onboarding, landing and pricing pages", () => {
  const built = (path, ...more) => steps([...chain(), ...more, ...write(path, SCREEN), ...skill("righter")]);
  assert.deepEqual(built("dashboard/page.tsx"), ["vois-dataviz"]);
  assert.deepEqual(built("dashboard/page.tsx", ...skill("vois-dataviz")), ["the chart guide in vois-dataviz"]);
  assert.equal(built("dashboard/page.tsx", ...skill("vois-dataviz"), ...call("Read", { file_path: "/p/vois-dataviz/references/decision-tree.md" })), null);
  assert.deepEqual(built("welcome/page.tsx"), ["conversion-patterns"]);
  assert.deepEqual(built("landing/hero.tsx"), ["the marketing guides"]);
  assert.deepEqual(built("pricing/page.tsx"), ["vois-patterns/references/pricing-pages.md", "the conversion rules"]);
});

test("motion: every new screen needs the guide, and the lookup's short check is enough for a small change until something changes on screen", () => {
  const big = (...more) => steps([...say("Build it"), ...upTo("design-ask", "vois-patterns", "vois-components", "vois-tokens"), ...more, ...write("page.tsx", SCREEN), ...skill("righter")]), step = ["the motion guide"];
  assert.deepEqual(big(), step);
  assert.deepEqual(big(...read("vois-tokens/references/animation.md")), step, "timing is another guide");
  assert.deepEqual(big(...call("Bash", { command: "ls /p/vois-patterns/references/motion.md" })), step, "listing it is not reading it");
  for (const command of ["cat /p/vois-patterns/references/motion.md", "cat /p/vois-patterns/references/{forms,motion}.md", "cd /p/vois-patterns; cat references/motion.md", "cd '/p/vois-patterns' && cat SKILL.md references/motion.md | head -300", "cd /p/vois-patterns/references; cat forms.md motion.md", "cat /p/vois-patterns/references/*.md | head -400", "for f in motion forms; do cat /p/vois-patterns/references/$f.md; done", `cat > notes.txt <<'EOF'\n${"word ".repeat(2000)}\nEOF\ncat /p/vois-patterns/references/motion.md`]) assert.equal(big(...call("Bash", { command })), null, command);
  for (const command of ["cat /p/vois-patterns/references/mark*.md", "for f in forms payments; do cat /p/vois-patterns/references/$f.md; done", `cat > notes.txt <<'EOF'\nvois-patterns/references/motion.md\nEOF`]) assert.deepEqual(big(...call("Bash", { command })), step, command);
  const small = (before, after, ...more) => steps([...say("Change the save button"), ...more, ...edit("page.tsx", before, after)]), btn = "<Button>Save</Button>";
  for (const after of ["<Button loading={saving}>Save</Button>", "<><Spinner label=\"Saving\" />Save</>", "<Button><TextMorph>{label}</TextMorph></Button>", '<Button className="transition-transform">Save</Button>', "<motion.div>Save</motion.div>", "<Button loading>Save</Button>", '<Button className="transition-[width,color]">Save</Button>', "<Button>{useActionState<State, FormData>(save, null)[0]}</Button>"]) {
    assert.deepEqual(small(btn, after, ...lookup()), step, after); assert.equal(small(btn, after, ...lookup(), ...read(MOTION)), null, after);
  }
  assert.deepEqual(small(btn, "<Button loading={saving}>Save</Button>"), step, "a change that only adds motion needs no lookup");
  assert.equal(small("", "<Button>Save</Button>", ...lookup()), null, "nothing changes on screen");
  for (const after of ['<img loading="lazy" />', '<Button className="transition-colors">Save</Button>', '<Button className="animate-none">Save</Button>', '<div data-loading="x" />', '<Image loading={i < 3 ? "eager" : "lazy"} />', '<Button className="transition-[color]">Save</Button>', "<Button>Save</Button>{/* no animate-spin here */}", "<p>Orders are loading</p>"]) assert.equal(small(btn, after), null, after);
  assert.equal(small("<Button loading={saving}>Save</Button>", '<Button loading={saving} className="w-full">Save</Button>'), null, "the motion was there already");
});
test("survey: both guides when people answer questions, and never for an ordinary form", () => {
  const ask = "Build a three question survey we can show after someone cancels.", two = ["the survey guides"];
  const answers = `<main><h1>Why are you leaving?</h1><RadioGroup>{options}</RadioGroup></main>`, built = (say, path, code, ...more) => steps([...chain(say), ...more, ...write(path, code), ...skill("righter")]);
  assert.deepEqual(built(ask, "cancel/page.tsx", answers), two);
  assert.deepEqual(built("Build it", "cancel/survey/page.tsx", answers), two, "the file name says it");
  for (const path of ["components/SurveyForm.tsx", "components/CancelSurvey.tsx"]) assert.deepEqual(built("Build it", path, answers), two, path);
  assert.deepEqual(built("Build it", "cancel/page.tsx", `import { Question } from "@/components/ui/questionnaire"\n<main><h1>Hi</h1></main>`), two, "the code says it");
  assert.match(why([...chain(ask), ...read("vois-patterns/references/questionnaires.md"), ...write("a.tsx", answers), ...skill("righter")], "the survey guide"), /^`vois-tokens\/references\/questionnaire-ui\.md` was not opened/);
  assert.equal(built(ask, "cancel/page.tsx", answers, ...read("vois-patterns/references/questionnaires.md"), ...read("vois-tokens/references/questionnaire-ui.md")), null);
  const form = `<form><h1>Add a driver</h1><Input /><RadioGroup>{options}</RadioGroup><Textarea /></form>`;
  for (const [say, path, code] of [["Build the form for adding a new driver.", "drivers/new/page.tsx", form], ["Build a page that lists our surveys with a search field.", "surveys/page.tsx", `<main><h1>Surveys</h1><Input /></main>`], ["Build a survey results page with a date filter.", "survey-results/page.tsx", `<main><h1>Results</h1><Select /></main>`],
    ["Build a status page that we poll every five seconds.", "status/page.tsx", `<main><h1>Status</h1><Select /></main>`], ["Say thanks after the survey is done.", "thanks/page.tsx", `<main><h1>Thanks</h1></main>`]]) assert.equal(built(say, path, code), null, say);
});
test("conversion: the rules file when the request is to get people to pay or upgrade, and not for a passing word", () => {
  const ask = "Free users get 3 reports a month. Build what they see when they try to make a fourth.", limit = `<Dialog><DialogTitle>You used all 3 free reports</DialogTitle><Button>Upgrade your plan</Button></Dialog>`, step = ["the conversion rules"];
  const built = (say, path, code, ...more) => steps([...chain(say), ...more, ...write(path, code), ...skill("righter")]);
  assert.deepEqual(built(ask, "limit-dialog.tsx", limit), step);
  assert.deepEqual(built(ask, "limit-dialog.tsx", limit, ...skill("conversion-patterns")), step, "the skill alone is not the rules");
  assert.equal(built(ask, "limit-dialog.tsx", limit, ...skill("conversion-patterns"), ...call("Grep", { path: "/p/conversion-patterns/data/conversion-rules.json", pattern: "PAYWALL" })), null);
  assert.deepEqual(built("Build it", "billing/upgrade-dialog.tsx", limit), step, "the file name says it");
  for (const path of ["components/UpgradeDialog.tsx", "CheckoutPage.tsx"]) assert.deepEqual(built("Build it", path, limit), step, path);
  assert.deepEqual(built("Build what people see when they hit their plan limit", "a.tsx", limit), step);
  assert.deepEqual(built("Build the pricing page for our new app", "plans/page.tsx", `<main><h1>Plans</h1><Button>Upgrade</Button></main>`), step);
  assert.deepEqual(steps([...say("Show free users an upgrade button in the sidebar"), ...lookup(), ...edit("sidebar.tsx", "</nav>", "<Button>Upgrade</Button></nav>")]), step, "a small change too");
  for (const [say, path] of [["Upgrade to Tailwind 4 and build the email settings page", "settings/page.tsx"], ["Build the referral screen where agents send a risk to an underwriter", "underwriting/page.tsx"], ["Run git checkout main and build the email settings page", "settings/page.tsx"]]) assert.equal(built(say, path, SCREEN), null, say);
});
test("landing pages: the spacing guide counts on its own, also when only the request says it is one", () => {
  const files = ["vois-patterns/references/marketing-pages.md", "vois-patterns/references/marketing-sections.md", "vois-tokens/references/marketing-type-and-spacing.md"], ask = "Build the hero of a landing page for dog groomers.";
  const lines = (say, path, ...opened) => [...chain(say), ...opened.flatMap(read), ...write(path, SCREEN), ...skill("righter")];
  assert.equal(steps(lines(ask, "app/page.tsx", ...files)), null);
  assert.match(why(lines(ask, "app/page.tsx", files[0], files[1]), "the marketing guide"), /landing page: `vois-tokens\/references\/marketing-type-and-spacing\.md`\.$/);
  for (const path of ["src/app/(site)/page.tsx", "app/[locale]/page.tsx", "src/routes/+page.svelte", "app/routes/_index.tsx", "src/App.tsx"]) assert.deepEqual(steps(lines(ask, path)), ["the marketing guides"], path);
  assert.equal(steps(lines("Build a settings page and link it from the landing page", "app/settings/page.tsx")), null);
});
test("a message that only says to go on keeps the request before it", () => {
  const ask = "Build a three question survey for people who cancel.", code = `<main><h1>Why?</h1><RadioGroup /></main>`;
  for (const next of ["Yes, go ahead", "Yes that looks good, go ahead and build it", "[Request interrupted by user for tool use]", "continue"]) assert.deepEqual(steps([...chain(ask), ...say(next), ...write("a.tsx", code), ...skill("righter")]), ["the survey guides"], next);
  assert.equal(steps([...chain(ask), ...say("Add a settings page"), ...write("a.tsx", code), ...skill("righter")]), null, "a short new request is a new request");
  assert.deepEqual(steps([...chain("Please fix the header on the account screen"), ...say("Build a landing page"), ...write("app/page.tsx", SCREEN), ...skill("righter")]), ["the marketing guides"]);
  assert.equal(steps([...chain(ask), ...say("Now build the page where people pick a plan color"), ...write("a.tsx", code), ...skill("righter")]), null);
  assert.deepEqual(steps([...say(`<command-name>/vois:design-ask</command-name><command-args>${ask}</command-args>`), ...chain("x").slice(1), ...write("a.tsx", code), ...skill("righter")]), ["the survey guides"]);
});

test("a folder above the project says nothing about the screen", () => {
  const at = (cwd, path) => check(facts([...chain(), ...call("Write", { file_path: path, content: `<form><h1>Add a driver</h1><RadioGroup /></form>` }), ...skill("righter")].map((l) => ({ ...l, cwd }))));
  for (const root of ["/home/me/quiz-app", "/ci/checkout", "C:\\work\\survey"]) assert.equal(at(root, `${root}/app/drivers/page.tsx`), null, root);
  assert.deepEqual(at("/home/me/shop", "/home/me/shop/app/checkout/page.tsx").files, ["app/checkout/page.tsx"]);
});

// The hook as Claude Code runs it.
const dir = mkdtempSync(join(tmpdir(), "end-check-"));
const hook = (lines, extra = {}, env = {}) => {
  const transcript_path = join(dir, `s${++n}.jsonl`); if (lines) writeFileSync(transcript_path, typeof lines === "string" ? lines : lines.map((l) => JSON.stringify(l)).join("\n"));
  return spawnSync(process.execPath, [join(here, "end-check.mjs")], { input: JSON.stringify({ hook_event_name: "Stop", stop_hook_active: false, transcript_path, ...extra }), encoding: "utf8", env: { ...process.env, ...env } });
};
const bad = () => [...say("Build it"), ...write("page.tsx", SCREEN)];
test("the chart guide counts as a command too, when it printed the guide", () => {
  const tree = (o) => call("Bash", { command: "node '/p/vois-dataviz/scripts/check-spec.mjs' --tree single time" }, o), guide = "CHART GUIDE  single, time\n  CHART-Q-SINGLE  Is there a target, limit or threshold to compare it to?";
  const built = (...more) => [...chain(), ...more, ...write("dashboard/page.tsx", SCREEN), ...skill("righter")], step = "the chart guide in vois-dataviz", no = { error: "This command requires approval" };
  assert.equal(steps(built(...skill("vois-dataviz"), ...tree({ said: guide }))), null);
  assert.deepEqual(steps(built(...skill("vois-dataviz"), ...tree({ said: `{ "job": "time", "forms": ["FORM-LINE"] }` }))), [step], "the older script lists form names only");
  assert.deepEqual(steps(built(...skill("vois-dataviz"), ...tree({ error: "Exit code 1\nUnknown job: trend.\nUsage: check-spec.mjs --tree <job>" }))), [step]);
  assert.match(why(built(...skill("vois-dataviz"), ...tree(no)), step), /blocked, not skipped/);
  assert.deepEqual(steps(built(...tree({ said: guide }))), ["vois-dataviz"], "the guide picks the form, and the skill has the rest");
  assert.doesNotMatch(why(built(...tree({ said: guide })), "vois-dataviz"), /get the chart guide/);
});
test("sends Claude back once, then lets it finish", () => {
  const r = hook(bad()); assert.equal(r.status, 0); const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.equal(out.hookEventName, "Stop"); assert.match(out.additionalContext, /6 steps were skipped/); assert.match(out.additionalContext, /query\.mjs' --local \. <Component>/);
  assert.equal(hook(bad(), { stop_hook_active: true }).stdout, "");
});
test("never gets in the way", () => {
  const silent = [hook(null), hook("not json\n{\"type\":\"user\""), hook(""), hook(bad(), { permission_mode: "plan" }), hook(bad(), { background_tasks: [{ type: "subagent" }] }), hook(bad(), {}, { VOIS_END_CHECK: "off" }), spawnSync(process.execPath, [join(here, "end-check.mjs")], { input: "nonsense", encoding: "utf8" })];
  for (const r of silent) { assert.equal(r.status, 0); assert.equal(r.stdout, ""); assert.equal(r.stderr, ""); }
});
test("counts what a helper read", () => {
  const p = join(dir, "main.jsonl"); mkdirSync(join(dir, "main/subagents"), { recursive: true });
  writeFileSync(join(dir, "main/subagents/agent-1.jsonl"), [...upTo("design-ask", "vois-patterns", "vois-components", "vois-tokens"), ...read(MOTION)].map((l) => JSON.stringify(l)).join("\n"));
  const r = (writeFileSync(p, [...bad(), ...skill("righter")].map((l) => JSON.stringify(l)).join("\n")), hook(null, { transcript_path: p })); assert.equal(r.stdout, "");
});
test("the plugin's hook command runs from a folder with a space, and passes when Node is missing", () => {
  const root = join(dir, "a b"); mkdirSync(join(root, "vois-components/data"), { recursive: true }); cpSync(here, join(root, "start"), { recursive: true }); cpSync(join(here, "../vois-components/data/retrieval-index.json"), join(root, "vois-components/data/retrieval-index.json"));
  const vois = JSON.parse(readFileSync(join(here, "../.claude-plugin/marketplace.json"), "utf8")).plugins.find((p) => p.name === "vois"), command = vois.hooks.Stop[0].hooks[0].command;
  const transcript_path = join(dir, "cmd.jsonl"); writeFileSync(transcript_path, bad().map((l) => JSON.stringify(l)).join("\n"));
  const go = (PATH) => spawnSync("/bin/sh", ["-c", command], { input: JSON.stringify({ transcript_path }), encoding: "utf8", env: { CLAUDE_PLUGIN_ROOT: root, PATH } });
  assert.match(go(`${dirname(process.execPath)}:/usr/bin:/bin`).stdout, /skipped in this build/);
  const none = go("/nowhere"); assert.equal(none.status, 0); assert.equal(none.stdout, "");
});
