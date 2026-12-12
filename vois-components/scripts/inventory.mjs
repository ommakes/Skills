#!/usr/bin/env node
// Finds the components a project already has, so an agent reuses them before it installs or builds one.
//   node vois-components/scripts/inventory.mjs <project dir>                 list the components found
//   node vois-components/scripts/inventory.mjs <project dir> Button          where does this project keep Button?
//   Flags: --json prints the same data as JSON. --no-ts forces the text scan even when the project has TypeScript.
// Exit codes: 0 found (or a plain listing), 2 ambiguous (candidates listed), 3 not found, 1 bad usage.
//
// query.mjs --local <dir> <name> calls this and adds the Vois packet for the same name.
//
// How it reads a project (no dependencies, nothing is installed, and no project code runs except the one case below):
//   1. components.json (shadcn) and tsconfig.json / jsconfig.json (paths, baseUrl, extends) say where components live
//      and how to import them. A file that does not parse is a problem in the output, never a crash.
//   2. It walks the component folders, never into node_modules, build output or a symlink, and stops at LIMITS.
//   3. Each file is read for its exports, its re-exports and the components it renders. The engine is a text scan.
//      If the project resolves its own `typescript`, the same facts come from its parser instead (syntax only, no
//      type check). That loads the project's own typescript package, which is JavaScript from the folder you pointed this
//      at: the output names the file (`typescriptFrom`), and --no-ts keeps the scan to plain text. A test keeps the two
//      engines in agreement. `engine` in the output says which one ran.
//      Tags (the components a file renders) belong to the file, not to one export of it.
//
// Matching is by name and by file name, in tiers (see findLocal). The output never guesses: two equally good
// candidates are "ambiguous", and a name nobody exports is "not_found". If the scan hit a limit or found no
// component folder, `complete` is false and a "not_found" may be wrong.
import { readFileSync, readdirSync, lstatSync, statSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { norm } from "./retrieval.mjs";

export const LIMITS = { files: 4000, bytes: 300_000, depth: 12, configDepth: 5 };
const SKIP_DIRS = new Set(["node_modules", ".git", ".next", ".turbo", ".cache", "dist", "build", "out", "coverage", "storybook-static"]);
const SOURCE = /\.(tsx|jsx|ts|js|mjs)$/;
const SKIP_FILE = /\.(test|spec|stories|story)\.[jt]sx?$|\.d\.ts$/;
const DEFAULT_DIRS = ["components", "src/components", "app/components", "src/app/components"];
const posix = (p) => p.split(sep).join("/");
// CTA, FAQ and KPI are components; MAX_ITEMS is a constant. Only an underscore marks a constant.
const isComponentName = (n) => /^[A-Z]/.test(n) && !/^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(n);
/** Whether a relative path leaves its base (or is on another drive). */
const leaves = (rel) => rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel);

// ---------- config files ----------

/** JSON with comments and trailing commas (tsconfig style). Throws on anything else that is not JSON. */
export function parseJsonc(text) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      if (end < 0) throw new Error("unterminated comment");
      i = end + 1;
      out += " ";
    } else out += c;
  }
  let clean = "";
  for (let i = 0; i < out.length; i++) {
    const c = out[i];
    if (c === '"') {
      let j = i + 1;
      while (j < out.length && out[j] !== '"') j += out[j] === "\\" ? 2 : 1;
      clean += out.slice(i, j + 1);
      i = j;
    } else if (c === ",") {
      let k = i + 1;
      while (k < out.length && /\s/.test(out[k])) k++;
      if (out[k] !== "}" && out[k] !== "]") clean += c;
    } else clean += c;
  }
  return JSON.parse(clean);
}

function readJson(path, problems) {
  let text;
  try { text = readFileSync(path, "utf8"); } catch (e) { return e.code === "ENOENT" ? undefined : (problems.push(`${basename(path)}: cannot read (${e.code || e.message})`), null); }
  try { return parseJsonc(text.replace(/^﻿/, "")); } catch (e) { problems.push(`${basename(path)}: not valid JSON (${e.message})`); return null; }
}

/** compilerOptions.paths and the folder they are relative to, following `extends` through relative files. */
function readPaths(root, problems) {
  for (const name of ["tsconfig.json", "jsconfig.json"]) {
    const found = followConfig(join(root, name), problems, 0, new Set());
    if (found !== undefined) return found;
  }
  return { paths: {}, base: root };
}

