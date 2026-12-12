#!/usr/bin/env node
// Builds the page at the registry's root into public/: index.html (rendered ahead of time, so it reads without
// JavaScript), site.js, site.css and the headline font. The list comes from registry.json, so it cannot drift.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { aliasMap } from "../harness/build.mjs";

const registryDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(registryDir, "site");
const out = join(registryDir, "public");
const SOURCE = "https://github.com/ommakes/Skills/tree/main/registry/";

const registry = JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8"));

/** The first sentence of a description. A period inside a name such as `lib.ts` does not end it. */
const summary = (text) => text.split(/(?<=\.)\s+(?=[A-Z])/)[0];

const items = registry.items
  .map((item) => ({
    name: item.name,
    title: item.title ?? item.name,
    summary: summary(item.description ?? ""),
    kind: item.type === "registry:ui" ? "component" : "base",
    source: SOURCE + dirname(item.files[0].path),
  }))
  .sort((a, b) => a.title.localeCompare(b.title));

const aliases = aliasMap(registry);
const plugin = {
  name: "vois-site",
  setup(b) {
    b.onResolve({ filter: /^@\// }, (args) => (aliases.has(args.path) ? { path: aliases.get(args.path) } : { errors: [{ text: `"${args.path}" is not a registry install target.` }] }));
    b.onResolve({ filter: /^vois:items$/ }, () => ({ path: "items", namespace: "vois-items" }));
    b.onLoad({ filter: /.*/, namespace: "vois-items" }, () => ({ contents: JSON.stringify(items), loader: "json" }));
  },
};
const shared = { bundle: true, jsx: "automatic", plugins: [plugin], logLevel: "warning", define: { "process.env.NODE_ENV": '"production"' } };

mkdirSync(out, { recursive: true });
await build({ ...shared, entryPoints: [join(site, "client.tsx")], outfile: join(out, "site.js"), format: "iife", platform: "browser", target: "es2022", minify: true });

// Inside the registry folder, so the bundle can still find react in node_modules.
const tmp = mkdtempSync(join(registryDir, ".site-build-"));
let body;
try {
  const server = join(tmp, "server.mjs");
  await build({ ...shared, entryPoints: [join(site, "server.tsx")], outfile: server, format: "esm", platform: "node", packages: "external" });
  body = (await import(pathToFileURL(server).href)).render();
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const tailwind = join(registryDir, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
execFileSync(process.execPath, [tailwind, "-i", join(site, "site.css"), "-o", join(out, "site.css"), "--minify"], { cwd: site, stdio: ["ignore", "ignore", "inherit"] });
const font = join(registryDir, "node_modules", "@fontsource", "familjen-grotesk");
copyFileSync(join(font, "files", "familjen-grotesk-latin-400-normal.woff2"), join(out, "familjen-grotesk-400.woff2"));
copyFileSync(join(font, "LICENSE"), join(out, "familjen-grotesk-LICENSE.txt"));

const title = "Vois component registry";
const description = "Free components built on shadcn/ui. Install each one with a single command.";
writeFileSync(join(out, "index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<link rel="canonical" href="https://registry.voisdesign.com/">
<link rel="icon" href="https://www.vois.design/icon">
<link rel="preload" href="/familjen-grotesk-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script>if (matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.classList.add("dark")</script>
</head>
<body>
<div id="root">${body}</div>
<script src="/site.js"></script>
</body>
</html>
`);

const missing = items.filter((i) => !body.includes(`/r/${i.name}.json`));
if (missing.length) throw new Error(`the page leaves out: ${missing.map((i) => i.name).join(", ")}`);
console.log(`Built the registry page: ${items.length} items`);
