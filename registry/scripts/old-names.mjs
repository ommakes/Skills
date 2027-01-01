#!/usr/bin/env node
// Writes the old token names in as backups, in the built install files only.
//
//   node registry/scripts/old-names.mjs            change registry/public/r/*.json in place (after `shadcn build`)
//   node registry/scripts/old-names.mjs --check    change nothing, fail if a built file still lacks a backup
//
// On December 31, 2026 --border-default became --border-interactive, and --bg-card became --bg-surface. The token file
// keeps the old names as aliases, so an old component works with a new token file. The other way round it does not: the
// README's install command keeps an app's own token file, so a new component can land beside a file that has never heard
// of the new names. Its border would take the text color and its fill would turn see-through. So each published
//   var(--border-interactive)  is written as  var(--border-interactive,var(--border-default))
// The source files stay clean, and check-registry.mjs holds the theme's mappings to one plain var() there. Delete this
// file, its test and its line in vercel.json once no app has a token file from before the rename.
//
// --bg-foreground also became --bg-surface. It had the same value as --bg-card in both modes, so --bg-card backs up both.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const OLD_NAMES = { "--border-interactive": "--border-default", "--bg-surface": "--bg-card" };

/** One file's text with the backups in. Running it twice changes nothing. */
export function withOldNames(text, label = "file") {
  let out = text;
  for (const [name, old] of Object.entries(OLD_NAMES)) {
    // The token file points the old name at the new one. A backup there would make the two name each other, and CSS
    // drops both colors of such a loop.
    if (new RegExp(`(?<![\\w-])${name}\\s*:`).test(out)) continue;
    // Tailwind's short form, bg-(--name), has no var() to add a backup to. No component uses it.
    if (new RegExp(`(?<!var)\\(\\s*${name}(?![\\w-])`).test(out)) throw new Error(`${label}: write var(${name}), not (${name}), so its old name can be added`);
    out = out.replaceAll(`var(${name})`, `var(${name},var(${old}))`);
  }
  return out;
}

/** A built registry item with the backups in every file it installs. */
export function itemWithOldNames(item) {
  if (!Array.isArray(item.files)) return item;
  return { ...item, files: item.files.map((f) => (typeof f.content === "string" ? { ...f, content: withOldNames(f.content, f.path) } : f)) };
}

function main() {
  const dir = join(resolve(fileURLToPath(new URL("..", import.meta.url))), "public", "r");
  const check = process.argv.includes("--check");
  let changed = 0;
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const path = join(dir, name), before = readFileSync(path, "utf8");
    const item = JSON.parse(before), next = itemWithOldNames(item);
    if (JSON.stringify(next) === JSON.stringify(item)) continue;
    changed++;
    if (!check) writeFileSync(path, JSON.stringify(next, null, 2) + (before.endsWith("\n") ? "\n" : ""));
  }
  if (check && changed) { console.error(`old-names: ${changed} built files use a new token name with no backup. Run node scripts/old-names.mjs after the build.`); process.exit(1); }
  console.log(check ? "old-names: OK" : `old-names: wrote backups into ${changed} install files`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
