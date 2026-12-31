#!/usr/bin/env node
// Fails when a component needs "use client" and does not have it. CI runs it in the registry-build job.
//
// Why: a Next.js page is a server component unless it says otherwise. A component that uses state, context, its own
// event handlers or a client library crashes there without the line, and no other check runs a component on a server.
// It fails too when a file that has the line tells its children apart by type (`child.type === Item`): from a server
// page that type is a client reference, so the test is always false and nothing reports it.
//
// Only files that install under components/ need the line. A lib file has none on purpose: its plain functions
// (`clamp`) can then be called on a server page, and its hooks only ever run inside a component that has the line.
// A lib file that throws as soon as it is loaded counts against the components that import it.
//
// What needs the line, read from the syntax tree:
//   1. anything of React's that React does not give a server component (asked of the installed react and react-dom)
//   2. a call to any other hook
//   3. a function made in this file and given to an element: an event handler, a render prop, a ref
//   4. a part read off a client library's object (`Drawer.Root` from vaul), or a call into a client file
//   5. a package that cannot load on the server and does not say "use client" itself (input-otp)
//
// Bad input fails closed: no file to check, or a package that is not installed, is a problem, never a pass.
//
// Usage: node registry/scripts/check-client.mjs

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import ts from "typescript";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const require = createRequire(import.meta.url);
const HOOK = /^use(?:[A-Z]|$)/;
const EVENT = /^on[A-Z]/;

/** Whether a source starts with the "use client" directive. Comments may come first; a statement may not. */
export function hasLine(text, file = "x.tsx") {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.JS);
  for (const s of src.statements) {
    if (!ts.isExpressionStatement(s) || !ts.isStringLiteral(s.expression)) return false;
    if (s.expression.text === "use client") return true;
  }
  return false;
}

// Runs code in a node that resolves packages the way a server component does.
function onServer(code) {
  return spawnSync(process.execPath, ["--conditions=react-server", "--input-type=module", "-e", code], { cwd: registryDir, encoding: "utf8" });
}

let serverNames;
/** What `react` and `react-dom` export to a server component: { react: Set, "react-dom": Set }. */
export function serverExports() {
  if (serverNames) return serverNames;
  const run = onServer('const o = {}; for (const m of ["react", "react-dom"]) o[m] = Object.keys(await import(m)); console.log(JSON.stringify(o))');
  if (run.status !== 0) throw new Error(`react is not installed. Run npm ci in registry/ first.\n${run.stderr}`);
  return (serverNames = Object.fromEntries(Object.entries(JSON.parse(run.stdout)).map(([k, v]) => [k, new Set(v)])));
}

const packages = new Map();
/**
 * How a package behaves on the server: "client" (it says "use client"), "breaks" (it does not, and loading it throws)
 * or "ok". Files inside it that say "use client" are swapped for a stand-in, as a bundler does.
 */
export async function packageKind(spec) {
  if (packages.has(spec)) return packages.get(spec);
  let entry = null;
  const found = await build({
    stdin: { contents: `import * as m from ${JSON.stringify(spec)}; globalThis.m = m`, resolveDir: registryDir },
    bundle: true, write: false, format: "esm", platform: "node", conditions: ["react-server"], logLevel: "silent",
    // A CommonJS package asks for react with require, which an ES module does not have.
    banner: { js: `import { createRequire as req } from "node:module"; const require = req(${JSON.stringify(join(registryDir, "package.json"))});` },
    external: ["react", "react-dom", "react/jsx-runtime"],
    plugins: [{
      name: "client-files",
      setup(b) {
        b.onLoad({ filter: /\.[cm]?js$/ }, ({ path }) => {
          entry ??= path;
          const text = readFileSync(path, "utf8");
          return hasLine(text, path) ? { contents: "module.exports = {}", loader: "js" } : { contents: text, loader: "js" };
        });
      },
    }],
  }).catch((e) => { throw new Error(`${spec}: cannot be read (${e.message.split("\n")[1] ?? e.message}). Run npm ci in registry/ first.`); });
  if (entry === null) throw new Error(`${spec}: no JavaScript file to read`);
  const kind = hasLine(readFileSync(entry, "utf8"), entry) ? "client" : onServer(found.outputFiles[0].text).status === 0 ? "ok" : "breaks";
  packages.set(spec, kind);
  return kind;
}

/**
 * Why a component file needs the line: "line: reason" strings, empty when it works without it.
 * `kindOf(spec)` says how an import behaves: "client", "breaks" or "ok". With `onLoad`, only what runs when the file
 * is imported counts, which is how a lib file is judged.
 */
