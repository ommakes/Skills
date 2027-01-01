// Tests for store-plugin.mjs, on a small repo with its own remote. Run: node scripts/store-plugin.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { BRANCH, build, bundledSkills, check, edit, nextVersion, publish } from "./store-plugin.mjs";

const MANIFEST = { name: "vois", version: "1.0.0", description: "d", author: { name: "a" }, homepage: "https://x.test", repository: "https://x.test", supportUrl: "https://x.test", license: "MIT" };
const git = (cwd, ...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@x.test", ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
const png = (w, h) => { const b = Buffer.alloc(33); b.write("\x89PNG\r\n\x1a\n", 0, "latin1"); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; };

function repo() {
  const dir = mkdtempSync(join(tmpdir(), "store-test-")), root = join(dir, "repo"), remote = join(dir, "remote.git");
  git(dir, "init", "-q", "--bare", remote); git(dir, "init", "-q", "-b", "main", root); git(root, "remote", "add", "origin", remote);
  put(root, ".claude-plugin/marketplace.json", JSON.stringify({ plugins: [{ name: "other", skills: ["./no"] }, { name: "vois", skills: ["./one"], hooks: { Stop: [] } }] }));
  put(root, "one/SKILL.md", "---\nname: one\nlicense: MIT\n---\n"); put(root, "one/scripts/a.mjs", "1\n"); put(root, "one/scripts/a.test.mjs", "1\n"); put(root, "one/CHANGELOG.md", "x\n");
  put(root, "two/SKILL.md", "---\nname: two\n---\n"); put(root, "LICENSE", "MIT\n");
  put(root, "store/README.md", "hello\n"); put(root, "store/plugin.json", JSON.stringify(MANIFEST));
  changesTo(root, [], []);
  commit(root, "first");
  return { root, remote };
}
const changesTo = (root, files, changes) => put(root, "store/changes.json", JSON.stringify({ leaveOut: { files }, changes }));
const commit = (root, message) => { git(root, "add", "-A"); git(root, "commit", "-qm", message); };
const released = (remote) => git(remote, "ls-tree", "-r", "--name-only", BRANCH).split("\n");
const quiet = (root) => publish({ root, log: () => {} });
/** The problems after one change to a good build. */
function broken(change) { const { root } = repo(), out = join(root, "../out"); build(out, { root }); change(out); return check(out).join("\n"); }

test("the bundle is the skills the vois entry lists, and nothing untracked, no tests and no hooks", () => {
  const { root } = repo(), out = join(root, "../out");
  put(root, "one/secret.txt", "not tracked");
  build(out, { root });
  assert.deepEqual(check(out), []);
  for (const f of ["skills/one/SKILL.md", "skills/one/scripts/a.mjs", "LICENSE", "README.md", ".claude-plugin/plugin.json"]) assert.ok(existsSync(join(out, f)), f);
  for (const f of ["skills/one/secret.txt", "skills/one/scripts/a.test.mjs", "skills/one/CHANGELOG.md", "skills/two", ".claude-plugin/marketplace.json"]) assert.ok(!existsSync(join(out, f)), f);
  assert.ok(!("hooks" in JSON.parse(readFileSync(join(out, ".claude-plugin/plugin.json"), "utf8"))));
  assert.throws(() => build(out, { root }), /not empty/, "it never writes over a folder");
});

test("a bad skill list stops the build", () => {
  for (const skills of [undefined, [], ["../x"], ["./a/b"], ["./"]]) {
    const { root } = repo();
    put(root, ".claude-plugin/marketplace.json", JSON.stringify({ plugins: [{ name: "vois", skills }] }));
    assert.throws(() => bundledSkills(root), /list of skill folders/, JSON.stringify(skills));
  }
  const { root } = repo();
  put(root, ".claude-plugin/marketplace.json", JSON.stringify({ plugins: [{ name: "vois", skills: ["./gone"] }] }));
  assert.throws(() => build(join(root, "../out"), { root }), /gone: no tracked SKILL\.md/);
});

test("what the directory refuses or holds is a problem", () => {
  const edit = (change) => (out) => { const p = join(out, ".claude-plugin/plugin.json"), m = JSON.parse(readFileSync(p, "utf8")); change(m); writeFileSync(p, JSON.stringify(m)); };
  assert.equal(broken((out) => put(out, "skills/one/fits.json", "x".repeat(256 * 1024 - 1))), "");
  assert.match(broken((out) => put(out, "skills/one/big.json", "x".repeat(256 * 1024))), /big\.json: 262144 bytes/);
  const files = (count) => (out) => { for (let i = 5; i < count; i++) put(out, `skills/one/${i}.md`, "x"); }; // the small build has 5
  assert.equal(broken(files(512)), ""); assert.match(broken(files(513)), /513 files/);
  assert.match(broken((out) => { symlinkSync("SKILL.md", join(out, "skills/one/link.md")); }), /link\.md: is a link/);
  assert.match(broken((out) => put(out, "skills/one/.DS_Store", "x")), /name is not allowed/);
  assert.match(broken((out) => put(out, "skills/one/a.zip", Buffer.from([0x50, 0x4b, 0xff, 0xfe]))), /a\.zip: is not a text file/);
  assert.match(broken((out) => put(out, "skills/one/SKILL.md", "---\nname: one\nlicense: CC-BY 4.0\n---\n")), /says CC-BY 4\.0, and the plugin says MIT/);
  assert.equal(broken((out) => put(out, "skills/one/SKILL.md", "---\nname: one\n---\nlicense: GPL\n")), "", "only the block at the top counts");
  assert.match(broken(edit((m) => { m.name = "vois-design"; })), /It is vois for good/);
  assert.match(broken(edit((m) => { m.hooks = {}; })), /hooks is refused/);
  assert.match(broken(edit((m) => { delete m.supportUrl; })), /supportUrl is missing/);
  assert.match(broken(edit((m) => { m.version = "1.0"; })), /like 1\.2\.3/);
});

test("a change replaces one piece of text, or the lines between two headings, and stops when the text moved", () => {
  const text = "# a\none two\n## b\nx\n## c\ny\n";
  assert.equal(edit(text, { file: "f", find: "one ", replace: "" }), "# a\ntwo\n## b\nx\n## c\ny\n");
  assert.equal(edit(text, { file: "f", find: "two", replace: "$&$1" }), "# a\none $&$1\n## b\nx\n## c\ny\n", "the new text is used as written");
  assert.equal(edit(text, { file: "f", from: "## b", to: "## c", replace: "new\n" }), "# a\none two\nnew\n## c\ny\n");
  for (const bad of [{ find: "gone", replace: "" }, { find: "", replace: "" }, { find: "#", replace: "" }, { from: "## gone", to: "## c", replace: "" }, { from: "## b", to: "# c", replace: "" }]) assert.throws(() => edit(text, { file: "f", ...bad }), /exactly once/, JSON.stringify(bad));
  assert.throws(() => edit(text, { file: "f", from: "## c", to: "## b", replace: "" }), /comes before/);
  assert.throws(() => edit(text, { file: "f", find: "one" }), /no replace/);
});

test("a file is left out of the package only, and nothing in the package may still name it", () => {
  const { root } = repo(), out = (n) => join(root, `../out${n}`), file = "one/scripts/setup.mjs";
  put(root, file, "1\n"); put(root, "one/guide.md", "Run `scripts/setup.mjs`. See my-setup.mjs.\n"); commit(root, "a script");
  changesTo(root, [file], []);
  assert.throws(() => build(out(1), { root }), /setup\.mjs is left out, but these still name it: one\/guide\.md/);
  changesTo(root, [file], [{ file: "one/guide.md", find: "Run `scripts/setup.mjs`. ", replace: "" }]);
  build(out(2), { root });
  assert.ok(!existsSync(join(out(2), "skills", file)) && existsSync(join(root, file)));
  assert.equal(readFileSync(join(out(2), "skills/one/guide.md"), "utf8"), "See my-setup.mjs.\n");
  assert.match(readFileSync(join(root, "one/guide.md"), "utf8"), /^Run/, "the skill keeps its own text");
  changesTo(root, ["one/scripts/moved.mjs"], []);
  assert.throws(() => build(out(3), { root }), /moved\.mjs is not a file in the bundle/);
});

test("the icon goes where the directory looks, and a wrong one is a problem", () => {
  const withIcon = (bytes) => { const { root } = repo(), out = join(root, "../out"); put(root, "store/icon.png", bytes); build(out, { root }); assert.ok(existsSync(join(out, ".claude-plugin/icon.png"))); return check(out).join("\n"); };
  assert.equal(withIcon(png(512, 512)), ""); assert.equal(withIcon(png(2048, 2048)), "");
  assert.match(withIcon(png(512, 513)), /512 by 513/); assert.match(withIcon(png(511, 511)), /511/); assert.match(withIcon(png(2049, 2049)), /2049/);
  assert.match(withIcon(Buffer.from("<svg/>")), /is not a PNG/);
});

test("the next version is the higher of the one asked for and the next patch", () => {
  assert.equal(nextVersion("1.0.0", null), "1.0.0");
  assert.equal(nextVersion("1.0.0", "1.0.0"), "1.0.1");
  assert.equal(nextVersion("1.0.0", "1.0.9"), "1.0.10");
  assert.equal(nextVersion("1.1.0", "1.0.9"), "1.1.0");
  assert.equal(nextVersion("2.0.0", "1.9.9"), "2.0.0");
  assert.equal(nextVersion("1.0.10", "1.0.9"), "1.0.10");
});

test("publish makes the branch, adds to it, skips a release with no change, and leaves the checkout alone", () => {
  const { root, remote } = repo();
  assert.equal(quiet(root), "1.0.0");
  const first = git(remote, "rev-parse", BRANCH);
  assert.deepEqual(released(remote), [".claude-plugin/plugin.json", "LICENSE", "README.md", "skills/one/SKILL.md", "skills/one/scripts/a.mjs"]);
  assert.equal(quiet(root), null);
  put(root, "two/SKILL.md", "---\nname: two\n---\nnot in the bundle\n"); commit(root, "other skill");
  assert.equal(quiet(root), null);
  assert.equal(git(remote, "rev-parse", BRANCH), first);
  unlinkSync(join(root, "one/scripts/a.mjs")); put(root, "one/b.md", "b\n"); commit(root, "change");
  assert.equal(quiet(root), "1.0.1");
  assert.deepEqual(released(remote), [".claude-plugin/plugin.json", "LICENSE", "README.md", "skills/one/SKILL.md", "skills/one/b.md"]);
  assert.equal(JSON.parse(git(remote, "show", `${BRANCH}:.claude-plugin/plugin.json`)).version, "1.0.1");
  assert.equal(git(remote, "rev-parse", `${BRANCH}^`), first, "the history is kept");
  assert.equal(git(root, "status", "--porcelain"), ""); assert.equal(git(root, "branch", "--show-current"), "main"); assert.equal(git(root, "branch"), "* main");
});

test("publish refuses uncommitted work and a build with a problem, and pushes nothing", () => {
  const { root, remote } = repo();
  put(root, "one/new.md", "x");
  assert.throws(() => quiet(root), /uncommitted/);
  put(root, "one/new.md", "x".repeat(300 * 1024)); commit(root, "too big");
  assert.throws(() => quiet(root), /new\.md: 307200 bytes/);
  assert.equal(git(remote, "branch"), "");
});
