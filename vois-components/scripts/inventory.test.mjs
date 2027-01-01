// Tests for inventory.mjs. Run: node vois-components/scripts/inventory.test.mjs
// Each guard has a test that tries to get past it. See CLAUDE.md "Guards need a test from the other side".
// The parity tests need the `typescript` package. Locally they report skipped without it; in CI (CI is set) a missing
// typescript fails them, so a quiet skip cannot hide a drift between the two engines.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { buildInventory, findLocal, maskSource, extractText, extractTs, loadTypescript, parseJsonc, importStatement, LIMITS, main } from "./inventory.mjs";
import { norm } from "./retrieval.mjs";
import { main as query, loadAll } from "./query.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "..", "..");
const TS = loadTypescript(ROOT) ?? loadTypescript(join(ROOT, "registry"));
const made = [];
const SKIP_TS = TS || process.env.CI ? false : "typescript is not installed here (npm i --no-save --no-package-lock typescript@5.9.3)";

/** A project on disk: { "src/components/ui/button.tsx": "..." }. */
function project(files) {
  const dir = mkdtempSync(join(tmpdir(), "vois-inventory-"));
  made.push(dir);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}
test.after(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

const TSCONFIG = '{ // comments and trailing commas are allowed\n "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"], }, },\n}';
const SHADCN = JSON.stringify({ aliases: { ui: "@/components/ui", components: "@/components" } });
const BASE = { "tsconfig.json": TSCONFIG, "components.json": SHADCN };
const inv = (files, opts = { typescript: null }) => buildInventory(project({ ...BASE, ...files }), opts);
const find = (i, name, others = []) => findLocal(i, { names: [name], others });
const names = (i) => i.components.map((c) => c.name);

// ---------- config ----------

test("parseJsonc reads comments and trailing commas, and keeps // inside a string", () => {
  assert.deepEqual(parseJsonc('{ /* a */ "u": "http://x//y", // c\n "n": [1, 2,], }'), { u: "http://x//y", n: [1, 2] });
});

test("parseJsonc rejects what is not JSON, and an unterminated comment", () => {
  assert.throws(() => parseJsonc("{ a: 1 }"));
  assert.throws(() => parseJsonc("{ /* never closed }"));
});

test("a path alias gives the import path, and a file no alias reaches gives none", () => {
  const i = inv({ "src/components/ui/button.tsx": "export function Button() { return <button/>; }", "components/plain.tsx": "export function Plain() { return <i/>; }" });
  const b = find(i, "Button").selected;
  assert.equal(b.importPath, "@/components/ui/button");
  assert.equal(b.import, 'import { Button } from "@/components/ui/button"');
  const p = find(i, "Plain").selected;
  assert.equal(p.importPath, null);
  assert.equal(p.import, null);
});

test("tsconfig extends: paths come from the parent, a child baseUrl moves them", () => {
  const dir = project({
    "tsconfig.base.json": '{ "compilerOptions": { "paths": { "~/*": ["./src/*"] } } }',
    "tsconfig.json": '{ "extends": "./tsconfig.base", "compilerOptions": {} }',
    "src/components/card.tsx": "export const Card = () => <div/>;",
  });
  made.push(dir);
  assert.equal(find(buildInventory(dir, { typescript: null }), "Card").selected.importPath, "~/components/card");
});

test("a tsconfig that does not parse is a problem, not a crash, and import paths are then null", () => {
  const i = buildInventory(project({ "tsconfig.json": "{ nope", "src/components/button.tsx": "export function Button() {}" }), { typescript: null });
  assert.ok(i.problems.some((p) => /tsconfig\.json: not valid JSON/.test(p)));
  assert.equal(find(i, "Button").selected.importPath, null);
});

test("an extends cycle and a non-relative extends do not hang or widen anything", () => {
  const cycle = project({ "tsconfig.json": '{ "extends": "./a" }', "a.json": '{ "extends": "./tsconfig" }', "src/components/x.tsx": "export function X() {}" });
  assert.equal(buildInventory(cycle, { typescript: null }).components.length, 1);
  const pkg = buildInventory(project({ "tsconfig.json": '{ "extends": "@acme/tsconfig" }', "src/components/x.tsx": "export function X() {}" }), { typescript: null });
  assert.ok(pkg.problems.some((p) => /not a relative file/.test(p)));
});

test("an alias that leaves the project, or one with no prefix, is dropped", () => {
  const i = buildInventory(project({
    "tsconfig.json": '{ "compilerOptions": { "baseUrl": ".", "paths": { "@out/*": ["../elsewhere/*"], "*": ["./src/*"] } } }',
    "src/components/x.tsx": "export function X() {}",
  }), { typescript: null });
  assert.equal(find(i, "X").selected.importPath, null);
});

test("components.json names a folder no tsconfig path reaches: reported, and the default folders are still read", () => {
  const i = buildInventory(project({ "components.json": SHADCN, "components/y.tsx": "export function Y() {}" }), { typescript: null });
  assert.ok(i.problems.some((p) => /components\.json: alias "@\/components\/ui"/.test(p)));
  assert.equal(find(i, "Y").state, "match");
});

// ---------- scanning ----------

test("node_modules, build output and symlinks are not read", () => {
  const dir = project({
    ...BASE,
    "src/components/ok.tsx": "export function Ok() {}",
    "src/components/node_modules/lib/x.tsx": "export function InModules() {}",
    "src/components/dist/x.tsx": "export function InDist() {}",
    "outside/secret.tsx": "export function Linked() {}",
  });
  symlinkSync(join(dir, "outside"), join(dir, "src/components/link"));
  const i = buildInventory(dir, { typescript: null });
  assert.deepEqual(names(i), ["Ok"]);
  assert.equal(i.skipped.links, 1);
  assert.equal(i.complete, false, "a skipped link means the scan did not see everything");
  assert.ok(i.problems.some((p) => /1 link not followed/.test(p)));
});

test("a symlink on the way to a scan folder is not followed: src -> outside reads nothing outside", () => {
  const dir = project({ ...BASE });
  const outside = project({ "components/Secret.tsx": "export function Secret() {}" });
  symlinkSync(outside, join(dir, "src"));
  const i = buildInventory(dir, { typescript: null });
  assert.deepEqual(names(i), []);
  assert.equal(i.complete, false);
  assert.ok(i.problems.some((p) => /link or leaves the project/.test(p)));
  assert.equal(find(i, "Secret").state, "not_found");
});

test("a components.json alias that climbs out of the project reads nothing outside", () => {
  const outside = project({ "Leak.tsx": "export function Leak() {}" });
  const dir = project({ "tsconfig.json": TSCONFIG, "components.json": JSON.stringify({ aliases: { ui: "@/../../" + outside.split("/").slice(-1)[0] } }) });
  const i = buildInventory(dir, { typescript: null });
  assert.deepEqual(names(i), []);
  assert.equal(i.complete, false);
});

test("the project folder itself may be a symlink", () => {
  const dir = project({ ...BASE, "src/components/a.tsx": "export function A() {}" });
  const holder = project({});
  symlinkSync(dir, join(holder, "current"));
  assert.deepEqual(names(buildInventory(join(holder, "current"), { typescript: null })), ["A"]);
});

test("tests, stories and declaration files are not components", () => {
  const i = inv({ "src/components/a.tsx": "export function A() {}", "src/components/a.test.tsx": "export function ATest() {}", "src/components/a.stories.tsx": "export function AStory() {}", "src/components/a.d.ts": "export function ADecl(): void;" });
  assert.deepEqual(names(i), ["A"]);
});

test("no component folder: nothing found, and the answer says it is not proof", () => {
  const i = buildInventory(project({ "tsconfig.json": TSCONFIG, "src/features/button.tsx": "export function Button() {}" }), { typescript: null });
  assert.equal(i.complete, false);
  assert.ok(i.problems.some((p) => /no component folder found/.test(p)));
  const r = find(i, "Button");
  assert.equal(r.state, "not_found");
  assert.equal(r.complete, false);
  assert.match(r.rationale, /not proof/);
});

test("a scan that hits the file limit is incomplete", () => {
  const files = {};
  for (let k = 0; k < 5; k++) files[`src/components/c${k}.tsx`] = `export function C${k}() {}`;
  const keep = LIMITS.files;
  LIMITS.files = 3;
  try {
    const i = inv(files);
    assert.equal(i.complete, false);
    assert.ok(i.problems.some((p) => /stopped at a limit/.test(p)));
  } finally { LIMITS.files = keep; }
});

test("a file over the size limit is skipped and counted", () => {
  const keep = LIMITS.bytes;
  LIMITS.bytes = 50;
  try {
    const i = inv({ "src/components/big.tsx": `export function Big() {}\n${"// pad\n".repeat(20)}`, "src/components/s.tsx": "export function S() {}" });
    assert.deepEqual(names(i), ["S"]);
    assert.equal(i.skipped.large, 1);
    assert.equal(i.complete, false, "a file that was not read means a missing name is not proof");
    assert.ok(i.problems.some((p) => /1 file over 50 bytes not read/.test(p)));
    assert.match(find(i, "Big").rationale, /not proof/);
  } finally { LIMITS.bytes = keep; }
});

test("a path that is not a folder is reported", () => {
  assert.ok(buildInventory(join(tmpdir(), "vois-inventory-nowhere"), { typescript: null }).problems[0].endsWith("not a folder"));
});

// ---------- matching ----------

test("exact: the project exports the name", () => {
  const r = find(inv({ "src/components/ui/button.tsx": "export function Button() {}\nexport const buttonVariants = () => '';" }), "Button");
  assert.equal(r.state, "match");
  assert.equal(r.selected.via, "exact");
});

test("any alias of the component counts, in any spelling: vois-button finds VoisButton", () => {
  const i = inv({ "src/components/vois-button.tsx": "export function VoisButton() {}" });
  assert.equal(findLocal(i, { names: ["Button", "vois-button"] }).selected.name, "VoisButton");
});

test("renamed by file: ui/button.tsx exporting Btn", () => {
  const r = find(inv({ "src/components/ui/button.tsx": "export function Btn() {}" }), "Button");
  assert.equal(r.state, "match");
  assert.equal(r.selected.via, "file");
  assert.equal(r.selected.name, "Btn");
});

test("a file named for it that exports two components is ambiguous, not a pick", () => {
  const r = find(inv({ "src/components/ui/button.tsx": "export function Btn() {}\nexport function BtnIcon() {}" }), "Button");
  assert.equal(r.state, "ambiguous");
  assert.equal(r.candidates.length, 2);
});

test("wrapper: AcmeButton renders <Button>", () => {
  const r = find(inv({ "src/components/acme-button.tsx": "import { Button } from './ui/button';\nexport function AcmeButton() { return <Button />; }" }), "Button");
  assert.equal(r.state, "match");
  assert.equal(r.selected.via, "wrapper");
  assert.equal(r.selected.renders, "Button");
});

test("a name that holds the word but renders none of it is only similar, and not a match", () => {
  const r = find(inv({ "src/components/acme-button.tsx": "export function AcmeButton() { return <a href='#'/>; }" }), "Button");
  assert.equal(r.state, "not_found");
  assert.deepEqual(r.similar.map((s) => s.name), ["AcmeButton"]);
});

test("exact beats a wrapper, and the wrapper is listed beside it", () => {
  const r = find(inv({
    "src/components/ui/button.tsx": "export function Button() {}",
    "src/components/acme-button.tsx": "export function AcmeButton() { return <Button />; }",
  }), "Button");
  assert.equal(r.selected.name, "Button");
  assert.deepEqual(r.also.map((w) => w.name), ["AcmeButton"]);
});

test("two exports of the name in different files are ambiguous: both listed, none selected", () => {
  const r = find(inv({ "src/components/ui/button.tsx": "export function Button() {}", "src/components/common/button.tsx": "export const Button = () => null;" }), "Button");
  assert.equal(r.state, "ambiguous");
  assert.equal(r.selected, null);
  assert.deepEqual(r.candidates.map((c) => c.file), ["src/components/common/button.tsx", "src/components/ui/button.tsx"]);
});

test("the same name twice in one file is one candidate", () => {
  const r = find(inv({ "src/components/button.tsx": "export function Button() {}\nexport default Button;" }), "Button");
  assert.equal(r.state, "match");
});

test("other components' names are not taken for this one: ButtonGroup and IconButton are not Button", () => {
  const files = { "src/components/button-group.tsx": "export function ButtonGroup() { return <Button/>; }", "src/components/icon-button.tsx": "export function IconButton() { return <Button/>; }" };
  const others = ["ButtonGroup", "IconButton"];
  assert.equal(find(inv(files), "Button", others).state, "not_found");
  assert.deepEqual(find(inv(files), "Button", others).similar, []);
  // and the guard matters: without the other names, IconButton reads as a Button wrapper
  assert.equal(find(inv(files), "Button").state, "ambiguous");
});

test("a longer component name covers the shorter one inside it: AcmeAlertDialog is not a Dialog wrapper", () => {
  const i = inv({ "src/components/acme-alert-dialog.tsx": "export function AcmeAlertDialog() { return <Dialog/>; }" });
  assert.equal(find(i, "Dialog", ["AlertDialog"]).state, "not_found");
  // it renders <Dialog>, not an AlertDialog, so for AlertDialog it is only a similar name
  assert.equal(find(i, "AlertDialog", ["Dialog"]).state, "not_found");
  const w = inv({ "src/components/acme-alert-dialog.tsx": "export function AcmeAlertDialog() { return <AlertDialog/>; }" });
  assert.equal(find(w, "AlertDialog", ["Dialog"]).selected.via, "wrapper");
  assert.equal(find(w, "Dialog", ["AlertDialog"]).state, "not_found");
});

test("whole words only: Dialogue is not Dialog, and Button is not inside Buttons", () => {
  const i = inv({ "src/components/a.tsx": "export function Dialogue() { return <Dialog/>; }\nexport function Buttons() { return <Button/>; }" });
  assert.equal(find(i, "Dialog").state, "not_found");
  assert.equal(find(i, "Button").state, "not_found");
});

test("a name no one exports is not_found, with the scan marked complete", () => {
  const r = find(inv({ "src/components/a.tsx": "export function A() {}" }), "Dialog");
  assert.equal(r.state, "not_found");
  assert.equal(r.complete, true);
});

test("constants and hooks are not components, and CTA, FAQ and KPI are", () => {
  assert.deepEqual(names(inv({ "src/components/a.tsx": "export const MAX_ITEMS = 3;\nexport const useThing = () => 1;\nexport function Real() {}" })), ["Real"]);
  assert.deepEqual(names(inv({ "src/components/a.tsx": "export function CTA() {}\nexport const FAQ = () => null;\nexport const KPI2 = () => null;" })), ["CTA", "FAQ", "KPI2"]);
});

test("a NodeNext barrel that writes ./button.js for button.tsx is still one candidate", () => {
  const i = inv({ "src/components/ui/button.tsx": "export function Button() {}", "src/components/ui/index.ts": "export { Button } from './button.js';" });
  const r = find(i, "Button");
  assert.equal(r.state, "match");
  assert.deepEqual(r.selected.barrels, ["src/components/ui/index.ts"]);
});

test("a barrel at the alias root keeps /index, since the bare alias is not covered by its pattern", () => {
  const dir = project({
    "tsconfig.json": '{ "compilerOptions": { "paths": { "@components/*": ["./src/components/*"] } } }',
    "src/components/index.tsx": "export function Root() {}",
    "src/components/ui/index.tsx": "export function Deep() {}",
  });
  const i = buildInventory(dir, { typescript: null });
  assert.equal(find(i, "Root").selected.importPath, "@components/index");
  assert.equal(find(i, "Deep").selected.importPath, "@components/ui");
});

test("an alias folder that starts with two dots is inside the project", () => {
  const dir = project({ "tsconfig.json": '{ "compilerOptions": { "paths": { "@/*": ["./..lib/*"] } } }', "components.json": SHADCN, "..lib/components/x.tsx": "export function X() {}" });
  assert.equal(find(buildInventory(dir, { typescript: null }), "X").selected.importPath, "@/components/x");
});

// ---------- barrels and re-exports ----------

test("a barrel that re-exports a component does not make a second candidate", () => {
  const i = inv({
    "src/components/ui/button.tsx": "export function Button() {}",
    "src/components/ui/index.ts": "export * from './button';",
    "src/components/index.ts": "export { Button } from './ui';",
  });
  const r = find(i, "Button");
  assert.equal(r.state, "match");
  assert.deepEqual(r.selected.barrels, ["src/components/index.ts", "src/components/ui/index.ts"]);
});

test("a re-export under a new name is a candidate for that name", () => {
  const i = inv({ "src/components/acme-button.tsx": "export default function AcmeButton() {}", "src/components/index.ts": "export { default as PrimaryAction } from './acme-button';" });
  const r = find(i, "PrimaryAction");
  assert.equal(r.state, "match");
  assert.equal(r.selected.file, "src/components/index.ts");
});

test("a re-export from a package is a candidate: the project's own entry point for it", () => {
  const r = find(inv({ "src/components/index.ts": "export { Button } from '@acme/ui';" }), "Button");
  assert.equal(r.state, "match");
  assert.equal(r.selected.file, "src/components/index.ts");
});

test("a barrel cycle does not hang", () => {
  const i = inv({ "src/components/a/index.ts": "export * from '../b';", "src/components/b/index.ts": "export * from '../a';" });
  assert.equal(find(i, "Button").state, "not_found");
});

// ---------- reading exports ----------

const kinds = (r) => r.exports.map((e) => `${e.kind}:${e.name}`).sort();

test("text engine: default exports, wrapped defaults, and anonymous ones named from the file", () => {
  assert.deepEqual(kinds(extractText("export default function Card() {}", "card.tsx")), ["default:Card"]);
  assert.deepEqual(kinds(extractText("const Card = () => null;\nexport default memo(Card);", "card.tsx")), ["default:Card"]);
  assert.deepEqual(kinds(extractText("export default function () {}", "/p/info-card.tsx")), ["default:InfoCard"]);
  assert.deepEqual(kinds(extractText("export default class extends Base {}", "/p/info-card.tsx")), ["default:InfoCard"]);
  assert.deepEqual(kinds(extractText("export default forwardRef(function Foo() {})", "/p/ui/button/index.tsx")), ["default:Button"]);
});

test("text engine: only real exports count", () => {
  const src = [
    "// export function Commented() {}",
    "/* export const AlsoCommented = 1; */",
    "const s = 'export function InString() {}';",
    "module.export { NotAnExport };",
    "export type { OnlyType } from './t';",
    "export type Alias = string;",
    "export interface Props {}",
    "export functionality();",
    "export function Real() {}",
    "export { type Skipped, Kept };",
  ].join("\n");
  assert.deepEqual(kinds(extractText(src, "x.tsx")), ["named:Kept", "named:Real"]);
});

test("text engine: an apostrophe in JSX text does not hide the code below it, and a quote does not run past its line", () => {
  const src = "export function A() { return <p>don't</p>; }\n// it's fine\nexport function B() { return <Button/>; }\nconst s = \"export const Hidden = 1\";\nexport const C = 2;";
  const r = extractText(src, "x.tsx");
  assert.deepEqual(kinds(r), ["named:A", "named:B", "named:C"]);
  assert.deepEqual(r.tags, ["Button"]);
});

test("text engine: an export, a re-export and a tag written inside a string are not read", () => {
  const src = "const a = 'export { Fake } from \"./x\"';\nconst b = \"export * from './y'\";\nconst c = `export default Ghost; <Phantom />`;\nexport const Real = 1;";
  const r = extractText(src, "x.tsx");
  assert.deepEqual(kinds(r), ["named:Real"]);
  assert.deepEqual([r.reexports, r.stars, r.tags], [[], [], []]);
});

test("text engine: a generic type argument and a non-JSX file are not tags", () => {
  assert.deepEqual(extractText("export const A = forwardRef<ButtonProps>(() => <div/>);\nconst x: Array<Item> = [];", "a.tsx").tags, []);
  assert.deepEqual(extractText("export const A = 1; const b = <Button/>;", "a.ts").tags, []);
});

test("text engine: default export forms", () => {
  const one = (src) => kinds(extractText(src, "/p/info-card.tsx"));
  assert.deepEqual(one("export default React.memo(Foo);"), ["default:Foo"]);
  assert.deepEqual(one("export default () => <div/>;"), ["default:InfoCard"]);
  assert.deepEqual(one("export default async () => null;"), ["default:InfoCard"]);
  assert.deepEqual(one("export default { a: 1 };"), ["default:InfoCard"]);
  assert.deepEqual(one("export default Foo.Bar;"), ["default:InfoCard"]);
  assert.deepEqual(one("export default React;"), ["default:React"]);
  assert.deepEqual(one("export default memo(Foo);"), ["default:Foo"]);
});

test("text engine: JSX tags, including a dotted one", () => {
  assert.deepEqual(extractText("const a = <Dialog.Root><Button/><div/></Dialog.Root>;", "x.tsx").tags, ["Button", "Dialog"]);
});

test("the text and TypeScript engines agree on one set of tricky files", { skip: SKIP_TS }, () => {
  assert.ok(TS, "typescript must be installed in CI");
  const files = {
    "a.tsx": "export function A() { return <B.C><D/></B.C>; }\nexport const E = () => <F/>;\nexport class G {}\nexport default memo(A);",
    "b.tsx": "const H = 1;\nexport { H, H as I, type J };\nexport { K } from './k';\nexport { default as L } from './l';\nexport * from './m';\nexport * as N from './n';",
    "c.tsx": "export default function () { return null; }",
    "d.ts": "export type T = string;\nexport interface P {}\nexport enum En { A }\nexport const lower = 1;\nexport const UPPER_CASE = 2;",
    "e.tsx": "// export function C() {}\nexport default forwardRef(function Foo() { return null; });",
    "f.tsx": "export { Alpha as default };\nconst Alpha = () => null;",
    "g.tsx": "export default React.memo(Foo);",
    "h.tsx": "export default () => <div/>;",
    "i.tsx": "export default { a: 1 };",
    "j.tsx": "export default Foo.Bar;",
    "k.tsx": "export default async () => null;",
    "l.tsx": "export const A = forwardRef<ButtonProps>(() => <Card/>);",
  };
  for (const [file, src] of Object.entries(files)) {
    const strip = (r) => ({ exports: r.exports.map((e) => `${e.kind}:${e.name}`).sort(), reexports: r.reexports.map((e) => `${e.name}<${e.imported}<${e.from}`).sort(), stars: r.stars.sort(), tags: r.tags });
    assert.deepEqual(strip(extractText(src, `/p/${file}`)), strip(extractTs(TS, src, `/p/${file}`)), file);
  }
});

test("the same project gives the same components with either engine", { skip: SKIP_TS }, () => {
  assert.ok(TS, "typescript must be installed in CI");
  const files = {
    "src/components/ui/button.tsx": "export function Button() {}\nexport const buttonVariants = () => '';",
    "src/components/ui/index.ts": "export * from './button';",
    "src/components/acme.tsx": "export default function Acme() { return <Button/>; }",
  };
  const dir = project({ ...BASE, ...files });
  const a = buildInventory(dir, { typescript: null });
  const b = buildInventory(dir, { typescript: TS });
  assert.equal(a.engine, "text");
  assert.equal(b.engine, "typescript");
  assert.deepEqual(a.components, b.components);
});

// ---------- the project's TypeScript ----------

const STUB = "module.exports = { createSourceFile() { throw new Error('boom'); }, ScriptKind: {}, SyntaxKind: {} };";

test("a project without typescript gets the text scan", () => {
  const dir = project({ ...BASE, "src/components/a.tsx": "export function A() {}" });
  // the parent folders of a temp dir hold no typescript, but the machine may: only assert the shape
  const i = buildInventory(dir);
  assert.ok(["text", "typescript"].includes(i.engine));
  assert.equal(buildInventory(dir, { typescript: null }).engine, "text");
});

test("a project's own typescript is found by its node_modules, and used", () => {
  const dir = project({ ...BASE, "node_modules/typescript/package.json": '{"name":"typescript","main":"index.js"}', "node_modules/typescript/index.js": STUB, "src/components/a.tsx": "export function A() {}" });
  assert.equal(typeof loadTypescript(dir)?.createSourceFile, "function");
});

test("the output names the typescript file that was loaded, and --no-ts loads none", () => {
  const dir = project({ ...BASE, "node_modules/typescript/package.json": '{"name":"typescript","main":"index.js"}', "node_modules/typescript/index.js": STUB, "src/components/a.tsx": "export function A() {}" });
  const i = buildInventory(dir);
  assert.match(i.typescriptFrom, /node_modules\/typescript\/index\.js$/);
  assert.match(main([dir]).out, /using .*node_modules\/typescript\/index\.js/);
  const off = buildInventory(dir, { typescript: null });
  assert.equal(off.typescriptFrom, undefined);
  assert.equal(off.engine, "text");
});

test("a typescript that fails on a file falls back to the text scan for it, and says so", () => {
  const dir = project({ ...BASE, "node_modules/typescript/package.json": '{"name":"typescript","main":"index.js"}', "node_modules/typescript/index.js": STUB, "src/components/a.tsx": "export function A() {}" });
  const i = buildInventory(dir);
  assert.equal(i.engine, "typescript+text");
  assert.deepEqual(names(i), ["A"]);
  assert.ok(i.problems.some((p) => /text scan read those/.test(p)));
});

test("a typescript that will not load, or is not typescript, is ignored", () => {
  const broken = project({ "node_modules/typescript/package.json": '{"name":"typescript","main":"index.js"}', "node_modules/typescript/index.js": "throw new Error('no');" });
  assert.equal(loadTypescript(broken), null);
  const fake = project({ "node_modules/typescript/package.json": '{"name":"typescript","main":"index.js"}', "node_modules/typescript/index.js": "module.exports = {};" });
  assert.equal(loadTypescript(fake), null);
});

// ---------- the command line ----------

test("main: exit 0 found, 2 ambiguous, 3 not found, 1 bad usage", () => {
  const ok = project({ ...BASE, "src/components/ui/button.tsx": "export function Button() {}" });
  const two = project({ ...BASE, "src/components/a/button.tsx": "export function Button() {}", "src/components/b/button.tsx": "export function Button() {}" });
  assert.equal(main([ok, "Button", "--no-ts"]).code, 0);
  assert.equal(main([two, "Button", "--no-ts"]).code, 2);
  assert.equal(main([ok, "Dialog", "--no-ts"]).code, 3);
  assert.equal(main([]).code, 1);
  assert.equal(main([ok, "--bogus"]).code, 1);
  assert.equal(main([join(tmpdir(), "vois-inventory-nowhere"), "Button"]).code, 1);
});

test("main --json is parseable and carries the engine", () => {
  const ok = project({ ...BASE, "src/components/ui/button.tsx": "export function Button() {}" });
  const j = JSON.parse(main([ok, "Button", "--no-ts", "--json"]).out);
  assert.equal(j.result.state, "match");
  assert.equal(j.inventory.engine, "text");
});

test("the CLI runs as a script", () => {
  const ok = project({ ...BASE, "src/components/ui/button.tsx": "export function Button() {}" });
  const r = spawnSync(process.execPath, [join(here, "inventory.mjs"), ok, "Button", "--no-ts"], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /import \{ Button \} from "@\/components\/ui\/button"/);
});

test("norm here is the same norm query.mjs uses", () => {
  assert.equal(norm("Alert Dialog"), norm("alert-dialog"));
  assert.equal(importStatement({ name: "X", kind: "default", importPath: "@/x" }), 'import X from "@/x"');
});

// ---------- query.mjs --local ----------

const ALL = loadAll();
const q = (...args) => query(args, ALL);

test("query --local: a component the project has leads the packet, and exit is 0", () => {
  const dir = project({ ...BASE, "src/components/ui/button.tsx": "export function Button() {}" });
  const r = q("Button", "--local", dir, "--no-ts");
  assert.equal(r.code, 0);
  assert.match(r.out, /^MOTION CHECK [^]*?\n\nLOCAL /);
  assert.match(r.out, /source     local/);
  assert.match(r.out, /use        import \{ Button \} from "@\/components\/ui\/button"/);
  assert.match(r.out, /VOIS PACKET {2}component: Button/);
});

test("query --local: the index knows it and the project does not: source registry, still exit 0", () => {
  const dir = project({ ...BASE, "src/components/ui/button.tsx": "export function Button() {}" });
  const j = JSON.parse(q("Dialog", "--local", dir, "--no-ts", "--json").out);
  assert.equal(q("Dialog", "--local", dir, "--no-ts").code, 0);
  assert.equal(j.local.state, "not_found");
  assert.equal(j.local.source, "registry");
  assert.equal(j.local.registryItem, "vois-dialog");
  assert.equal(j.component, "Dialog");
});

test("query --local: an incomplete scan says so in the next step", () => {
  const dir = project({ "tsconfig.json": TSCONFIG });
  assert.match(q("Dialog", "--local", dir, "--no-ts").out, /scan was incomplete: check by hand first/);
});

test("query --local: two equally good local components exit 2 and pick none", () => {
  const dir = project({ ...BASE, "src/components/a/button.tsx": "export function Button() {}", "src/components/b/button.tsx": "export function Button() {}" });
  const r = q("Button", "--local", dir, "--no-ts");
  assert.equal(r.code, 2);
  assert.match(r.out, /state      ambiguous/);
  assert.doesNotMatch(r.out, /^use /m);
  assert.match(r.out, /Do not pick/);
});

test("query --local: a product component the index has never heard of is found, and says so", () => {
  const dir = project({ ...BASE, "src/components/pricing-card.tsx": "export function PricingCard() {}" });
  const r = q("PricingCard", "--local", dir, "--no-ts");
  assert.equal(r.code, 0);
  assert.match(r.out, /not in the Vois index: it is the project's own component/);
  assert.equal(q("Nothing", "--local", dir, "--no-ts").code, 3);
});

test("query --local: a renamed wrapper is found for the Vois name", () => {
  const dir = project({ ...BASE, "src/components/acme-button.tsx": "export function AcmeButton() { return <Button/>; }" });
  const j = JSON.parse(q("Button", "--local", dir, "--no-ts", "--json").out);
  assert.equal(j.local.state, "match");
  assert.equal(j.local.selected.name, "AcmeButton");
  assert.equal(j.local.selected.via, "wrapper");
});

test("query --local: IconButton in the project is not a Button, because the index names it as its own component", () => {
  const dir = project({ ...BASE, "src/components/icon-button.tsx": "export function IconButton() { return <Button/>; }" });
  assert.equal(JSON.parse(q("Button", "--local", dir, "--no-ts", "--json").out).local.state, "not_found");
  assert.equal(JSON.parse(q("IconButton", "--local", dir, "--no-ts", "--json").out).local.state, "match");
});

test("query --local: a project's Radio is not RadioGroup, and a menu is not a DropdownMenu", () => {
  const dir = project({ ...BASE, "src/components/radio.tsx": "export function Radio() {}", "src/components/menu.tsx": "export function Menu() {}" });
  assert.equal(JSON.parse(q("RadioGroup", "--local", dir, "--no-ts", "--json").out).local.state, "not_found");
  assert.equal(JSON.parse(q("DropdownMenu", "--local", dir, "--no-ts", "--json").out).local.state, "not_found");
  // and it still finds them by the name the project uses
  assert.equal(JSON.parse(q("Radio", "--local", dir, "--no-ts", "--json").out).local.state, "match");
});

test("query --local alone lists the project's components", () => {
  const dir = project({ ...BASE, "src/components/a.tsx": "export function A() {}" });
  const r = q("--local", dir, "--no-ts");
  assert.equal(r.code, 0);
  assert.match(r.out, /LOCAL INVENTORY/);
  assert.match(r.out, / {2}A {2}src\/components\/a\.tsx/);
});

test("query --local: bad usage fails", () => {
  const dir = project({ ...BASE });
  assert.equal(q("--local", dir, "--jobs").code, 1);
  assert.equal(q("Button", "--no-ts").code, 1);
  assert.equal(q("Button", "--local").code, 1);
  assert.equal(q("Button", "--local", dir, "--local", dir).code, 1);
  assert.equal(q("Button", "--local", join(tmpdir(), "vois-inventory-nowhere")).code, 1);
  assert.equal(q("--local", join(tmpdir(), "vois-inventory-nowhere")).code, 1);
});

test("query without --local is unchanged", () => {
  const r = q("Button");
  assert.equal(r.code, 0);
  assert.match(r.out, /^MOTION CHECK [^]*?\n\nVOIS PACKET {2}component: Button/);
});

test("the mask keeps the length of the source, so an index into one is an index into the other", () => {
  const src = "// a comment with 'quotes\nexport const A = 1; /* block\ncomment */ export const B = \"x\";";
  const { src: out, inString } = maskSource(src);
  assert.equal(out.length, src.length);
  assert.equal(inString.length, src.length);
});