function followConfig(file, problems, depth, seen) {
  if (depth > LIMITS.configDepth || seen.has(file)) { if (depth > LIMITS.configDepth) problems.push(`${basename(file)}: extends chain is too deep`); return { paths: {}, base: dirname(file), baseUrl: null }; }
  seen.add(file);
  const cfg = readJson(file, problems);
  if (cfg === undefined) return undefined;
  if (cfg === null || typeof cfg !== "object" || Array.isArray(cfg)) return { paths: {}, base: dirname(file) };
  let inherited = { paths: {}, base: dirname(file), baseUrl: null };
  const ext = cfg.extends;
  if (typeof ext === "string" && ext.startsWith(".")) {
    const target = join(dirname(file), ext.endsWith(".json") ? ext : `${ext}.json`);
    const parent = followConfig(target, problems, depth + 1, seen);
    if (parent) inherited = { paths: parent.paths, base: parent.base, baseUrl: parent.baseUrl ?? null };
  } else if (ext !== undefined) problems.push(`${basename(file)}: extends "${String(ext)}" is not a relative file, so its paths are not read`);
  const opts = cfg.compilerOptions && typeof cfg.compilerOptions === "object" ? cfg.compilerOptions : {};
  let { paths, base, baseUrl } = inherited;
  if (typeof opts.baseUrl === "string") { baseUrl = resolve(dirname(file), opts.baseUrl); base = baseUrl; }
  if (opts.paths && typeof opts.paths === "object" && !Array.isArray(opts.paths)) {
    paths = opts.paths;
    if (baseUrl === null) base = dirname(file);
  } else if (opts.paths !== undefined) problems.push(`${basename(file)}: compilerOptions.paths is not an object, so it is ignored`);
  return { paths, base, baseUrl };
}

/** Wildcard path aliases only ("@/*": ["./src/*"]). An alias with no prefix, or one that leaves the project, is dropped. */
function aliasTable(root, { paths, base }) {
  const out = [];
  for (const [pattern, targets] of Object.entries(paths || {})) {
    if (!pattern.endsWith("*") || pattern === "*" || !Array.isArray(targets) || typeof targets[0] !== "string" || !targets[0].endsWith("*")) continue;
    const dir = resolve(base, targets[0].slice(0, -1));
    if (leaves(relative(root, dir))) continue;
    out.push({ prefix: pattern.slice(0, -1), dir });
  }
  return out;
}

// ---------- reading one file ----------

/**
 * Source with comments blanked, strings kept, and a flag per character that says "inside a string". A quote ends at the
 * end of its line, so an apostrophe in JSX text ("don't") cannot swallow the code below it. Template strings may span lines.
 */
export function maskSource(src) {
  let out = "";
  const inString = new Uint8Array(src.length);
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < src.length && src[j] !== c && (c === "`" || src[j] !== "\n")) j += src[j] === "\\" ? 2 : 1;
      const stop = Math.min(j, src.length - 1);
      for (let k = i + 1; k < stop; k++) inString[k] = 1;
      out += src.slice(i, stop + 1);
      i = stop;
    } else if (c === "/" && src[i + 1] === "/") {
      let j = i;
      while (j < src.length && src[j] !== "\n") j++;
      out += " ".repeat(j - i);
      i = j - 1;
    } else if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end < 0 ? src.length : end + 2;
      out += src.slice(i, stop).replace(/[^\n]/g, " ");
      i = stop - 1;
    } else out += c;
  }
  // Same length as the input, so an index into `src` is an index into `inString`.
  return { src: out, inString };
}

const pascal = (s) => s.replace(/(^|[-_.\s]+)([a-zA-Z0-9])/g, (_, __, ch) => ch.toUpperCase());
/** The name an anonymous default export gets: from its file (index.tsx uses its folder). */
function inferredName(file) {
  const base = basename(file, extname(file));
  return pascal(base === "index" ? basename(dirname(file)) : base);
}
const line = (s) => s.split("\n")[0].trim().slice(0, 160);
const wrapperCall = (callee, arg) => /^[a-z]/.test(callee) && arg && isComponentName(arg) ? arg : null;

