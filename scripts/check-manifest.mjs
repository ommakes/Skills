#!/usr/bin/env node
// Checks that skills.json is the PUBLIC manifest and agrees with the skill folders in this repo.
//
// This repo is the public mirror. The private repo has its own skills.json (other repository, a proprietary
// license, "premium" tags, skills that only exist there). Copying that file over this one broke CI once
// (commit 1732ad1), so the file is held to four rules:
//   1. `repository`, `url` and `license` are the public values.
//   2. No skill carries the `premium` tag.
//   3. Every entry's `path` is a folder with a SKILL.md, and no path or name is listed twice.
//   4. Every tracked SKILL.md folder is listed. Nothing is hidden and nothing is invented.
//
// Usage: node scripts/check-manifest.mjs [--root <repo>]

import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const PUBLIC = { repository: "ommakes/Skills", url: "https://github.com/ommakes/Skills", license: "CC-BY 4.0" };

/** Folders that hold a tracked SKILL.md, relative to the root, without a trailing slash. */
export function skillFolders(root) {
  const out = execFileSync("git", ["ls-files", "-z", "--", "SKILL.md", "*/SKILL.md"], { cwd: root, encoding: "utf8" });
  return out.split("\0").filter(Boolean).map((f) => f.replace(/\\/g, "/").replace(/\/?SKILL\.md$/, "") || ".");
}

const norm = (p) => String(p).replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/+$/, "");
/** A path that leaves the repo root or starts at a drive or root is never a skill folder here. */
const escapes = (p) => p.startsWith("/") || /^[A-Za-z]:/.test(p) || p.split("/").includes("..");

/** Problems with a parsed manifest, as strings. An empty list means it passes. Bad types fail, never pass. */
export function check(manifest, folders, existsFn) {
  const problems = [];
  if (manifest === null || typeof manifest !== "object" || Array.isArray(manifest)) return ["skills.json is not an object"];
  for (const [key, want] of Object.entries(PUBLIC)) {
    if (manifest[key] !== want) problems.push(`skills.json: ${key} is ${JSON.stringify(manifest[key])}, the public repo needs ${JSON.stringify(want)}`);
  }
  if (!Array.isArray(manifest.skills)) return [...problems, "skills.json: skills is not a list"];
  const paths = new Map(), names = new Set();
  manifest.skills.forEach((s, i) => {
    const label = s && typeof s === "object" && typeof s.name === "string" ? s.name : `entry ${i}`;
    if (s === null || typeof s !== "object" || typeof s.path !== "string" || typeof s.name !== "string") {
      problems.push(`skills.json: ${label} needs a string name and path`); return;
    }
    const p = norm(s.path);
    if (names.has(s.name)) problems.push(`skills.json: name ${s.name} is listed twice`);
    names.add(s.name);
    if (paths.has(p)) problems.push(`skills.json: path ${p} is listed twice (${paths.get(p)} and ${s.name})`);
    paths.set(p, s.name);
    if (escapes(p)) problems.push(`skills.json: ${s.name} has a path outside the repo: ${p}`);
    else if (!existsFn(p)) problems.push(`skills.json: ${s.name} points at ${p}, which has no SKILL.md here`);
    const tags = s.tags;
    if (tags !== undefined && !Array.isArray(tags)) problems.push(`skills.json: ${s.name} tags is not a list`);
    else if ((tags ?? []).some((t) => String(t).trim().toLowerCase() === "premium") || Object.keys(s).some((k) => k.trim().toLowerCase() === "premium")) problems.push(`skills.json: ${s.name} is marked premium, which is private-only`);
  });
  for (const f of folders.map(norm)) {
    if (!paths.has(f)) problems.push(`skills.json: ${f}/SKILL.md exists but no entry has that path`);
  }
  return problems;
}

function main() {
  const i = process.argv.indexOf("--root");
  if (i > 0 && !process.argv[i + 1]) { console.error("check-manifest: --root needs a folder"); process.exit(1); }
  const root = i > 0 ? resolve(process.argv[i + 1]) : resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const file = join(root, "skills.json");
  if (!existsSync(file)) { console.error("check-manifest: skills.json is missing"); process.exit(1); }
  let manifest;
  try { manifest = JSON.parse(readFileSync(file, "utf8")); } catch (e) { console.error(`check-manifest: skills.json is not valid JSON: ${e.message}`); process.exit(1); }
  const problems = check(manifest, skillFolders(root), (p) => existsSync(join(root, p, "SKILL.md")));
  if (problems.length) { console.error(`check-manifest: ${problems.length} problem(s)`); for (const p of problems) console.error(`  ${p}`); process.exit(1); }
  console.log(`check-manifest: OK, ${manifest.skills.length} skills`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
