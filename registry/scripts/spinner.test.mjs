// Renders vois-spinner on the server and checks the wait before it shows (registry 0.44.0): the arc keeps its space but
// is invisible and the status is empty on the first render, delay={0} shows both at once, aria-hidden drops the
// status, and a loading Button locks on its first render but shows no spinner yet. The component is bundled with
// esbuild from the file the registry ships (the harness's aliasMap).
// Run: node registry/scripts/spinner.test.mjs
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
  const dir = mkdtempSync(join(registryDir, ".spinner-test-"));
  try {
    const out = join(dir, "bundle.mjs");
    await build({
      stdin: {
        contents: 'export { Spinner, useDelayedLoading, SPINNER_DELAY, SPINNER_MIN_DURATION } from "@/components/ui/spinner"; export { Button } from "@/components/ui/button"; export { renderToStaticMarkup } from "react-dom/server"; export { createElement } from "react";',
        resolveDir: registryDir,
        loader: "ts",
      },
      bundle: true,
      format: "esm",
      platform: "node",
      outfile: out,
      jsx: "automatic",
      external: ["react", "react-dom", "react/*", "react-dom/*"],
      logLevel: "silent",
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
const html = (props) => m.renderToStaticMarkup(m.createElement(m.Spinner, props));
const statusText = (h) => (/<span class="sr-only">([^<]*)<\/span>/.exec(h) || [])[1];

test("the thresholds are 400ms before it shows and 500ms once shown", () => {
  assert.equal(m.SPINNER_DELAY, 400);
  assert.equal(m.SPINNER_MIN_DURATION, 500);
});

test("by default the arc keeps its space but is invisible, and the status is empty", () => {
  const h = html({ label: "Loading orders" });
  assert.match(h, /role="status"/);
  assert.match(h, /data-shown="false"/);
  assert.match(h, /class="[^"]*\binvisible\b/);
  assert.equal(statusText(h), "");
});

test("delay={0} shows the arc and the label at once", () => {
  const h = html({ label: "Loading orders", delay: 0 });
  assert.match(h, /data-shown="true"/);
  assert.doesNotMatch(h, /\binvisible\b/);
  assert.equal(statusText(h), "Loading orders");
});

// The guard that reads a bad delay as 400ms acts on the timer, which a server render never runs, so this only checks
// that a bad value does not show the arc on the first render. The timer path is checked by reading the code.
test("a bad delay does not show the arc on the first render", () => {
  for (const delay of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
    const h = html({ delay });
    assert.match(h, /data-shown="false"/, `delay ${delay}`);
  }
});

test("aria-hidden renders the bare svg with no status", () => {
  const h = html({ "aria-hidden": "true", delay: 0 });
  assert.doesNotMatch(h, /role="status"/);
  assert.match(h, /^<svg/);
});

test("a loading Button locks at once but shows no spinner yet", () => {
  const h = m.renderToStaticMarkup(m.createElement(m.Button, { loading: true }, "Save"));
  const tag = /<button[^>]*>/.exec(h)[0];
  assert.match(tag, /aria-busy="true"/);
  assert.match(tag, /aria-disabled="true"/);
  assert.doesNotMatch(tag, /data-loading=/, "the label stays visible during the wait");
  assert.doesNotMatch(h, /data-slot="button-spinner"/);
  assert.match(h, />Save</);
});

test("a Button that is not loading is not locked", () => {
  const tag = /<button[^>]*>/.exec(m.renderToStaticMarkup(m.createElement(m.Button, null, "Save")))[0];
  assert.doesNotMatch(tag, / aria-(busy|disabled)="/);
});

test("useDelayedLoading is false on the first render", () => {
  let seen;
  function Probe() {
    seen = m.useDelayedLoading(true);
    return null;
  }
  m.renderToStaticMarkup(m.createElement(Probe));
  assert.equal(seen, false);
});