/** The text engine. Returns { exports, reexports, stars, tags }. */
export function extractText(source, file) {
  const { src, inString } = maskSource(source);
  const exports = [];
  const reexports = [];
  const stars = [];
  const add = (name, kind, at, extra = {}) => exports.push({ name, kind, declaration: line(src.slice(at)), ...extra });
  const NOT_ID = "(?<![\\w$.])";
  let m;
  const decl = new RegExp(`${NOT_ID}export\\s+(default\\s+)?(?:declare\\s+)?(?:async\\s+)?(?:function\\b\\*?|class\\b)\\s*([A-Za-z_$][\\w$]*)?`, "g");
  while ((m = decl.exec(src))) {
    if (inString[m.index]) continue;
    if (m[2] === "extends" || m[2] === "implements") m[2] = undefined;
    if (m[2] === undefined && !m[1]) continue;
    if (m[2] === undefined) add(inferredName(file), "default", m.index, { inferred: true });
    else add(m[2], m[1] ? "default" : "named", m.index);
  }
  const vars = new RegExp(`${NOT_ID}export\\s+(?:declare\\s+)?(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)`, "g");
  while ((m = vars.exec(src))) if (!inString[m.index]) add(m[1], "named", m.index);
  const braces = new RegExp(`${NOT_ID}export\\s*\\{([^}]*)\\}\\s*(?:from\\s*["']([^"']+)["'])?`, "g");
  while ((m = braces.exec(src))) {
    if (inString[m.index]) continue;
    for (const part of m[1].split(",")) {
      const p = part.trim();
      if (!p || /^type\s/.test(p)) continue;
      const [left, right] = p.split(/\s+as\s+/).map((s) => s.trim());
      const exported = right || left;
      if (m[2] !== undefined) reexports.push({ name: exported, imported: left, from: m[2] });
      else if (exported === "default") add(left, "default", m.index, { local: left });
      else add(exported, "named", m.index, { local: left });
    }
  }
  const star = new RegExp(`${NOT_ID}export\\s*\\*\\s*(?:as\\s+([A-Za-z_$][\\w$]*)\\s*)?from\\s*["']([^"']+)["']`, "g");
  while ((m = star.exec(src))) {
    if (inString[m.index]) continue;
    if (m[1]) reexports.push({ name: m[1], imported: "*", from: m[2] }); else stars.push(m[2]);
  }
  // `export default <expression>`: a name, Name(...), a.b(Name), or something with no name (an arrow, an object), which takes its file's name.
  const dflt = new RegExp(`${NOT_ID}export\\s+default\\s+(?!(?:async\\s+)?(?:function|class)\\b)`, "g");
  while ((m = dflt.exec(src))) {
    if (inString[m.index]) continue;
    const call = /^([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*(?:\(\s*([A-Za-z_$][\w$]*))?/.exec(src.slice(m.index + m[0].length));
    let name = null;
    if (call) name = call[2] !== undefined ? wrapperCall(call[1].split(".").pop(), call[2]) : call[1].includes(".") ? null : isComponentName(call[1]) ? call[1] : null;
    if (name) add(name, "default", m.index);
    else add(inferredName(file), "default", m.index, { inferred: true });
  }
  const tags = new Set();
  // A tag is not glued to the word before it: forwardRef<HTMLButtonElement> is a type argument. Only JSX files have tags.
  const jsx = /(?<![\w$])<([A-Z][\w$]*)(?:\.[\w$.]+)?(?=[\s/>])/g;
  while (/\.[jt]sx$/.test(file) && (m = jsx.exec(src))) if (!inString[m.index]) tags.add(m[1]);
  return { exports, reexports, stars, tags: [...tags].sort() };
}

/** The same facts from the project's own TypeScript parser. Syntax only: no program, no type check. */
export function extractTs(ts, source, file) {
  const kinds = { ".tsx": ts.ScriptKind.TSX, ".jsx": ts.ScriptKind.JSX, ".ts": ts.ScriptKind.TS, ".js": ts.ScriptKind.JS, ".mjs": ts.ScriptKind.JS };
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kinds[extname(file)] ?? ts.ScriptKind.TSX);
  const S = ts.SyntaxKind;
  const exports = [];
  const reexports = [];
  const stars = [];
  const tags = new Set();
  const mods = (n) => (ts.canHaveModifiers?.(n) ? ts.getModifiers(n) : n.modifiers) || [];
  const has = (n, k) => mods(n).some((x) => x.kind === k);
  const text = (n) => line(n.getText(sf));
  const add = (name, kind, n, extra = {}) => exports.push({ name, kind, declaration: text(n), ...extra });
  for (const st of sf.statements) {
    if ((st.kind === S.FunctionDeclaration || st.kind === S.ClassDeclaration) && has(st, S.ExportKeyword)) {
      const isDefault = has(st, S.DefaultKeyword);
      if (st.name) add(st.name.text, isDefault ? "default" : "named", st);
      else if (isDefault) add(inferredName(file), "default", st, { inferred: true });
    } else if (st.kind === S.VariableStatement && has(st, S.ExportKeyword)) {
      for (const d of st.declarationList.declarations) if (d.name.kind === S.Identifier) add(d.name.text, "named", st);
    } else if (st.kind === S.ExportDeclaration) {
      if (st.isTypeOnly) continue;
      const from = st.moduleSpecifier && st.moduleSpecifier.text;
      if (!st.exportClause) { if (from !== undefined) stars.push(from); continue; }
      if (st.exportClause.kind === S.NamespaceExport) { if (from !== undefined) reexports.push({ name: st.exportClause.name.text, imported: "*", from }); continue; }
      for (const el of st.exportClause.elements) {
        if (el.isTypeOnly) continue;
        const left = (el.propertyName || el.name).text;
        const exported = el.name.text;
        if (from !== undefined) reexports.push({ name: exported, imported: left, from });
        else if (exported === "default") add(left, "default", st, { local: left });
        else add(exported, "named", st, { local: left });
      }
    } else if (st.kind === S.ExportAssignment && !st.isExportEquals) {
      const e = st.expression;
      let name = null;
      if (e.kind === S.Identifier) name = isComponentName(e.text) ? e.text : null;
      else if (e.kind === S.CallExpression && e.arguments[0] && e.arguments[0].kind === S.Identifier) {
        const callee = e.expression.kind === S.Identifier ? e.expression.text : e.expression.kind === S.PropertyAccessExpression ? e.expression.name.text : null;
        if (callee) name = wrapperCall(callee, e.arguments[0].text);
      }
      if (name) add(name, "default", st);
      else add(inferredName(file), "default", st, { inferred: true });
    }
  }
  const visit = (n) => {
    if (n.kind === S.JsxOpeningElement || n.kind === S.JsxSelfClosingElement) {
      let t = n.tagName;
      while (t && t.kind === S.PropertyAccessExpression) t = t.expression;
      if (t && t.kind === S.Identifier && /^[A-Z]/.test(t.text)) tags.add(t.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { exports, reexports, stars, tags: [...tags].sort() };
}

/** The file the project's own `typescript` resolves to, or null. Nothing is loaded. */
export function typescriptPath(root) {
  try { return createRequire(join(root, "package.json")).resolve("typescript"); } catch { return null; }
}

/** The project's own TypeScript, or null. A project with no typescript, or one that will not load, gets the text scan. This runs that package's code. */
export function loadTypescript(root) {
  try {
    const path = typescriptPath(root);
    if (!path) return null;
    const ts = createRequire(join(root, "package.json"))(path);
    return ts && typeof ts.createSourceFile === "function" && ts.ScriptKind && ts.SyntaxKind ? ts : null;
  } catch { return null; }
}

// ---------- the inventory ----------

function walk(dir, root, problems, state, depth = 0) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch (e) { state.skipped.unreadable++; return; }
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const e of entries) {
    const p = join(dir, e.name);
    let st;
    try { st = lstatSync(p); } catch { state.skipped.unreadable++; continue; }
    if (st.isSymbolicLink()) { state.skipped.links++; continue; }
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      if (depth >= LIMITS.depth) { state.truncated = true; continue; }
      walk(p, root, problems, state, depth + 1);
    } else if (st.isFile() && SOURCE.test(e.name) && !SKIP_FILE.test(e.name)) {
      if (state.files.length >= LIMITS.files) { state.truncated = true; continue; }
      if (st.size > LIMITS.bytes) { state.skipped.large++; continue; }
      state.files.push(p);
    }
  }
}

/** Reads a project into { components, engine, complete, problems, ... }. `opts.typescript` is a parser to use, or null to force the text scan. */
export function buildInventory(rootArg, opts = {}) {
  // A project folder given as a symlink is fine (~/work/current -> the checkout). Inside the walk, links are never followed.
  let root = resolve(rootArg);
  const problems = [];
  let isDir = false;
  try { isDir = statSync(root).isDirectory(); if (isDir) root = realpathSync(root); } catch { /* reported below */ }
  if (!isDir) return { root: posix(root), engine: "text", complete: false, problems: [`${rootArg}: not a folder`], skipped: { large: 0, links: 0, unreadable: 0 }, scanned: { dirs: [], files: 0 }, components: [] };

  const aliases = aliasTable(root, readPaths(root, problems));
  const specToDir = (spec) => {
    for (const a of [...aliases].sort((x, y) => y.prefix.length - x.prefix.length)) if (spec.startsWith(a.prefix)) return join(a.dir, spec.slice(a.prefix.length));
    return null;
  };
  const fileToSpec = (abs) => {
    const noExt = abs.slice(0, abs.length - extname(abs).length);
    for (const a of [...aliases].sort((x, y) => y.dir.length - x.dir.length)) {
      if (noExt.startsWith(a.dir + sep)) {
        const rest = posix(noExt.slice(a.dir.length + 1));
        // "src/components/index" is imported as "@/components"; but "@components/index" must stay, because "@components" is not covered by the pattern "@components/*".
        return a.prefix + (rest.endsWith("/index") ? rest.slice(0, -"/index".length) : rest);
      }
    }
    return null;
  };

  const candidates = [];
  const state0 = { links: 0 };
  const shadcn = readJson(join(root, "components.json"), problems);
  if (shadcn && typeof shadcn === "object" && shadcn.aliases && typeof shadcn.aliases === "object") {
    for (const k of ["ui", "components"]) {
      const spec = shadcn.aliases[k];
      if (typeof spec !== "string") continue;
      const d = specToDir(spec);
      if (d) candidates.push(d); else problems.push(`components.json: alias "${spec}" is not covered by a tsconfig path, so its folder is not read`);
    }
  }
  for (const d of DEFAULT_DIRS) candidates.push(join(root, d));
  // A scan folder must be a real folder inside the project. A symlink anywhere on the way (src -> ../elsewhere), or an alias
  // such as "@/../../x", would otherwise read files that are not the project's.
  const real = [];
  for (const d of [...new Set(candidates)]) {
    let target;
    try { target = realpathSync(d); if (!statSync(target).isDirectory()) continue; } catch { continue; /* not there */ }
    if (target !== d || leaves(relative(root, target))) { problems.push(`${posix(relative(root, d)) || d}: not read, because it is a link or leaves the project`); state0.links++; continue; }
    real.push(d);
  }
  const dirs = real.filter((d) => !real.some((o) => o !== d && d.startsWith(o + sep)));

  const state = { files: [], skipped: { large: 0, links: state0.links, unreadable: 0 }, truncated: false };
  for (const d of dirs) walk(d, root, problems, state);
  if (!dirs.length) problems.push("no component folder found (looked for the components.json aliases, components/ and src/components/), so nothing was scanned");

  const tsFrom = opts.typescript === undefined ? typescriptPath(root) : null;
  const ts = opts.typescript === undefined ? (tsFrom ? loadTypescript(root) : null) : opts.typescript;
  let engine = ts ? "typescript" : "text";
  const parsed = new Map();
  let fellBack = false;
  for (const abs of state.files) {
    let source;
    try { source = readFileSync(abs, "utf8"); } catch { state.skipped.unreadable++; continue; }
    let r;
    if (ts) {
      try { r = extractTs(ts, source, abs); } catch { fellBack = true; }
    }
    parsed.set(abs, r || extractText(source, abs));
  }
  if (fellBack) { engine = "typescript+text"; problems.push("the project's TypeScript failed on some files, so the text scan read those"); }

  // Barrels: a file that only re-exports. Resolve each re-export to the file that defines it and note the barrel
  // on that export, so one component is one candidate, however many index files repeat it.
  const exts = [".tsx", ".ts", ".jsx", ".js", ".mjs"];
  const resolveSpec = (fromFile, spec) => {
    const raw = spec.startsWith(".") ? resolve(dirname(fromFile), spec) : specToDir(spec);
    if (!raw) return null;
    // NodeNext projects write "./button.js" for button.tsx.
    const swap = { ".js": [".ts", ".tsx"], ".jsx": [".tsx"], ".mjs": [".mts"] }[extname(raw)];
    const stem = swap ? raw.slice(0, -extname(raw).length) : null;
    for (const c of [raw, ...(swap ? swap.map((e) => stem + e) : []), ...exts.map((e) => raw + e), ...exts.map((e) => join(raw, `index${e}`))]) if (parsed.has(c)) return c;
    return null;
  };
  const originOf = (file, name, seen = new Set()) => {
    const key = `${file}\0${name}`;
    if (seen.has(key)) return null;
    seen.add(key);
    const info = parsed.get(file);
    const own = info.exports.find((x) => (name === "default" ? x.kind === "default" : x.name === name));
    if (own) return { file, entry: own };
    const re = info.reexports.find((x) => x.name === name);
    if (re && re.imported !== "*") { const t = resolveSpec(file, re.from); if (t) return originOf(t, re.imported, seen); }
    for (const s of info.stars) { const t = resolveSpec(file, s); const hit = t && originOf(t, name, seen); if (hit) return hit; }
    return null;
  };
  const namesOf = (file, seen = new Set()) => {
    if (seen.has(file)) return [];
    seen.add(file);
    const info = parsed.get(file);
    const names = [...info.exports.map((x) => x.name), ...info.reexports.map((x) => x.name)].filter((n) => n !== "default");
    for (const s of info.stars) { const t = resolveSpec(file, s); if (t) names.push(...namesOf(t, seen).filter((n) => n !== "default")); }
    return names;
  };
  const barrelsOf = new Map();
  const extra = [];
  for (const [file, info] of parsed) {
    if (!info.reexports.length && !info.stars.length) continue;
    for (const name of new Set(namesOf(file))) {
      if (info.exports.some((x) => x.name === name)) continue;
      const hit = originOf(file, name);
      const re = info.reexports.find((x) => x.name === name);
      if (hit && (!re || hit.entry.name === name)) { (barrelsOf.get(hit.entry) || barrelsOf.set(hit.entry, new Set()).get(hit.entry)).add(file); continue; }
      // A re-export under another name ("export { default as Button }") is a name the project's code imports, so it is a candidate itself.
      if (re) extra.push({ file, entry: { name, kind: "named", declaration: line(`export { ${re.imported === name ? name : `${re.imported} as ${name}`} } from "${re.from}"`), reexportFrom: re.from } });
    }
  }

  const components = [];
  const push = (file, e, tags) => {
    if (!isComponentName(e.name)) return;
    const rel = posix(relative(root, file));
    const spec = fileToSpec(file);
    components.push({
      name: e.name, file: rel, kind: e.kind, declaration: e.declaration,
      ...(e.inferred ? { inferred: true } : {}), ...(e.reexportFrom ? { reexportFrom: e.reexportFrom } : {}),
      importPath: spec,
      tags: tags || [],
      barrels: [...(barrelsOf.get(e) || [])].map((b) => posix(relative(root, b))).sort(),
    });
  };
  for (const [file, info] of parsed) for (const e of info.exports) push(file, e, info.tags);
  for (const x of extra) push(x.file, x.entry, parsed.get(x.file).tags);
  components.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  const { large, links, unreadable } = state.skipped;
  if (large) problems.push(`${large} file${large > 1 ? "s" : ""} over ${LIMITS.bytes} bytes not read`);
  if (links) problems.push(`${links} link${links > 1 ? "s" : ""} not followed`);
  if (unreadable) problems.push(`${unreadable} file${unreadable > 1 ? "s" : ""} or folder${unreadable > 1 ? "s" : ""} could not be read`);
  if (state.truncated) problems.push(`the scan stopped at a limit (${LIMITS.files} files or ${LIMITS.depth} folders deep), so a missing component may be one it did not reach`);
  return {
    root: posix(root), engine, ...(ts && tsFrom ? { typescriptFrom: posix(tsFrom) } : {}), complete: dirs.length > 0 && !state.truncated && !large && !links && !unreadable, problems,
    skipped: state.skipped, scanned: { dirs: dirs.map((d) => posix(relative(root, d)) || "."), files: parsed.size },
    components,
  };
}

/** The line to paste: `import { Name } from "spec"`, or null when no path alias reaches the file. */
export function importStatement(c) {
  const spec = c.importPath;
  if (!spec) return null;
  return c.kind === "default" ? `import ${c.name} from "${spec}"` : `import { ${c.name} } from "${spec}"`;
}

// ---------- matching ----------

/** Where the words of a PascalCase name start and end, as offsets into its normalized form. */
function wordEdges(name) {
  const edges = new Set([0]);
  let at = 0;
  for (const part of name.split(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])|[-_\s]+/).filter(Boolean)) { at += norm(part).length; edges.add(at); }
  return edges;
}
const occurrences = (n, a) => { const out = []; for (let i = n.indexOf(a); i >= 0; i = n.indexOf(a, i + 1)) out.push(i); return out; };

