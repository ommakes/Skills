// Tests old-names.mjs on every file the registry installs, with no install and no browser: what each color comes to in an
// app with a new token file, and in one that kept its file from before the rename.
// Run: node registry/scripts/old-names.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OLD_NAMES, itemWithOldNames, withOldNames } from "./old-names.mjs";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (p) => readFileSync(join(registryDir, p), "utf8");
const registry = JSON.parse(read("registry.json"));
const TOKENS = "vois/tokens/vois-tokens.css";
const paths = [...new Set(registry.items.flatMap((i) => (i.files ?? []).map((f) => f.path)))];

/** The custom properties a token file sets, for light and dark. */
function parse(css) {
  const props = (block) => Object.fromEntries([...block.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2].trim()]));
  const light = props(css.slice(css.indexOf(":root {"), css.indexOf("@media (prefers-contrast: more)")));
  return { light, dark: { ...light, ...props(css.slice(css.indexOf("\n.dark {"))) } };
}

/** What a value comes to, by the rules for var(): null when a name is missing with no backup, or names itself. */
function resolveVar(value, props, seen = []) {
  const m = /^var\((--[\w-]+)(?:,(.*))?\)$/.exec(value);
  if (!m) return value;
  const [, name, backup] = m;
  if (seen.includes(name)) return null;
  if (name in props) return resolveVar(props[name], props, [...seen, name]);
  return backup === undefined ? null : resolveVar(backup, props, seen);
}

// The token file as it was before the rename: the old names hold the values, and the new names do not exist.
const after = parse(read(TOKENS));
const before = Object.fromEntries(Object.entries(after).map(([mode, props]) => {
  const old = { ...props };
  for (const [name, was] of Object.entries(OLD_NAMES)) { old[was] = props[name]; delete old[name]; }
  return [mode, old];
}));

test("every new name in every install file gets its old name, and nothing else changes", () => {
  let count = 0;
  for (const p of paths.filter((x) => x !== TOKENS)) {
    const src = read(p), out = withOldNames(src, p);
    for (const [name, old] of Object.entries(OLD_NAMES)) {
      assert.ok(!out.includes(`var(${name})`), `${p} still has a bare var(${name})`);
      count += out.split(`var(${name},var(${old}))`).length - 1;
    }
    assert.equal(Object.entries(OLD_NAMES).reduce((t, [name, old]) => t.replaceAll(`var(${name},var(${old}))`, `var(${name})`), out), src, `${p} changed in some other way`);
    assert.equal(withOldNames(out, p), out, `${p}: a second run changes it again`);
  }
  assert.ok(count > 50, `found only ${count} uses, so the names it looks for are out of date`);
});

test("the token file is left alone: a backup there would be a loop", () => {
  const css = read(TOKENS);
  assert.equal(withOldNames(css), css);
});

test("the same color with a new token file, and with one from before the rename, in light and dark", () => {
  for (const [name, old] of Object.entries(OLD_NAMES)) for (const mode of ["light", "dark"]) {
    const want = resolveVar(`var(${name})`, after[mode]);
    assert.match(want ?? "", /^(oklch|#)/, `${name} in ${mode}`);
    const published = withOldNames(`var(${name})`);
    assert.equal(resolveVar(published, after[mode]), want, `new component, new tokens, ${mode}`);
    assert.equal(resolveVar(published, before[mode]), want, `new component, old tokens, ${mode}`);
    assert.equal(resolveVar(`var(${old})`, after[mode]), want, `old component, new tokens, ${mode}`);
    assert.equal(resolveVar(`var(${name})`, before[mode]), null, "without the backup the color is lost, which is what this script is for");
  }
});

test("a form it cannot back up stops the build", () => {
  assert.throws(() => withOldNames('"bg-(--bg-surface)"', "a.tsx"), /a\.tsx: write var\(--bg-surface\)/);
  assert.equal(withOldNames("bg-(--bg-surface-2) // --border-interactive"), "bg-(--bg-surface-2) // --border-interactive");
  assert.equal(withOldNames("var(--border-interactive,red)"), "var(--border-interactive,red)", "a backup already there stays");
});

test("an item keeps its other fields, and an item with no files is fine", () => {
  assert.deepEqual(itemWithOldNames({ name: "a", files: [{ path: "p", type: "t", content: "var(--bg-surface)" }, { path: "q" }] }), { name: "a", files: [{ path: "p", type: "t", content: "var(--bg-surface,var(--bg-card))" }, { path: "q" }] });
  assert.deepEqual(itemWithOldNames({ name: "index" }), { name: "index" });
});

test("the site's deploy runs it after the build", () => {
  assert.equal(JSON.parse(read("vercel.json")).buildCommand, "npm run build && node scripts/old-names.mjs");
});
