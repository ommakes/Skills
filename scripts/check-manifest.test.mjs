import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { check, skillFolders, PUBLIC } from "./check-manifest.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "check-manifest.mjs");
const good = () => ({ ...PUBLIC, description: "x", skills: [{ name: "a", path: "a", tags: ["design"] }, { name: "b", path: "grp/b" }] });
const folders = ["a", "grp/b"];
const exists = (p) => folders.includes(p);

test("a correct public manifest passes", () => assert.deepEqual(check(good(), folders, exists), []));

test("the private manifest identity fails: repository, url and license", () => {
  const m = { ...good(), repository: "ommakes/vois-skills", url: "https://github.com/ommakes/vois-skills", license: "Proprietary — Personify Labs" };
  assert.equal(check(m, folders, exists).length, 3);
});

test("a premium tag fails, in any casing", () => {
  const m = good(); m.skills[0].tags = ["design", "Premium"];
  assert.match(check(m, folders, exists).join("\n"), /premium/);
  for (const t of [" premium", "premium "]) { const n = good(); n.skills[0].tags = [t]; assert.match(check(n, folders, exists).join("\n"), /premium/, JSON.stringify(t)); }
  const k = good(); k.skills[0].premium = true;
  assert.match(check(k, folders, exists).join("\n"), /premium/);
});

test("a path that leaves the repo fails even if a SKILL.md exists there", () => {
  for (const bad of ["../x", "a/../../x", "/tmp/x", "C:/x", "C:\\x"]) {
    const m = good(); m.skills.push({ name: "esc", path: bad });
    assert.match(check(m, folders, () => true).join("\n"), /outside the repo/, bad);
  }
});

test("an entry whose folder is missing fails (private-only skills)", () => {
  const m = good(); m.skills.push({ name: "vois-loop", path: "vois-loop" });
  assert.match(check(m, folders, exists).join("\n"), /vois-loop points at vois-loop/);
});

test("a skill folder that is not listed fails (dropped public skills)", () => {
  const m = good(); m.skills.pop();
  assert.match(check(m, folders, exists).join("\n"), /grp\/b\/SKILL\.md exists but no entry/);
});

test("path spellings are one path: ./a, a/ and a\\ all match a", () => {
  for (const spelled of ["./a", "a/", "a\\"]) {
    const m = good(); m.skills[0].path = spelled;
    assert.deepEqual(check(m, folders, (p) => exists(p)), [], spelled);
  }
});

test("a path or a name listed twice fails", () => {
  const m = good(); m.skills.push({ name: "a", path: "a" });
  const out = check(m, folders, exists).join("\n");
  assert.match(out, /name a is listed twice/); assert.match(out, /path a is listed twice/);
});

test("wrong types fail closed: tags, skills, entries, the whole file", () => {
  const m = good(); m.skills[0].tags = "premium";
  assert.match(check(m, folders, exists).join("\n"), /tags is not a list/);
  assert.match(check({ ...PUBLIC, skills: "x" }, folders, exists).join("\n"), /skills is not a list/);
  const e = good(); e.skills.push(null, { name: 3, path: "z" });
  assert.equal(check(e, folders, exists).filter((p) => /needs a string/.test(p)).length, 2);
  for (const bad of [null, [], "x", 3]) assert.equal(check(bad, folders, exists).length, 1);
});

test("a missing or malformed file exits 1 on a real checkout", () => {
  const root = mkdtempSync(join(tmpdir(), "manifest-"));
  execFileSync("git", ["init", "-q"], { cwd: root });
  const run = () => spawnSync("node", [SCRIPT, "--root", root], { encoding: "utf8" });
  assert.equal(run().status, 1);
  writeFileSync(join(root, "skills.json"), "{ not json");
  assert.equal(run().status, 1);
  mkdirSync(join(root, "a")); writeFileSync(join(root, "a", "SKILL.md"), "---\nname: a\n---\n");
  writeFileSync(join(root, "skills.json"), JSON.stringify({ ...PUBLIC, skills: [{ name: "a", path: "a" }] }));
  execFileSync("git", ["add", "."], { cwd: root });
  const ok = run(); assert.equal(ok.status, 0, ok.stderr);
});

test("folder listing finds a nested skill and a SKILL.md at the repo root", () => {
  const root = mkdtempSync(join(tmpdir(), "manifest-nest-"));
  execFileSync("git", ["init", "-q"], { cwd: root });
  for (const d of ["", "grp/deep"]) { mkdirSync(join(root, d), { recursive: true }); writeFileSync(join(root, d, "SKILL.md"), "---\nname: x\n---\n"); }
  execFileSync("git", ["add", "."], { cwd: root });
  assert.deepEqual(skillFolders(root).sort(), [".", "grp/deep"]);
  const run = (skills) => { writeFileSync(join(root, "skills.json"), JSON.stringify({ ...PUBLIC, skills })); return spawnSync("node", [SCRIPT, "--root", root], { encoding: "utf8" }); };
  assert.equal(run([{ name: "r", path: "." }]).status, 1, "the nested folder is not listed");
  assert.equal(run([{ name: "r", path: "." }, { name: "d", path: "grp/deep" }]).status, 0);
});

test("--root with no value exits 1 with a message, not a stack", () => {
  const r = spawnSync("node", [SCRIPT, "--root"], { encoding: "utf8" });
  assert.equal(r.status, 1); assert.match(r.stderr, /--root needs a folder/); assert.doesNotMatch(r.stderr, /at .*check-manifest/);
});