/** Whether `name` holds one of `names` as whole words, and no longer name of another component covers that spot: "AcmeButton" holds Button, "ButtonGroup" and "IconButton" do not. */
function holdsWord(name, names, others) {
  const n = norm(name);
  const edges = wordEdges(name);
  return names.some((a) => occurrences(n, a).some((i) => {
    if (!edges.has(i) || !edges.has(i + a.length)) return false;
    return !others.some((o) => o.length > a.length && occurrences(n, o).some((j) => j <= i && j + o.length >= i + a.length && edges.has(j) && edges.has(j + o.length)));
  }));
}

const view = (c, via, extra = {}) => ({ name: c.name, file: c.file, kind: c.kind, via, import: importStatement(c), importPath: c.importPath, declaration: c.declaration, barrels: c.barrels, ...extra });
const sameSpot = (a, b) => a.file === b.file && a.name === b.name;

/**
 * Looks for one component by the names it goes by. `names` are the names that mean it ("Button", "vois-button");
 * `others` are the names of other components, so "ButtonGroup" is not taken for Button. Tiers, best first:
 *   exact    the project exports a component with one of those names
 *   file     no export has the name, but a file does (ui/button.tsx exporting Btn)
 *   wrapper  a component whose name holds the name as a whole word and whose file renders it (AcmeButton renders <Button>)
 * A name that holds the word but renders nothing of it is only listed under `similar`. One candidate in the best tier
 * is a match. Two or more is "ambiguous". Wrappers beside an exact match are listed under `also`.
 */
