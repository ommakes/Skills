#!/usr/bin/env node
// Builds the plugin that Claude's plugin directory reads, from the skill folders in this repo.
//
//   node scripts/store-plugin.mjs              build in a temporary folder and check it (CI runs this)
//   node scripts/store-plugin.mjs --out <dir>  build into a new or empty folder, to look at or to install
//   node scripts/store-plugin.mjs --publish    build, check, and push it to the `vois-plugin` branch
//
// The directory needs one folder with the plugin and nothing else. A copy of the skills on main would be a second copy
// to keep in step, and `npx skills add` would find every skill twice. So the copy lives only on its own branch, and
// nobody edits it: .github/workflows/store-plugin.yml replaces it from main. The directory follows that branch.
//
// What goes in: the skills that the `vois` entry in .claude-plugin/marketplace.json lists, LICENSE, and store/ (plugin.json,
// README.md, and icon.png when there is one). store/changes.json names the skill files the store version leaves out, and the
// text it changes in its own copy because of that. The skills themselves stay as they are. The hooks in that entry stay out: the directory refuses a plugin with hooks
// unless it has verified the organization.
//
// The limits are from claude.com/docs/plugins/pre-submission-checklist, read on 1 Jan 2027.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const BRANCH = "vois-plugin";
const MAX_BYTES = 256 * 1024, MAX_FILES = 512;
/** Files only this repo uses: tests, their lockfile and the change history. */
const LEAVE_OUT = /(?:\.test\.mjs|(?:^|\/)(?:CHANGELOG\.md|package-lock\.json))$/;
const IMAGE_OR_FONT = /\.(?:png|jpe?g|gif|webp|woff2?|ttf|otf)$/i;
const SEMVER = /^\d+\.\d+\.\d+$/;

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

/** Every file under a folder, as paths with forward slashes. Links are listed, never followed. */
function walk(dir, from = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name), from) : [relative(from, join(dir, d.name)).split(sep).join("/")])).sort();
}