export function reasons(text, file, kindOf, { onLoad = false } = {}) {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = new Map(); // line -> reason, so one line is reported once
  const flag = (node, why) => { const l = src.getLineAndCharacterOfPosition(node.getStart(src)).line + 1; if (!out.has(l)) out.set(l, why); };
  const safe = serverExports();

  // Imported names: local name -> { spec, name }, where name is "*" for `import * as X`.
  const imports = new Map();
  for (const s of src.statements) {
    const from = (ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier ? s.moduleSpecifier.text : null;
    if (from === null) continue;
    const clause = ts.isImportDeclaration(s) ? s.importClause : null;
    const named = clause?.namedBindings;
    const typeOnly = clause?.isTypeOnly || s.isTypeOnly || (named && ts.isNamedImports(named) && !clause.name && named.elements.length > 0 && named.elements.every((e) => e.isTypeOnly));
    if (typeOnly) continue;
    if (kindOf(from) === "breaks") flag(s, `${from} cannot load on the server`);
    if (clause?.name) imports.set(clause.name.text, { spec: from, name: "default" });
    if (named && ts.isNamespaceImport(named)) imports.set(named.name.text, { spec: from, name: "*" });
    else if (named) for (const e of named.elements) if (!e.isTypeOnly) imports.set(e.name.text, { spec: from, name: (e.propertyName ?? e.name).text });
  }

  // The declaration a name points at, walking out through the scopes, or null.
  const declares = (scope, name) => {
    let hit = null;
    const inPattern = (p, node, root) => { if (ts.isIdentifier(p)) { if (p.text === name) hit = { node, root }; } else for (const e of p.elements) if (!ts.isOmittedExpression(e)) inPattern(e.name, e, root); };
    if (scope.parameters) for (const p of scope.parameters) inPattern(p.name, p, p);
    const list = scope.statements ?? (scope.body?.statements ?? []);
    for (const s of list) {
      if (ts.isFunctionDeclaration(s) && s.name?.text === name) hit = { node: s, root: s };
      if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) inPattern(d.name, d, d);
    }
    return hit;
  };
  const lookup = (id) => { for (let n = id.parent; n; n = n.parent) { const d = ts.isFunctionLike(n) || ts.isBlock(n) || ts.isSourceFile(n) ? declares(n, id.text) : null; if (d) return d; } return null; };

  // Whether an expression can be a function made on this side. One passed in from outside (a prop) is the caller's.
  // `event` is for a prop that only takes a function (`onClick`, `ref`): there a call counts too, since
  // `onClick={compose(a, b)}` hands over what compose returns, and so does a name imported from a plain file.
  const makes = (e, event = false, depth = 0) => {
    if (!e || depth > 8) return false;
    const again = (x) => makes(x, event, depth + 1);
    if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e)) return again(e.expression);
    if (ts.isArrowFunction(e) || ts.isFunctionExpression(e)) return true;
    if (ts.isConditionalExpression(e)) return again(e.whenTrue) || again(e.whenFalse);
    if (ts.isBinaryExpression(e)) return again(e.left) || again(e.right);
    if (event && ts.isCallExpression(e)) return true;
    // `handlers.stop`, where handlers is an object written in this file.
    if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)) {
      const init = lookup(e.expression)?.root.initializer;
      const p = init && ts.isObjectLiteralExpression(init) ? init.properties.find((q) => q.name && (q.name.text ?? "") === e.name.text) : null;
      return !!p && (ts.isMethodDeclaration(p) || again(ts.isPropertyAssignment(p) ? p.initializer : p.name));
    }
    if (ts.isIdentifier(e)) {
      const d = lookup(e);
      if (!d) return event && imports.has(e.text) && kindOf(imports.get(e.text).spec) !== "client";
      if (ts.isFunctionDeclaration(d.node)) return true;
      if (ts.isBindingElement(d.node) && again(d.node.initializer)) return true; // `onClick = () => {}`: the default is made here
      if (!ts.isVariableDeclaration(d.root) || !ts.isIdentifier(d.root.name)) return false;
      return again(d.root.initializer) || (assigned.get(e.text) ?? []).some(again);
    }
    return false;
  };
  // What a name is given after it is declared: `let go; go = () => {}`.
  const assigned = new Map();
  (function find(n) {
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isIdentifier(n.left)) assigned.set(n.left.text, [...(assigned.get(n.left.text) ?? []), n.right]);
    ts.forEachChild(n, find);
  })(src);

  // [object, name, node] for each name an expression reads off an object.
  const reads = (n) => {
    if (ts.isPropertyAccessExpression(n)) return [[n.expression, n.name.text, n]];
    if (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression)) return [[n.expression, n.argumentExpression.text, n]];
    if (ts.isVariableDeclaration(n) && ts.isObjectBindingPattern(n.name) && n.initializer) return n.name.elements.filter((e) => !e.dotDotDotToken).map((e) => [n.initializer, (e.propertyName ?? e.name).text, e]);
    return [];
  };
  const keyOf = (n) => n.name.text ?? n.name.getText(src);

  const visit = (n) => {
    if (ts.isTypeNode(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || ts.isImportDeclaration(n)) return;
    if (onLoad && ts.isFunctionLike(n)) return;
    // `React.useState`, `React["useState"]`, `const { useState } = React`, `Drawer.Root`: names read off an import.
    // A JSX tag is the same node kind.
    for (const [from, key, at] of reads(n)) {
      if (!ts.isIdentifier(from) || !imports.has(from.text) || lookup(from)) continue;
      const { spec, name } = imports.get(from.text);
      const whole = name === "*" || name === "default";
      if (whole && safe[spec]) { if (!safe[spec].has(key)) flag(at, `${from.text}.${key} is not there on the server`); }
      else if (name !== "*" && kindOf(spec) === "client") flag(at, `${from.text}.${key} is read off a client file (${spec})`);
    }
    // The parser files `extends React.Component` under types, which the walk skips, so it is read here.
    if (ts.isClassLike(n) && n.heritageClauses?.some((h) => h.token === ts.SyntaxKind.ExtendsKeyword && /(?:^|\.)(?:Pure)?Component$/.test(h.types[0].expression.getText(src)))) flag(n, "a class component cannot run on the server");
    if (ts.isIdentifier(n) && imports.has(n.text) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) && !lookup(n)) {
      const { spec, name } = imports.get(n.text);
      if (safe[spec] && name !== "*" && name !== "default" && !safe[spec].has(name)) flag(n, `${name} is not there on the server`);
    }
    if (ts.isCallExpression(n)) {
      const f = n.expression;
      const called = ts.isIdentifier(f) ? f : ts.isPropertyAccessExpression(f) ? f.name : null;
      const from = ts.isIdentifier(f) && !lookup(f) ? imports.get(f.text) : null;
      // A hook of this file's own is judged by its body, and React's own by rule 1.
      if (called && HOOK.test(called.text) && !(ts.isIdentifier(f) && lookup(f)) && !(from && safe[from.spec]) && !(ts.isPropertyAccessExpression(f) && ts.isIdentifier(f.expression) && safe[imports.get(f.expression.text)?.spec])) flag(n, `${called.text}() is a hook`);
      else if (from && !safe[from.spec] && kindOf(from.spec) === "client") flag(n, `${f.text}() is in a client file (${from.spec})`);
    }
    const madeHere = (tag) => ts.isIdentifier(tag) && !!lookup(tag); // a part of this file runs on the same side
    if (ts.isJsxAttribute(n) && n.initializer && ts.isJsxExpression(n.initializer)) {
      const e = n.initializer.expression;
      const tag = n.parent.parent.tagName;
      // A handler ends up on an element even through a part of this file; a render prop is called on this side.
      const event = n.name.getText(src) === "ref" || EVENT.test(n.name.getText(src));
      if (event ? makes(e, true) : makes(e) && !madeHere(tag)) flag(n, `${n.name.getText(src)} is a function made here`);
    }
    if (ts.isJsxExpression(n) && ts.isJsxElement(n.parent) && makes(n.expression) && !madeHere(n.parent.openingElement.tagName)) flag(n, "a child is a function made here");
    // Props built as an object: cloneElement(child, { onClick: stop }).
    if ((ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n)) && EVENT.test(keyOf(n)) && makes(ts.isPropertyAssignment(n) ? n.initializer : n.name, true)) flag(n, `${keyOf(n)} is a function made here`);
    if (ts.isMethodDeclaration(n) && EVENT.test(keyOf(n))) flag(n, `${keyOf(n)} is a function made here`);
    ts.forEachChild(n, visit);
  };
  visit(src);
  return [...out].sort((a, b) => a[0] - b[0]).map(([l, why]) => `${l}: ${why}`);
}