export function findLocal(inv, { names, others = [] }) {
  const A = [...new Set(names.map(norm).filter(Boolean))];
  const O = [...new Set(others.map(norm))].filter((o) => !A.includes(o));
  const exact = [];
  const fileHits = [];
  const wrappers = [];
  const similar = [];
  const byFile = new Map();
  for (const c of inv.components) (byFile.get(c.file) || byFile.set(c.file, []).get(c.file)).push(c);
  for (const c of inv.components) if (A.includes(norm(c.name))) exact.push(c);
  const exactNorms = new Set(exact.map((c) => norm(c.name)));
  for (const [file, list] of byFile) {
    if (list.some((c) => A.includes(norm(c.name)))) continue;
    const base = norm(basename(file, extname(file)) === "index" ? basename(dirname(file)) : basename(file, extname(file)));
    if (A.includes(base)) fileHits.push(...list.filter((c) => !O.includes(norm(c.name))));
  }
  for (const c of inv.components) {
    if (A.includes(norm(c.name)) || O.includes(norm(c.name)) || !holdsWord(c.name, A, O)) continue;
    const renders = c.tags.find((t) => A.includes(norm(t)) || exactNorms.has(norm(t)));
    if (renders) wrappers.push({ c, renders }); else similar.push(c);
  }
  const out = { state: "not_found", complete: inv.complete, selected: null, candidates: [], also: [], similar: [], rationale: "" };
  const tiers = [
    ["exact", exact.map((c) => view(c, "exact", { why: `${c.file} exports ${c.name}` }))],
    ["file", fileHits.map((c) => view(c, "file", { why: `${c.file} is named for it and exports ${c.name}` }))],
    ["wrapper", wrappers.map(({ c, renders }) => view(c, "wrapper", { renders, why: `${c.name} in ${c.file} renders <${renders}>` }))],
  ];
  const unique = (list) => list.filter((x, i) => list.findIndex((y) => sameSpot(x, y)) === i);
  for (const [tier, list] of tiers) {
    const hits = unique(list);
    if (!hits.length) continue;
    if (hits.length === 1) { out.state = "match"; out.selected = hits[0]; out.rationale = hits[0].why; }
    else { out.state = "ambiguous"; out.candidates = hits; out.rationale = `${hits.length} ${tier} candidates: ${hits.map((h) => `${h.name} (${h.file})`).join(", ")}. Ask which one the project means; do not pick.`; }
    if (tier !== "wrapper") out.also = unique(tiers[2][1]).filter((w) => !hits.some((h) => sameSpot(h, w)));
    break;
  }
  if (out.state === "not_found") out.similar = similar.slice(0, 10).map((c) => ({ name: c.name, file: c.file }));
  if (out.state === "not_found") out.rationale = inv.complete ? "no component in the scanned folders has this name" : "nothing found, but the scan was incomplete, so this is not proof that the project lacks it";
  return out;
}

