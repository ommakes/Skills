// Renders components with children in the two forms a Next.js server page sends them to a "use client" file, which a
// render from plain JSX never shows: the child itself as a lazy node, and a child whose type is a lazy reference.
// Run: node registry/scripts/server-page.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { aliasMap } from "../harness/build.mjs";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));

async function load() {
  const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));
  // The name is the one .gitignore already covers for a bundled server render.
  const dir = mkdtempSync(join(registryDir, ".icon-button-test-"));
  try {
    const out = join(dir, "bundle.mjs");
    await build({
      stdin: {
        contents: ["button", "badge", "field", "segmented-control"].map((n) => `export * from "@/components/ui/${n}";`).join("\n") +
          '\nexport { prerenderToNodeStream } from "react-dom/static"; export { createElement, lazy } from "react";',
        resolveDir: registryDir, loader: "ts",
      },
      bundle: true, format: "esm", platform: "node", outfile: out, jsx: "automatic", logLevel: "silent",
      external: ["react", "react-dom", "react/*", "react-dom/*"], // one React, loaded from registry/node_modules
      plugins: [{
        name: "vois-alias",
        setup(b) {
          b.onResolve({ filter: /^@\// }, (args) => {
            const path = aliases.get(args.path);
            return path ? { path } : { errors: [{ text: `${args.path} is not a registry install target` }] };
          });
        },
      }],
    });
    return await import(pathToFileURL(out).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const m = await load();
const h = m.createElement;
const later = (value) => m.lazy(() => new Promise((ok) => setTimeout(() => ok({ default: value }), 5)));
async function html(el) {
  const { prelude } = await m.prerenderToNodeStream(el, { onError() {} }); // waits for everything late
  let out = "";
  for await (const chunk of prelude) out += chunk;
  return out;
}
const link = () => h("a", { href: "/x" }, "Open");

test("Button asChild takes on a link that arrives late, and does not wrap it in a button", async () => {
  const out = await html(h(m.Button, { asChild: true }, later(link())));
  assert.match(out, /^<a [^>]*href="\/x"/);
  assert.doesNotMatch(out, /<button/);
  assert.equal(out, await html(h(m.Button, { asChild: true }, link())));
});

test("Button asChild with two children, or text, is still a plain button", async () => {
  assert.match(await html(h(m.Button, { asChild: true }, link(), link())), /^<button/);
  assert.match(await html(h(m.Button, { asChild: true }, "Open")), /^<button/);
});

test("a disabled Badge link that arrives late loses its href", async () => {
  const out = await html(h(m.Badge, { asChild: true, "aria-disabled": true }, later(link())));
  assert.doesNotMatch(out, /href/);
  assert.match(out, /tabindex="-1"/);
});

test("FieldControl wires a control that arrives late, and still rejects two", async () => {
  const field = (...kids) => h(m.Field, { controlId: "name" }, h(m.FieldControl, null, ...kids));
  assert.match(await html(field(later(h("input", {})))), /<input id="name"/);
  await assert.rejects(html(field(h("input", { key: 1 }), h("input", { key: 2 }))));
});

test("SegmentedControl picks the first enabled item when the item's type is a reference", async () => {
  const Item = later(m.SegmentedControlItem);
  const out = await html(h(m.SegmentedControl, { "aria-label": "Size" }, h(Item, { value: "s", disabled: true }, "S"), h(Item, { value: "m" }, "M"), h(Item, { value: "l" }, "L")));
  assert.deepEqual([...out.matchAll(/aria-checked="(true|false)"/g)].map((x) => x[1]), ["false", "true", "false"]);
  assert.match(out, /data-thumb=""/);
});