/**
 * A child's type tested against a component, in a file with the line: "line: text" strings. Reads `x.type === Item`,
 * `switch (x.type) { case Item: }` and `[Item].includes(x.type)`, with `type` on its own as well as `x.type`.
 */
export function typeTests(text, file) {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out = [];
  const isType = (e) => (ts.isPropertyAccessExpression(e) && e.name.text === "type") || (ts.isIdentifier(e) && e.text === "type");
  const isPart = (e) => ts.isIdentifier(e) && /^[A-Z]/.test(e.text) && /[a-z]/.test(e.text); // MULTI is a constant, not a part
  const report = (n) => out.push(`${src.getLineAndCharacterOfPosition(n.getStart(src)).line + 1}: ${n.getText(src).split("\n")[0]}`);
  const visit = (n) => {
    if (ts.isBinaryExpression(n) && /^[!=]==?$/.test(n.operatorToken.getText(src)) && ((isType(n.left) && isPart(n.right)) || (isType(n.right) && isPart(n.left)))) {
      report(n);
    }
    if (ts.isSwitchStatement(n) && isType(n.expression)) for (const c of n.caseBlock.clauses) if (ts.isCaseClause(c) && isPart(c.expression)) report(c);
    if (ts.isCallExpression(n) && n.arguments.some(isType) && ts.isPropertyAccessExpression(n.expression) && ts.isArrayLiteralExpression(n.expression.expression) && n.expression.expression.elements.some(isPart)) report(n);
    ts.forEachChild(n, visit);
  };
  visit(src);
  return out;
}