// ---------- command line ----------

export function textInventory(inv, name, res) {
  const L = [`LOCAL INVENTORY  ${inv.root}  (${inv.engine} scan${inv.typescriptFrom ? ` using ${inv.typescriptFrom}` : ""}, ${inv.scanned.files} files in ${inv.scanned.dirs.join(", ") || "no folder"}${inv.complete ? "" : ", INCOMPLETE"})`];
  for (const p of inv.problems) L.push(`problem    ${p}`);
  if (name === undefined) {
    for (const c of inv.components) L.push(`  ${c.name}  ${c.file}${c.importPath ? `  ${c.importPath}` : ""}${c.tags.length ? `  renders ${c.tags.slice(0, 6).join(", ")}` : ""}`);
    if (!inv.components.length) L.push("  none");
    return L.join("\n");
  }
  L.push(`state      ${res.state}`);
  if (res.selected) L.push(`use        ${res.selected.import || `${res.selected.name} from ${res.selected.file} (no path alias reaches it: use a relative import)`}`, `where      ${res.selected.file}  [${res.selected.via}]`, `declared   ${res.selected.declaration}`);
  for (const c of res.candidates) L.push(`candidate  ${c.name}  ${c.file}`);
  for (const w of res.also) L.push(`also       ${w.name}  ${w.file}  (renders <${w.renders}>)`);
  if (res.similar.length) L.push(`similar    ${res.similar.map((s) => `${s.name} (${s.file})`).join(", ")}  (named alike, renders none of it; not a match)`);
  L.push(`why        ${res.rationale}`);
  return L.join("\n");
}