/** The folder names of the skills in the `vois` bundle. */
export function bundledSkills(root = REPO) {
  const entry = json(join(root, ".claude-plugin/marketplace.json")).plugins.find((p) => p.name === "vois");
  const skills = (entry?.skills ?? []).map((s) => s.replace(/^\.\//, ""));
  if (!skills.length || skills.some((s) => !/^[a-z0-9-]+$/.test(s))) throw new Error("marketplace.json: the vois entry needs a list of skill folders, each like ./vois-tokens");
  return skills;
}

/** One change from store/changes.json, made to the text of a packaged file. Text that is missing or there twice is an error. */
export function edit(text, { file, find, from, to, replace }) {
  const once = (part) => {
    const at = part ? text.indexOf(part) : -1;
    if (at < 0 || text.indexOf(part, at + 1) >= 0) throw new Error(`store/changes.json: ${file} needs this exactly once: ${JSON.stringify(part)}`);
    return at;
  };
  if (typeof replace !== "string") throw new Error(`store/changes.json: a change to ${file} has no replace`);
  if (find !== undefined) { const at = once(find); return text.slice(0, at) + replace + text.slice(at + find.length); }
  const start = once(`\n${from}\n`) + 1, end = once(`\n${to}\n`) + 1;
  if (end <= start) throw new Error(`store/changes.json: in ${file}, ${JSON.stringify(to)} comes before ${JSON.stringify(from)}`);
  return text.slice(0, start) + replace + text.slice(end);
}

/** Writes the plugin into `out`, which must be new or empty. `version` replaces the one in store/plugin.json. */
export function build(out, { root = REPO, version } = {}) {
  if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} is not empty`);
  const { leaveOut, changes } = json(join(root, "store/changes.json")), shipped = new Set();
  const put = (from, to) => { mkdirSync(dirname(join(out, to)), { recursive: true }); cpSync(join(root, from), join(out, to), { verbatimSymlinks: true }); };
  for (const skill of bundledSkills(root)) {
    // Tracked files only, so a local node_modules or build output never ships.
    const files = git(root, "ls-files", "-z", "--", skill).split("\0").filter((f) => f && !LEAVE_OUT.test(f));
    if (!files.includes(`${skill}/SKILL.md`)) throw new Error(`${skill}: no tracked SKILL.md`);
    for (const f of files) { shipped.add(f); if (!leaveOut.files.includes(f)) put(f, `skills/${f}`); }
  }
  // A name that is no longer there means the file moved, and would ship from its new place.
  for (const f of [...leaveOut.files, ...changes.map((c) => c.file)]) if (!shipped.has(f)) throw new Error(`store/changes.json: ${f} is not a file in the bundle`);
  for (const c of changes) { const path = join(out, "skills", c.file); writeFileSync(path, edit(readFileSync(path, "utf8"), c)); }
  for (const f of leaveOut.files) {
    const name = f.split("/").pop(), word = new RegExp(`(?<![\\w-])${name.replace(/\./g, "\\.")}(?!\\w)`);
    const left = walk(join(out, "skills")).filter((p) => word.test(readFileSync(join(out, "skills", p), "latin1")));
    if (left.length) throw new Error(`${name} is left out, but these still name it: ${left.join(", ")}. Add a change to store/changes.json`);
  }
  put("LICENSE", "LICENSE");
  put("store/README.md", "README.md");
  const manifest = json(join(root, "store/plugin.json"));
  if (version) manifest.version = version;
  // The directory finds an icon at this path by itself.
  if (existsSync(join(root, "store/icon.png"))) put("store/icon.png", ".claude-plugin/icon.png");
  mkdirSync(join(out, ".claude-plugin"), { recursive: true });
  writeFileSync(join(out, ".claude-plugin/plugin.json"), JSON.stringify(manifest, null, 2) + "\n");
}

/** What is wrong with the listing icon, or null. The directory takes a square PNG of 512 to 2048 px, under 2 MB. */
function iconProblem(path) {
  const b = readFileSync(path);
  if (b.length < 24 || b.toString("latin1", 1, 4) !== "PNG") return "is not a PNG";
  const width = b.readUInt32BE(16), height = b.readUInt32BE(20);
  if (width !== height || width < 512 || width > 2048) return `is ${width} by ${height} px. It must be square, 512 to 2048 px`;
  return b.length >= 2 * 1024 * 1024 ? "is 2 MB or more" : null;
}

/** What the directory would refuse or hold for a reviewer, as far as a script can tell. An empty list passes. */
export function check(out) {
  const problems = [], files = walk(out);
  if (files.length > MAX_FILES) problems.push(`${files.length} files. Over ${MAX_FILES}, a reviewer has to look at each version`);
  const seen = new Map();
  for (const f of files) {
    const path = join(out, f), stat = lstatSync(path), lower = f.toLowerCase();
    if (seen.has(lower)) problems.push(`${f}: differs from ${seen.get(lower)} only by capitals`);
    seen.set(lower, f);
    if (!stat.isFile()) { problems.push(`${f}: is a link, not a file`); continue; }
    if (f.split("/").some((part) => /^(?:\.ds_store|thumbs\.db|desktop\.ini|__macosx|\.gitattributes|node_modules)$/i.test(part) || /[:\\]|[. ]$/.test(part))) problems.push(`${f}: this name is not allowed`);
    if (IMAGE_OR_FONT.test(f)) continue;
    if (stat.size >= MAX_BYTES) problems.push(`${f}: ${stat.size} bytes. From ${MAX_BYTES}, a reviewer has to look at each version. Split it or leave it out`);
    try { new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(path)); } catch { problems.push(`${f}: is not a text file, an image or a font`); }
  }
  const icon = ".claude-plugin/icon.png", bad = files.includes(icon) && iconProblem(join(out, icon));
  if (bad) problems.push(`store/icon.png: ${bad}`);
  const manifest = json(join(out, ".claude-plugin/plugin.json"));
  if (manifest.name !== "vois") problems.push(`plugin.json: the name is ${manifest.name}. It is vois for good: people who installed it would lose it`);
  if (!SEMVER.test(manifest.version ?? "")) problems.push("plugin.json: version must be like 1.2.3");
  for (const key of ["description", "author", "homepage", "repository", "supportUrl", "license"]) if (!manifest[key]) problems.push(`plugin.json: ${key} is missing`);
  for (const key of ["hooks", "mcpServers", "lspServers"]) if (key in manifest) problems.push(`plugin.json: ${key} is refused until the directory has verified the organization`);
  for (const f of files.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f))) {
    const license = /^---\r?\n[\s\S]*?^license:[ \t]*(.+?)[ \t]*$[\s\S]*?^---/m.exec(readFileSync(join(out, f), "utf8"))?.[1];
    if (license && license !== manifest.license) problems.push(`${f}: says ${license}, and the plugin says ${manifest.license}`);
  }
  return problems;
}

/** The higher of the version in store/plugin.json and the next patch after the last release. */
export function nextVersion(wanted, last) {
  if (!SEMVER.test(last ?? "")) return wanted;
  const a = wanted.split(".").map(Number), b = last.split(".").map(Number);
  b[2] += 1;
  const at = a.findIndex((n, i) => n !== b[i]);
  return at >= 0 && a[at] > b[at] ? wanted : b.join(".");
}

/** Builds from the commit in `root` and pushes it to BRANCH. Returns the version, or null when nothing changed. */
export function publish({ root = REPO, log = console.log } = {}) {
  if (git(root, "status", "--porcelain").trim()) throw new Error("there are uncommitted changes here. Commit them first: a release is built from a commit");
  const work = mkdtempSync(join(tmpdir(), "vois-store-"));
  /** Builds one version, checks it, and stores it in git without touching this checkout. Returns the tree id. */
  const store = (version) => {
    const out = mkdtempSync(join(work, "build-"));
    build(out, { root, version });
    const problems = check(out);
    if (problems.length) throw new Error(`not published\n  ${problems.join("\n  ")}`);
    const env = { ...process.env, GIT_INDEX_FILE: join(work, `index-${version}`) };
    const inBuild = (...args) => execFileSync("git", [`--git-dir=${resolve(root, git(root, "rev-parse", "--git-dir").trim())}`, `--work-tree=${out}`, ...args], { cwd: out, env, encoding: "utf8" });
    inBuild("add", "-A", "-f", ".");
    return inBuild("write-tree").trim();
  };
  try {
    let parent = null, last = null;
    if (git(root, "ls-remote", "--heads", "origin", `refs/heads/${BRANCH}`).trim()) {
      git(root, "fetch", "-q", "origin", `refs/heads/${BRANCH}`);
      parent = git(root, "rev-parse", "FETCH_HEAD").trim();
      last = JSON.parse(git(root, "show", `${parent}:.claude-plugin/plugin.json`)).version;
      // Built with the last version number, so a new number alone is never a release.
      if (store(last) === git(root, "rev-parse", `${parent}^{tree}`).trim()) { log(`Nothing changed since ${last}.`); return null; }
    }
    const version = nextVersion(json(join(root, "store/plugin.json")).version, last);
    const who = ["-c", "user.name=vois-store-plugin", "-c", "user.email=vois-store-plugin@users.noreply.github.com"];
    const note = `Built by scripts/store-plugin.mjs from ${git(root, "rev-parse", "HEAD").trim()}. Do not edit this branch.`;
    const commit = git(root, ...who, "commit-tree", store(version), ...(parent ? ["-p", parent] : []), "-m", `vois ${version}`, "-m", note).trim();
    git(root, "push", "-q", "origin", `${commit}:refs/heads/${BRANCH}`);
    log(`Published vois ${version} to the ${BRANCH} branch.`);
    return version;
  } finally { rmSync(work, { recursive: true, force: true }); }
}

function main(args) {
  if (args[0] === "--publish" && args.length === 1) { publish(); return; }
  if (args.length && !(args[0] === "--out" && args[1] && args.length === 2)) throw new Error("usage: store-plugin.mjs [--out <dir> | --publish]");
  const temp = args.length ? null : mkdtempSync(join(tmpdir(), "vois-store-")), out = temp ?? resolve(args[1]);
  try {
    build(out);
    const problems = check(out);
    if (problems.length) throw new Error(`${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
    console.log(`store-plugin: OK, ${bundledSkills().length} skills, ${walk(out).length} files`);
  } finally { if (temp) rmSync(temp, { recursive: true, force: true }); }
}

const isEntry = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (isEntry) { try { main(process.argv.slice(2)); } catch (e) { console.error(`store-plugin: ${e.message}`); process.exit(1); } }
