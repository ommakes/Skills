#!/usr/bin/env node
// Builds the site at the registry's root into public/: index.html (rendered ahead of time, so it reads without
// JavaScript), site.js, site.css and the headline font. The list comes from registry.json, so it cannot drift.
// It also builds one page per component at /components/<name>/ (scripts/component-pages.mjs says where each part
// comes from) and the accessibility harness at /harness/, which those pages embed as their live demo.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { aliasMap, buildHarness, storyList } from "../harness/build.mjs";
import { pageModels, readInputs } from "./component-pages.mjs";
import { foundations, readDocsModel } from "./docs-model.mjs";

const registryDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(registryDir, "site");
const out = join(registryDir, "public");
const SOURCE = "https://github.com/ommakes/Skills/tree/main/registry/";

const registry = JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8"));

// The component pages, worked out first so the home list can link to them. Any problem stops the build: a page that
// leaves out part of a card, or a card with nowhere to go, must not ship.
const inputs = readInputs(registryDir, join(registryDir, "..", "vois-components"));
const { pages, problems } = pageModels({ ...inputs, stories: await storyList() });
if (problems.length) throw new Error(`The component pages can't be built:\n- ${problems.join("\n- ")}`);
const docs = readDocsModel(registryDir);
if (docs.problems.length) throw new Error("The documentation tokens could not be resolved:\n- " + docs.problems.join("\n- "));
const pageOf = new Map(pages.map((p) => [p.name, `/components/${p.slug}/`]));

/** The first sentence of a description. A period inside a name such as `lib.ts` does not end it. */
const summary = (text) => text.split(/(?<=\.)\s+(?=[A-Z])/)[0];

const items = registry.items
  .map((item) => ({
    name: item.name,
    title: item.title ?? item.name,
    summary: summary(item.description ?? ""),
    kind: item.type === "registry:ui" ? "component" : "base",
    source: SOURCE + dirname(item.files[0].path),
    page: pageOf.get(item.name) ?? null,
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
await build({ ...shared, entryPoints: [join(site, "docs-client.tsx")], outfile: join(out, "docs.js"), format: "iife", platform: "browser", target: "es2022", minify: true });
writeFileSync(join(out, "docs-tokens.json"), JSON.stringify(docs.tokens));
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
<script>try { var mode=localStorage.getItem("vois-docs-theme"); if(mode==="dark"||(!mode&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark") } catch { if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark") }</script>
</head>
<body>
<div id="root">${body}</div>
<script src="/site.js"></script>
</body>
</html>
`);

const missing = items.filter((i) => !body.includes(`/r/${i.name}.json`));
if (missing.length) throw new Error(`the page leaves out: ${missing.map((i) => i.name).join(", ")}`);
const unlinked = items.filter((i) => i.page && !body.includes(`href="${i.page}"`));
if (unlinked.length) throw new Error(`the page does not link to the component pages of: ${unlinked.map((i) => i.name).join(", ")}`);
console.log(`Built the registry page: ${items.length} items`);

// The harness, served under /harness/. registry/vercel.json sends every /harness/<page> to its index.html.
await buildHarness({ base: "/harness/", out: join(out, "harness") });

const pagesTmp = mkdtempSync(join(registryDir, ".site-build-"));
let renderPage, renderCatalog, renderFoundation;
try {
  const server = join(pagesTmp, "pages.mjs");
  await build({ ...shared, entryPoints: [join(site, "pages-server.tsx")], outfile: server, format: "esm", platform: "node", packages: "external" });
  ({ render: renderPage, renderCatalog, renderFoundation } = await import(pathToFileURL(server).href));
} finally {
  rmSync(pagesTmp, { recursive: true, force: true });
}

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const titles = Object.fromEntries(pages.map((p) => [p.slug, p.title]));
const stories = new Set((await storyList()).map((s) => s.id));
for (const page of pages) {
  const html = renderPage(page, titles);
  // Every card line goes on the page, by its id, and the demo points at a harness page that exists.
  const lines = page.card ? [...page.card.groups.flatMap((g) => g.lines), ...page.card.mistakes] : [];
  const left = lines.filter((b) => !html.includes(`id="${b.id}"`));
  if (left.length) throw new Error(`the ${page.slug} page leaves out ${left.map((b) => b.id).join(", ")}`);
  if (!stories.has(page.story.id) || !html.includes(`src="/harness/${page.story.id}?theme=light"`)) throw new Error(`the ${page.slug} page has no working demo`);
  const pageTitle = `${page.title}: Vois component registry`;
  const pageDescription = page.purpose || page.summary;
  const dir = join(out, "components", page.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title>
<meta name="description" content="${escape(pageDescription)}">
<meta property="og:title" content="${escape(pageTitle)}">
<meta property="og:description" content="${escape(pageDescription)}">
<link rel="canonical" href="https://registry.voisdesign.com/components/${page.slug}/">
<link rel="icon" href="https://www.vois.design/icon">
<link rel="preload" href="/familjen-grotesk-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script>try { var mode=localStorage.getItem("vois-docs-theme"); if(mode==="dark"||(!mode&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark") } catch { if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark") }</script>
</head>
<body>
${html}
<script src="/docs.js"></script>
</body>
</html>
`);
}
console.log(`Built ${pages.length} component pages and the harness`);

// Documentation routes share the component page stylesheet, font, sidebar and client.
function writeDoc(path, title, description, html) {
  const dir = join(out, ...path.split("/").filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}: Vois design system</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="https://registry.voisdesign.com${path}">
<link rel="icon" href="https://www.vois.design/icon">
<link rel="preload" href="/familjen-grotesk-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script>try { var mode=localStorage.getItem("vois-docs-theme"); if(mode==="dark"||(!mode&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark") } catch { if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark") }</script>
</head>
<body>${html}<script src="/docs.js"></script></body>
</html>`);
}
writeDoc("/components/", "Components", "Browse the Vois component registry.", renderCatalog(items, titles));
for (const page of foundations) {
  writeDoc("/foundations/" + page.id + "/", page.title, page.description, renderFoundation(page, docs.tokens, titles));
}
console.log("Built the component catalog and " + foundations.length + " foundation pages.");
