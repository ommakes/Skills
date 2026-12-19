// Checks registry items against the rows of their vois-components behavior cards that the item is meant to do itself
// (support "native"): Button's type and loading announcement (BHV-BUTTON-002, 010), Switch's Enter key (BHV-SWITCH-007),
// Tooltip's hover delay and provider (BHV-TOOLTIP-002) and the Command palette's search field name (BHV-COMMAND-019).
//
// The server-render tests bundle the real registry files with esbuild, their @/ imports resolved from the registry
// install targets (the harness's aliasMap). The real-browser tests build a small page from the same files and need the
// `playwright` package and a Chromium; without them they are skipped, not passed.
// Run: node registry/scripts/behavior-cards.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { aliasMap } from "../harness/build.mjs";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));

// A stand-in for vois-dialog that renders its children in place. A server render never opens the real Dialog (it
// portals), so this is how the test sees what CommandDialog puts inside it.
const INLINE_DIALOG_STUB = `import * as React from "react"
const Pass = ({ children }) => <>{children}</>
export const Dialog = Pass
export const DialogContent = ({ children }) => <div data-stub="dialog-content">{children}</div>
export const DialogHeader = ({ children }) => <div>{children}</div>
export const DialogTitle = ({ children }) => <h2>{children}</h2>
export const DialogDescription = ({ children }) => <p>{children}</p>
`;

function aliasPlugin({ inlineDialog = false } = {}) {
  return {
    name: "vois-alias",
    setup(b) {
      if (inlineDialog) {
        b.onResolve({ filter: /^@\/components\/ui\/dialog$/ }, () => ({ path: "dialog-stub", namespace: "stub" }));
        b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: INLINE_DIALOG_STUB, loader: "jsx", resolveDir: registryDir }));
      }
      b.onResolve({ filter: /^@\// }, (args) => {
        const path = aliases.get(args.path);
        return path ? { path } : { errors: [{ text: `${args.path} is not a registry install target` }] };
      });
    },
  };
}

