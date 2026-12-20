#!/usr/bin/env node
// Checks vois-combobox against the rows of its behavior card (vois-components/behaviors/combobox.json) that it does
// itself. The server-render tests bundle the real registry file with esbuild. The real-browser tests drive the harness
// page /combobox and need `playwright` with a Chromium; without them they are skipped, not passed.
// Run: node registry/scripts/combobox.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { aliasMap } from "../harness/build.mjs";
import { registryDir, skip, start } from "./harness-browser.mjs";

const aliases = aliasMap(JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8")));

async function loadServer() {
  const dir = mkdtempSync(join(registryDir, ".combobox-test-"));
  try {
    const out = join(dir, "bundle.mjs");
    await build({
      stdin: {
        contents: ['export { Combobox, foldForSearch } from "@/components/ui/combobox"', 'export { renderToStaticMarkup } from "react-dom/server"', 'export { createElement } from "react"'].join("\n"),
        resolveDir: registryDir,
        loader: "ts",
      },
      bundle: true,
      format: "esm",
      platform: "node",
      outfile: out,
      jsx: "automatic",
      external: ["react", "react-dom", "react/*", "react-dom/*"],
      banner: { js: 'import { createRequire as __voisCreateRequire } from "node:module"; const require = __voisCreateRequire(import.meta.url);' },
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

const m = await loadServer();
const h = m.createElement;
const render = (props) => m.renderToStaticMarkup(h(m.Combobox, props));
const OPTIONS = [
  { value: "zurich", label: "Zürich" },
  { value: "lisbon", label: "Lisbon" },
  { value: "kyiv", label: "Kyiv", disabled: true },
];
const tag = (s, name) => s.match(new RegExp(`<${name}[^>]*>`))[0];

test("the trigger is a button with the combobox role and a dialog popup, closed, showing the placeholder", () => {
  const s = render({ options: OPTIONS, placeholder: "Choose a city" });
  const button = tag(s, "button");
  assert.match(button, /type="button"/);
  assert.match(button, /role="combobox"/);
  assert.match(button, /aria-expanded="false"/);
  assert.match(button, /aria-haspopup="dialog"/, "Radix's own popup type stays; it adds aria-controls for the popup once open");
  assert.match(button, /data-placeholder=""/);
  assert.match(s, />Choose a city</);
});

test("BHV-COMBOBOX-001: the trigger shows the chosen label, and several labels joined in multiple mode", () => {
  assert.match(render({ options: OPTIONS, defaultValue: "zurich" }), /data-slot="combobox-value"[^>]*>Zürich</);
  assert.doesNotMatch(tag(render({ options: OPTIONS, defaultValue: "zurich" }), "button"), /data-placeholder/);
  assert.match(render({ options: OPTIONS, multiple: true, defaultValue: ["lisbon", "zurich"] }), />Lisbon, Zürich</);
  assert.match(render({ options: OPTIONS, defaultValue: "gone", placeholder: "Pick" }), />Pick</, "a value with no option shows the placeholder");
});

test("BHV-COMBOBOX-028: a hidden native select submits the value, one entry per value in multiple mode", () => {
  const single = render({ options: OPTIONS, defaultValue: "lisbon", name: "city", required: true });
  const select = tag(single, "select");
  assert.match(select, /name="city"/);
  assert.match(select, /required=""/);
  assert.match(select, /aria-hidden="true"/);
  assert.match(select, /tabindex="-1"/);
  assert.match(single, /<option value="lisbon" selected="">Lisbon<\/option>/);
  assert.match(single, /<option value=""><\/option>/, "single mode can be empty, so required can block it");
  const many = render({ options: OPTIONS, multiple: true, defaultValue: ["lisbon", "zurich"], name: "cities" });
  assert.match(tag(many, "select"), /multiple=""/);
  assert.match(many, /<option value="zurich" selected="">/);
  assert.match(many, /<option value="lisbon" selected="">/);
  assert.doesNotMatch(many, /<option value=""><\/option>/);
});

test("BHV-COMBOBOX-022: a disabled combobox can't be focused and submits nothing", () => {
  const s = render({ options: OPTIONS, defaultValue: "lisbon", name: "city", disabled: true });
  assert.match(tag(s, "button"), /disabled=""/);
  assert.match(tag(s, "select"), /disabled=""/);
});

test("A Field's id, description and error go on the trigger", () => {
  const button = tag(render({ options: OPTIONS, id: "city", "aria-describedby": "city-hint", "aria-invalid": true }), "button");
  assert.match(button, /id="city"/);
  assert.match(button, /aria-describedby="city-hint"/);
  assert.match(button, /aria-invalid="true"/);
});

test("BHV-COMBOBOX-005: matching folds case and accents, and the label keeps its spelling", () => {
  assert.equal(m.foldForSearch("Zürich"), "zurich");
  assert.equal(m.foldForSearch("ISTANBUL"), "istanbul", "no locale-specific dotless i");
  assert.equal(m.foldForSearch("SÃO PAULO"), "sao paulo");
  assert.equal(m.foldForSearch("Bogotá").includes(m.foldForSearch("BOGOTA")), true);
  assert.match(render({ options: OPTIONS, defaultValue: "zurich" }), /Zürich/);
});

// ---------------------------------------------------------------------------------------------------------------
// Real browser, on the harness page /combobox (light theme only, so each field appears once).

let ctx;
before(async () => { if (!skip) ctx = await start(); });
after(async () => { await ctx?.stop(); });

async function page() {
  const p = await ctx.browser.newPage();
  await p.goto(`${ctx.base}/combobox?theme=light`);
  return p;
}
const trigger = (p, n) => p.locator("[data-slot=combobox-trigger]").nth(n);

const searchReady = (p) => p.waitForSelector("[data-slot=combobox-content] [cmdk-input]:focus");
const shown = (p) => p.locator("[data-slot=combobox-content] [role=option]").evaluateAll((els) => els.map((el) => el.getAttribute("data-value")));

test("BHV-COMBOBOX-001, 005, 018: typing filters by label ignoring accents, Enter chooses and closes, focus returns", { skip }, async () => {
  const p = await page();
  await trigger(p, 0).click();
  await searchReady(p);
  await p.keyboard.type("SAO");
  assert.deepEqual(await shown(p), ["sao-paulo"], "São Paulo matches without its accent and in capitals");
  await p.keyboard.press("Enter");
  await p.waitForSelector("[data-slot=combobox-content]", { state: "detached" });
  assert.equal(await trigger(p, 0).innerText(), "São Paulo");
  assert.equal(await p.evaluate(() => document.activeElement?.getAttribute("data-slot")), "combobox-trigger");
  await p.close();
});

test("BHV-COMBOBOX-019: the arrow keys skip a disabled option, and a disabled option can't be chosen", { skip }, async () => {
  const p = await page();
  await trigger(p, 0).click();
  await searchReady(p);
  await p.keyboard.type("ky");
  await p.keyboard.press("Enter");
  assert.equal(await p.locator("[data-slot=combobox-content]").count(), 1, "nothing was chosen, so the list stays open");
  await p.keyboard.press("Control+A");
  await p.keyboard.type("a");
  // Malmö is highlighted first. Kyiv (unavailable) matches too but is disabled, so Down Arrow goes past it.
  assert.deepEqual(await shown(p), ["malmo", "kyiv", "montreal", "sao-paulo", "bogota"]);
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  assert.equal(await trigger(p, 0).innerText(), "Montréal");
  await p.close();
});

test("Open, the trigger controls a named dialog that holds the list; Tab closes it and puts focus back on the trigger", { skip }, async () => {
  const p = await page();
  await trigger(p, 0).click();
  await searchReady(p);
  const controls = await trigger(p, 0).getAttribute("aria-controls");
  const popup = p.locator("[data-slot=combobox-content]");
  assert.equal(await popup.getAttribute("id"), controls);
  assert.equal(await popup.getAttribute("role"), "dialog");
  assert.equal(await popup.getAttribute("aria-label"), "Search cities");
  await p.keyboard.press("Tab");
  await p.waitForSelector("[data-slot=combobox-content]", { state: "detached" });
  assert.equal(await p.evaluate(() => document.activeElement?.getAttribute("data-slot")), "combobox-trigger");
  await p.close();
});


test("BHV-COMBOBOX-009: in multiple mode choosing toggles, keeps the list open and clears the search", { skip }, async () => {
  const p = await page();
  await trigger(p, 1).click();
  await p.keyboard.type("bog");
  await p.keyboard.press("Enter");
  assert.equal(await p.locator("[data-slot=combobox-content]").count(), 1, "still open");
  assert.equal(await p.locator("[data-slot=combobox-content] [cmdk-input]").inputValue(), "");
  assert.equal(await p.locator('[data-slot=combobox-content] [role=option][data-value="bogota"]').getAttribute("aria-checked"), "true");
  await p.keyboard.press("Escape");
  assert.equal(await trigger(p, 1).innerText(), "Lisbon, Montréal, Bogotá");
  await p.close();
});

test("Escape closes without a change, and Down Arrow on the trigger opens the list", { skip }, async () => {
  const p = await page();
  await trigger(p, 0).focus();
  await p.keyboard.press("ArrowDown");
  await p.waitForSelector("[data-slot=combobox-content]");
  await p.keyboard.type("lis");
  await p.keyboard.press("Escape");
  await p.waitForSelector("[data-slot=combobox-content]", { state: "detached" });
  assert.equal(await trigger(p, 0).innerText(), "Zürich");
  await p.close();
});

// ---------------------------------------------------------------------------------------------------------------
// What a screen reader is told: roles, names, states and the active option, read from the browser's accessibility
// tree through Playwright's role queries (they use the computed accessible name). A person still has to listen with a
// real screen reader for wording and timing; these catch a broken name, role or state before that.

const a11y = (p) => ({
  trigger: (name) => p.getByRole("combobox", { name, exact: true }).and(p.locator("[data-slot=combobox-trigger]")),
  dialog: () => p.getByRole("dialog", { name: "Search cities", exact: true }),
});

test("Screen reader: each trigger is a combobox named by its visible label, with its hint as the description", { skip }, async () => {
  const p = await page();
  const { trigger: t } = a11y(p);
  for (const name of ["Office city", "Cities to compare", "Home city", "Region (disabled)"]) assert.equal(await t(name).count(), 1, name);
  assert.equal(await t("Office city").getAttribute("aria-expanded"), "false");
  const described = await t("Office city").evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? "").join(" ")
  );
  assert.match(described, /Type to search\. Accents don't matter\./);
  await p.close();
});

test("Screen reader: the required field is marked invalid and its error is part of its description", { skip }, async () => {
  const p = await page();
  const home = a11y(p).trigger("Home city");
  assert.equal(await home.getAttribute("aria-invalid"), "true");
  assert.equal(await home.getAttribute("aria-required"), "true");
  const described = await home.evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? "").join(" ")
  );
  assert.match(described, /Choose your home city\./);
  assert.equal(await a11y(p).trigger("Region (disabled)").isDisabled(), true);
  await p.close();
});

test("Screen reader: open, focus is on a search field in a named dialog, and the field points at the active option", { skip }, async () => {
  const p = await page();
  const { trigger: t, dialog } = a11y(p);
  await t("Office city").click();
  await searchReady(p);
  assert.equal(await t("Office city").getAttribute("aria-expanded"), "true");
  assert.equal(await dialog().count(), 1);
  const search = dialog().getByRole("combobox", { name: "Search cities", exact: true });
  assert.equal(await search.count(), 1, "the search field has cmdk's combobox role and the search label as its name");
  assert.equal(await search.evaluate((el) => el === document.activeElement), true);
  const list = dialog().getByRole("listbox", { name: "Options", exact: true });
  assert.equal(await list.count(), 1);
  assert.equal(await search.getAttribute("aria-controls"), await list.getAttribute("id"));
  // The chosen option starts active, so the screen reader hears it first, with its state.
  // cmdk sets the attribute a render or two after the field takes focus, so wait for it rather than read it at once.
  const active = await search.evaluate(
    (el) =>
      new Promise((resolve) => {
        const read = () => el.getAttribute("aria-activedescendant");
        if (read()) return resolve(read());
        const observer = new MutationObserver(() => {
          if (read()) {
            observer.disconnect();
            resolve(read());
          }
        });
        observer.observe(el, { attributes: true, attributeFilter: ["aria-activedescendant"] });
        setTimeout(() => {
          observer.disconnect();
          resolve(read());
        }, 2000);
      })
  );
  assert.ok(active, "a highlighted option is announced");
  const activeOption = p.locator(`[id="${active}"]`);
  assert.equal(await activeOption.getAttribute("data-value"), "zurich");
  assert.match(await activeOption.evaluate((el) => el.textContent ?? ""), /Zürich.*chosen/);
  assert.equal(await activeOption.getAttribute("aria-selected"), "true");
  await p.keyboard.press("ArrowDown");
  const next = await search.getAttribute("aria-activedescendant");
  assert.notEqual(next, active, "the arrow key moves the announced option");
  assert.equal(await p.locator(`[id="${next}"]`).getAttribute("aria-selected"), "true");
  // Disabled options are announced as unavailable.
  assert.equal(await list.getByRole("option", { name: "Kyiv (unavailable)", disabled: true }).count(), 1);
  await p.keyboard.press("Escape");
  await p.close();
});

test("Screen reader: in multiple mode the chosen options are announced as checked, and the others as not checked", { skip }, async () => {
  const p = await page();
  await a11y(p).trigger("Cities to compare").click();
  await searchReady(p);
  const list = a11y(p).dialog().getByRole("listbox", { name: "Options", exact: true });
  assert.equal(await list.getByRole("option", { name: "Lisbon", checked: true }).count(), 1);
  assert.equal(await list.getByRole("option", { name: "Montréal", checked: true }).count(), 1);
  assert.equal(await list.getByRole("option", { name: "Malmö", checked: false }).count(), 1);
  await p.keyboard.press("Escape");
  await p.close();
});