/**
 * Problems in a set of component files, each { path, target, text }, where `target` is where it installs.
 * `packageOf(spec)` gives a package's kind; packageKind is the real one.
 */
export async function clientProblems(files, packageOf = packageKind) {
  const specOf = (target) => target.replace(/\.(d\.ts|tsx?|jsx?)$/, "").replace(/\/index$/, "");
  const problems = files.filter((f) => !f.target).map((f) => `${f.path}: has no install target in registry.json, so it cannot be checked`);
  files = files.filter((f) => f.target);
  const parts = files.filter((f) => /^components\//.test(f.target) && /\.(tsx?|jsx?)$/.test(f.target) && !f.target.endsWith(".d.ts"));
  if (parts.length === 0) return ["no component file to check"];
  const byTarget = new Map(files.map((f) => [specOf(f.target), f]));
  const own = (spec, from) => {
    if (spec === "@/lib/utils") return "app"; // shadcn's cn(), which the app has
    if (spec.startsWith("@/")) return byTarget.get(spec.slice(2)) ?? null;
    if (spec.startsWith(".")) return byTarget.get(specOf(join(dirname(from.target), spec).split("\\").join("/"))) ?? null;
    return undefined;
  };
  const kinds = new Map();
  for (const f of files) for (const m of ts.preProcessFile(f.text, true, true).importedFiles) {
    const o = own(m.fileName, f);
    if (o === null) problems.push(`${f.path}: imports ${m.fileName}, which is no file of this registry`);
    if (o === undefined && !serverExports()[m.fileName] && !kinds.has(m.fileName)) kinds.set(m.fileName, await packageOf(m.fileName));
  }
  // A file that needs the line counts as a client file for the files that import it, so one run finds them all.
  const client = new Set(files.filter((f) => hasLine(f.text, f.target)));
  const broken = new Set(); // lib files that throw as soon as a server loads them
  const kindFor = (f) => (spec) => { const o = own(spec, f); return o === undefined ? kinds.get(spec) ?? "ok" : client.has(o) ? "client" : broken.has(o) ? "breaks" : "ok"; };
  for (let grew = true; grew; ) {
    grew = false;
    for (const f of files) if (!parts.includes(f) && !client.has(f) && !broken.has(f) && reasons(f.text, f.target, kindFor(f), { onLoad: true }).length) { broken.add(f); grew = true; }
  }
  const why = new Map();
  for (let grew = true; grew; ) {
    grew = false;
    for (const f of parts) {
      if (client.has(f)) continue;
      const r = reasons(f.text, f.target, kindFor(f));
      if (r.length) { client.add(f); why.set(f, r); grew = true; }
    }
  }
  for (const f of parts) {
    if (why.has(f)) problems.push(`${f.path}: put "use client" on the first line. It breaks on a Next.js server page (line ${why.get(f)[0]})`);
    if (client.has(f)) for (const t of typeTests(f.text, f.target)) problems.push(`${f.path}: line ${t} is always false on a Next.js server page. Tell the parts apart by a prop`);
  }
  return problems;
}

/** The registry's own files, as clientProblems reads them. */
export function registryFiles(dir = registryDir) {
  const reg = JSON.parse(readFileSync(join(dir, "registry.json"), "utf8"));
  return reg.items.flatMap((i) => i.files).filter((f) => /\.(tsx?|jsx?)$/.test(f.target ?? f.path)).map((f) => ({ path: f.path, target: f.target, text: readFileSync(join(dir, f.path), "utf8") }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!existsSync(join(registryDir, "node_modules"))) { console.error("Run npm ci in registry/ first."); process.exit(1); }
  const files = registryFiles();
  const problems = await clientProblems(files);
  for (const p of problems) console.error(p);
  if (problems.length) process.exit(1);
  const n = files.filter((f) => f.target.startsWith("components/")).length;
  console.log(`check-client: ${n} component files, ${files.filter((f) => hasLine(f.text, f.target)).length} with "use client", and the rest work without it.`);
}