async function loadServer() {
  const dir = mkdtempSync(join(registryDir, ".behavior-cards-test-"));
  try {
    const out = join(dir, "bundle.mjs");
    await build({
      stdin: {
        contents: [
          'export { Button } from "@/components/ui/button"',
          'export { Command, CommandDialog, CommandInput, CommandList } from "@/components/ui/command"',
          'export { renderToStaticMarkup } from "react-dom/server"',
          'export { createElement } from "react"',
        ].join("\n"),
        resolveDir: registryDir,
        loader: "ts",
      },
      bundle: true,
      format: "esm",
      platform: "node",
      outfile: out,
      jsx: "automatic",
      external: ["react", "react-dom", "react/*", "react-dom/*"], // one React, loaded from registry/node_modules
      // The radix-ui barrel brings in CommonJS packages (react-remove-scroll) that require("react"). An ESM bundle has
      // no require of its own, so give it one that resolves from the bundle's folder inside registry/.
      banner: { js: 'import { createRequire as __voisCreateRequire } from "node:module"; const require = __voisCreateRequire(import.meta.url);' },
      logLevel: "silent",
      plugins: [aliasPlugin({ inlineDialog: true })],
    });
    return await import(pathToFileURL(out).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const m = await loadServer();
const h = m.createElement;
const render = (el) => m.renderToStaticMarkup(el);
const firstTag = (s, tag) => s.match(new RegExp(`<${tag}[^>]*>`))[0];

test("BHV-BUTTON-002: a Button is type button unless it asks for submit", () => {
  assert.match(firstTag(render(h(m.Button, null, "Add row")), "button"), /type="button"/);
  assert.match(firstTag(render(h(m.Button, { type: "submit" }, "Save")), "button"), /type="submit"/);
  assert.match(firstTag(render(h(m.Button, { type: "reset" }, "Reset")), "button"), /type="reset"/);
  // An explicit undefined is the same as leaving it off, not the browser's submit.
  assert.match(firstTag(render(h(m.Button, { type: undefined }, "Add row")), "button"), /type="button"/);
});

test("BHV-BUTTON-002: with asChild the child keeps its own type, so a link gets none", () => {
  const link = render(h(m.Button, { asChild: true }, h("a", { href: "/orders" }, "Orders")));
  assert.doesNotMatch(firstTag(link, "a"), /type=/);
  const asked = render(h(m.Button, { asChild: true, type: "submit" }, h("button", null, "Save")));
  assert.match(firstTag(asked, "button"), /type="submit"/);
  const childOwn = render(h(m.Button, { asChild: true }, h("button", { type: "submit" }, "Save")));
  assert.match(firstTag(childOwn, "button"), /type="submit"/, "a native button child keeps the type it has");
  const childBare = render(h(m.Button, { asChild: true }, h("button", null, "Add row")));
  assert.match(firstTag(childBare, "button"), /type="button"/, "a native button child with no type does not submit");
});

test("BHV-BUTTON-010: a loading Button renders on the server without the live region, and its name does not change", () => {
  const s = render(h(m.Button, { loading: true }, "Save"));
  assert.match(firstTag(s, "button"), /aria-busy="true"/);
  assert.doesNotMatch(s, /role="status"/, "the region is a client-only portal");
  assert.doesNotMatch(s, /Loading/, "nothing is added to the button's own text");
});

test("BHV-COMMAND-019: CommandDialog names the search field with its title", () => {
  const s = render(h(m.CommandDialog, { open: true }, h(m.CommandInput, { placeholder: "Type a command" }), h(m.CommandList)));
  const label = s.match(/<label([^>]*)>([^<]*)<\/label>/);
  assert.ok(label && /cmdk-label/.test(label[1]), "cmdk renders its hidden label");
  assert.equal(label[2], "Command palette");
  const id = label[1].match(/\bid="([^"]+)"/)[1];
  assert.equal(firstTag(s, "input").match(/aria-labelledby="([^"]+)"/)?.[1], id, "the input is labelled by it");
});

test("BHV-COMMAND-019: CommandDialog's label wins over its title", () => {
  const s = render(h(m.CommandDialog, { open: true, title: "Commands", label: "Search actions" }, h(m.CommandInput), h(m.CommandList)));
  assert.match(s, /<label[^>]*>Search actions<\/label>/);
  assert.match(s, /<h2>Commands<\/h2>/);
});

// ---------------------------------------------------------------------------------------------------------------
// Real browser

const playwright = (() => {
  for (const from of [import.meta.url, resolve(registryDir, "..", "package.json")]) {
    try { return createRequire(from)("playwright"); } catch { /* try the next place */ }
  }
  return null;
})();
const browserOk = (() => {
  if (!playwright) return false;
  return spawnSync(process.execPath, ["-e", "const p=require('playwright');p.chromium.launch().then(b=>b.close()).then(()=>process.exit(0),()=>process.exit(1))"], { stdio: "ignore", cwd: registryDir }).status === 0;
})();
const skip = browserOk ? false : "playwright or its Chromium is not installed here, so the real-browser tests did not run";

const ENTRY = `
import * as React from "react"
import { createRoot } from "react-dom/client"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

window.__submits = {}
const count = (name) => (event) => { event.preventDefault(); window.__submits[name] = (window.__submits[name] ?? 0) + 1 }

function Loading() {
  const [loading, setLoading] = React.useState(false)
  window.__setLoading = setLoading
  return <div data-case="loading"><Button loadingLabel="Saving order">Save</Button><Button loading={loading}>Save</Button></div>
}

function Tip({ name, ...root }) {
  return (
    <Tooltip {...root}>
      <TooltipTrigger asChild><button data-trigger={name}>{name}</button></TooltipTrigger>
      <TooltipContent data-tip={name}>Tip {name}</TooltipContent>
    </Tooltip>
  )
}

createRoot(document.getElementById("root")).render(
  <>
    <form data-case="button" onSubmit={count("button")}>
      <input name="q" defaultValue="x" />
      <Button data-act="plain">Add row</Button>
      <Button data-act="submit" type="submit">Save</Button>
    </form>
    <Loading />
    <form data-case="switch" onSubmit={count("switch")}>
      <Switch data-act="switch" aria-label="Alerts" />
      <button type="submit">Save</button>
    </form>
    <form data-case="switch-disabled-submit" onSubmit={count("switch-disabled-submit")}>
      <Switch data-act="switch" aria-label="Alerts" />
      <button type="submit" disabled>Save</button>
    </form>
    <form data-case="switch-one-field" onSubmit={count("switch-one-field")}>
      <input name="a" />
      <Switch data-act="switch" aria-label="Alerts" />
    </form>
    <form data-case="switch-two-fields" onSubmit={count("switch-two-fields")}>
      <input name="a" /><input name="b" />
      <Switch data-act="switch" aria-label="Alerts" />
    </form>
    <form data-case="switch-fieldset-submit" onSubmit={count("switch-fieldset-submit")}>
      <Switch data-act="switch" aria-label="Alerts" />
      <fieldset disabled><button type="submit">Save</button></fieldset>
    </form>
    <form id="far-form" data-case="switch-by-id" onSubmit={count("switch-by-id")}><button type="submit">Save</button></form>
    <div data-case="switch-by-id-control"><Switch data-act="switch" aria-label="Alerts" form="far-form" /></div>
    <div data-case="switch-no-form"><Switch data-act="switch" aria-label="Alerts" /></div>
    <div data-case="tips">
      <Tip name="alone" />
      <Tip name="own-delay" delayDuration={0} />
      <TooltipProvider delayDuration={0}><Tip name="page-provider" /></TooltipProvider>
    </div>
  </>
)
`;

let dir, server, browser, base;
before(async () => {
  if (skip) return;
  dir = mkdtempSync(join(tmpdir(), "vois-behavior-cards-"));
  writeFileSync(join(dir, "entry.jsx"), ENTRY);
  await build({
    entryPoints: [join(dir, "entry.jsx")], outfile: join(dir, "app.js"), bundle: true, format: "iife", platform: "browser", target: "es2022",
    jsx: "automatic", nodePaths: [join(registryDir, "node_modules")], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
    plugins: [aliasPlugin()],
  });
  writeFileSync(join(dir, "index.html"), `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script src="/app.js"></script></body></html>`);
  server = createServer((req, res) => {
    const file = req.url.startsWith("/app.js") ? "app.js" : "index.html";
    res.writeHead(200, { "content-type": file === "app.js" ? "text/javascript" : "text/html" });
    res.end(readFileSync(join(dir, file)));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await playwright.chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

async function open() {
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  await page.goto(base);
  await page.locator("[data-case=tips]").waitFor();
  return page;
}
const submits = (page, name) => page.evaluate((name) => window.__submits[name] ?? 0, name);
const checked = (page, name) => page.locator(`[data-case=${name}] [data-act=switch]`).getAttribute("aria-checked");

test("BHV-BUTTON-002: in a real form, only the submit Button submits", { skip }, async () => {
  const page = await open();
  await page.locator("[data-case=button] [data-act=plain]").click();
  await page.locator("[data-case=button] [data-act=plain]").press("Enter");
  assert.equal(await submits(page, "button"), 0, "a Button with no type never submits");
  await page.locator("[data-case=button] [data-act=submit]").click();
  assert.equal(await submits(page, "button"), 1);
  await page.close();
});

test("BHV-BUTTON-010: after about a second of loading, a polite region outside the button says Loading", { skip }, async () => {
  const page = await open();
  await page.evaluate(() => window.__setLoading(true));
  const status = page.locator("[data-slot=button-loading-status]");
  await status.waitFor({ state: "attached" });
  assert.equal(await status.getAttribute("role"), "status");
  assert.equal(await status.textContent(), "", "the region is there, empty, before the delay");
  await page.waitForTimeout(1200);
  assert.equal(await status.textContent(), "Loading");
  assert.equal(await page.evaluate(() => !!document.querySelector("[data-case=loading] [data-slot=button-loading-status]")), false, "the region is not inside the button");
  assert.equal((await page.locator("[data-case=loading] button").nth(1).textContent()).includes("Loading"), false, "the button's own name does not change");
  await page.evaluate(() => window.__setLoading(false));
  await status.waitFor({ state: "detached" });
  await page.close();
});

test("BHV-BUTTON-010: a quick action stays silent", { skip }, async () => {
  const page = await open();
  await page.evaluate(() => {
    window.__heard = [];
    new MutationObserver(() => {
      const s = document.querySelector("[data-slot=button-loading-status]");
      if (s?.textContent) window.__heard.push(s.textContent);
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
    window.__setLoading(true);
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__setLoading(false));
  await page.waitForTimeout(1000);
  assert.deepEqual(await page.evaluate(() => window.__heard), []);
  await page.close();
});

test("BHV-SWITCH-007: Enter submits the form through its submit button and never toggles", { skip }, async () => {
  const page = await open();
  const sw = page.locator("[data-case=switch] [data-act=switch]");
  await sw.focus();
  await sw.press("Enter");
  assert.equal(await checked(page, "switch"), "false", "Enter did not toggle");
  assert.equal(await submits(page, "switch"), 1, "Enter submitted the form");
  await sw.press("Space");
  assert.equal(await checked(page, "switch"), "true", "Space still toggles");
  assert.equal(await submits(page, "switch"), 1, "Space did not submit");
  await page.close();
});

test("BHV-SWITCH-007: Enter follows the browser's implicit submission rules", { skip }, async () => {
  const page = await open();
  for (const [name, want] of [["switch-disabled-submit", 0], ["switch-fieldset-submit", 0], ["switch-one-field", 1], ["switch-two-fields", 0], ["switch-by-id", 1]]) {
    const control = name === "switch-by-id" ? "switch-by-id-control" : name;
    await page.locator(`[data-case=${control}] [data-act=switch]`).press("Enter");
    assert.equal(await submits(page, name), want, `${name}: submits ${want} time(s)`);
    assert.equal(await checked(page, control), "false", `${name}: Enter did not toggle`);
  }
  await page.locator("[data-case=switch-no-form] [data-act=switch]").press("Enter");
  assert.equal(await checked(page, "switch-no-form"), "false", "outside a form, Enter does nothing");
  await page.close();
});

const tipOpen = (page, name) => page.evaluate((name) => !!document.querySelector(`[data-tip="${name}"]`), name);

test("BHV-TOOLTIP-002: on hover a tooltip waits a short delay before it opens", { skip }, async () => {
  const page = await open();
  await page.locator("[data-trigger=alone]").hover();
  await page.waitForTimeout(150);
  assert.equal(await tipOpen(page, "alone"), false, "still closed 150ms in");
  await page.locator('[data-tip="alone"]').waitFor({ timeout: 1500 });
  await page.close();
});

test("BHV-TOOLTIP-002: keyboard focus opens a tooltip at once", { skip }, async () => {
  const page = await open();
  await page.locator("[data-trigger=alone]").focus();
  await page.waitForTimeout(100);
  assert.equal(await tipOpen(page, "alone"), true);
  await page.close();
});

test("BHV-TOOLTIP-002: a TooltipProvider around the page sets the timing, and a Tooltip's own delayDuration wins", { skip }, async () => {
  const page = await open();
  await page.locator("[data-trigger=page-provider]").hover();
  await page.waitForTimeout(100);
  assert.equal(await tipOpen(page, "page-provider"), true, "the outer provider's delay of 0 applies");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  await page.locator("[data-trigger=own-delay]").hover();
  await page.waitForTimeout(100);
  assert.equal(await tipOpen(page, "own-delay"), true, "the Tooltip's own delayDuration of 0 applies");
  await page.close();
});