export function main(argv) {
  const flags = argv.filter((a) => a.startsWith("--"));
  const args = argv.filter((a) => !a.startsWith("--"));
  for (const f of flags) if (!["--json", "--no-ts"].includes(f)) return { code: 1, out: `unknown flag ${f}\nusage: inventory.mjs <project dir> [name] [--json] [--no-ts]` };
  if (!args.length || args.length > 2) return { code: 1, out: "usage: inventory.mjs <project dir> [name] [--json] [--no-ts]" };
  const inv = buildInventory(args[0], flags.includes("--no-ts") ? { typescript: null } : {});
  if (inv.problems.length === 1 && /: not a folder$/.test(inv.problems[0])) return { code: 1, out: inv.problems[0] };
  const res = args[1] === undefined ? null : findLocal(inv, { names: [args[1]] });
  const code = !res || res.state === "match" ? 0 : res.state === "ambiguous" ? 2 : 3;
  return { code, out: flags.includes("--json") ? JSON.stringify(res ? { inventory: { ...inv, components: undefined }, result: res } : inv, null, 2) : textInventory(inv, args[1], res) };
}

const isEntry = (() => { let arg; try { arg = process.argv[1] && realpathSync(process.argv[1]); } catch { return false; } if (!arg) return false; try { return realpathSync(fileURLToPath(import.meta.url)) === arg; } catch { return true; } })();
if (isEntry) {
  let r;
  try { r = main(process.argv.slice(2)); } catch (e) { r = { code: 1, out: `inventory: ${e.message}` }; }
  (r.code === 1 ? console.error : console.log)(r.out);
  process.exit(r.code);
}
