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
const upTo = (...s) => s.flatMap(skill), chain = () => [...say("Build it"), ...upTo("design-ask", "vois-patterns", "vois-components", "vois-tokens")];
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
  assert.deepEqual(steps([...say("Build it"), ...write("page.tsx", SCREEN)]), ["design-ask", "vois-patterns", "vois-components", "vois-tokens", "righter"]);
  assert.deepEqual(steps([...say("Build it"), ...skill("design-ask"), ...skill("vois-patterns"), ...lookup(), ...write("page.tsx", SCREEN), ...skill("righter")]), ["vois-tokens"]);
  assert.equal(steps([...say("Build it"), ...upTo("vois-patterns", "vois-components", "vois-tokens"), ...write("page.tsx", SCREEN), ...skill("righter")]), null, "a missing design-ask is not worth a trip on its own");
});
test("a blocked lookup is called blocked, not skipped", () => {
  const no = { error: "Permission for this tool use was denied. It requires approval" };
  const lines = [...say("Build it"), ...skill("design-ask"), ...skill("vois-patterns"), ...lookup(no), ...skill("vois-tokens"), ...write("page.tsx", SCREEN), ...skill("righter")];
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
  assert.deepEqual(built("pricing/page.tsx"), ["vois-patterns/references/pricing-pages.md"]);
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
  assert.equal(out.hookEventName, "Stop"); assert.match(out.additionalContext, /5 steps were skipped/); assert.match(out.additionalContext, /query\.mjs' --local \. <Component>/);
  assert.equal(hook(bad(), { stop_hook_active: true }).stdout, "");
});
test("never gets in the way", () => {
  const silent = [hook(null), hook("not json\n{\"type\":\"user\""), hook(""), hook(bad(), { permission_mode: "plan" }), hook(bad(), { background_tasks: [{ type: "subagent" }] }), hook(bad(), {}, { VOIS_END_CHECK: "off" }), spawnSync(process.execPath, [join(here, "end-check.mjs")], { input: "nonsense", encoding: "utf8" })];
  for (const r of silent) { assert.equal(r.status, 0); assert.equal(r.stdout, ""); assert.equal(r.stderr, ""); }
});
test("counts what a helper read", () => {
  const p = join(dir, "main.jsonl"); mkdirSync(join(dir, "main/subagents"), { recursive: true });
  writeFileSync(join(dir, "main/subagents/agent-1.jsonl"), upTo("design-ask", "vois-patterns", "vois-components", "vois-tokens").map((l) => JSON.stringify(l)).join("\n"));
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
