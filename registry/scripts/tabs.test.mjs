// Drives the vois-tabs story in a real browser with Preflight (Tailwind's reset, in `@layer base`) cut out of the stylesheet, as in
// a host app that does not ship it, and checks that a tab trigger does not show the browser's button look, and that a hidden panel
// stays hidden when a host rule in a lower layer gives panels a display. Needs the `playwright` package and a Chromium; without
// them the tests are skipped, not passed. It builds harness/dist, serves it on a free port, and stops the server at the end.
// Run: node registry/scripts/tabs.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const require = createRequire(import.meta.url);
const playwright = (() => {
  for (const from of [import.meta.url, resolve(registryDir, "..", "package.json")]) {
    try { return createRequire(from)("playwright"); } catch { /* try the next place */ }
  }
  return null;
})();
const browserOk = (() => {
  if (!playwright) return false;
  const r = spawnSync(process.execPath, ["-e", "const p=require('playwright');p.chromium.launch().then(b=>b.close()).then(()=>process.exit(0),()=>process.exit(1))"], { stdio: "ignore", cwd: registryDir });
  return r.status === 0 || spawnSync(process.execPath, ["-e", "process.exit(0)"]).status === 0 && false;
})();
const skip = browserOk ? false : "playwright or its Chromium is not installed here, so the real-browser tests did not run";

let server, browser, base;

function freePort() {
  return new Promise((ok, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => ok(port)); });
  });
}

before(async () => {
  if (skip) return;
  const built = spawnSync(process.execPath, ["harness/build.mjs"], { cwd: registryDir, encoding: "utf8" });
  assert.equal(built.status, 0, built.stderr || built.stdout);
  const port = await freePort();
  server = spawn(process.execPath, ["harness/serve.mjs"], { cwd: registryDir, env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
  base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(base)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await playwright.chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.kill();
});


// Removes the balanced `@layer base { ... }` block, which is where Tailwind puts Preflight.
function withoutPreflight(css) {
  const start = css.indexOf("@layer base {");
  assert.ok(start >= 0, "the harness stylesheet has a base layer");
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(0, start) + css.slice(i + 1);
  }
  throw new Error("unbalanced base layer");
}

async function open({ preflight }) {
  const page = await browser.newPage({ viewport: { width: 900, height: 500 } });
  if (!preflight) {
    await page.route("**/app.css", async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: withoutPreflight(await res.text()) });
    });
  }
  await page.goto(`${base}/tabs?theme=light`);
  await page.locator('[data-slot="tabs-trigger"]').first().waitFor();
  return page;
}

const styleOf = (page, selector, props) =>
  page.locator(selector).first().evaluate((el, props) => Object.fromEntries(props.map((p) => [p, getComputedStyle(el)[p]])), props);

test("without Preflight a tab trigger has no native button border, background, padding or font", { skip }, async () => {
  const page = await open({ preflight: false });
  // The stylesheet really lost its reset: a bare button in the page shows the browser's own look.
  const bare = await page.evaluate(() => { const b = document.createElement("button"); document.body.append(b); const s = getComputedStyle(b); return { border: s.borderTopWidth, box: s.boxSizing }; });
  assert.notEqual(bare.border, "0px", "the page has no Preflight, so a plain button keeps its border");
  for (const [name, selector] of [["pill", '[data-slot="tabs-list"][data-variant="pill"] [data-slot="tabs-trigger"]'], ["underline", '[data-slot="tabs-list"][data-variant="underline"] [data-slot="tabs-trigger"]']]) {
    const s = await styleOf(page, selector, ["boxSizing", "appearance", "borderTopStyle", "backgroundColor", "paddingTop", "fontFamily"]);
    assert.equal(s.boxSizing, "border-box", `${name}: box-sizing`);
    assert.equal(s.appearance, "none", `${name}: appearance`);
    assert.notEqual(s.fontFamily, "", `${name}: font family is set`);
  }
  const under = await styleOf(page, '[data-slot="tabs-list"][data-variant="underline"] [data-slot="tabs-trigger"]', ["borderTopWidth", "backgroundColor", "fontFamily"]);
  assert.equal(under.borderTopWidth, "0px", "underline: no native border");
  assert.equal(under.backgroundColor, "rgba(0, 0, 0, 0)", "underline: no native button fill");
  const body = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  assert.equal(under.fontFamily, body, "the trigger inherits the page font, not the browser's button font");
  await page.close();
});

test("with Preflight the pill and underline triggers look the same as without it", { skip }, async () => {
  const props = ["borderTopWidth", "backgroundColor", "paddingTop", "paddingLeft", "height", "fontFamily", "fontWeight", "color"];
  const sel = (v) => `[data-slot="tabs-list"][data-variant="${v}"] [data-slot="tabs-trigger"]`;
  const read = async (preflight) => {
    const page = await open({ preflight });
    const out = { pill: await styleOf(page, sel("pill"), props), underline: await styleOf(page, sel("underline"), props) };
    await page.close();
    return out;
  };
  assert.deepEqual(await read(false), await read(true));
});

test("a hidden panel stays hidden when a host rule gives panels a display", { skip }, async () => {
  const page = await open({ preflight: false });
  await page.addStyleTag({ content: "@layer components { [role=tabpanel] { display: grid; } }" });
  await page.locator('[role="tabpanel"]').first().evaluate((el) => { el.hidden = true; });
  assert.equal(await page.locator('[role="tabpanel"]').first().evaluate((el) => getComputedStyle(el).display), "none");
  await page.close();
});

test("attached tabs join the panel at both sizes and keep keyboard focus visible", { skip }, async () => {
  const page = await open({ preflight: true });
  try {
    for (const theme of ["light", "dark"]) {
      await page.goto(`${base}/tabs?theme=${theme}`);
      const list = page.getByRole("tablist", { name: "Discussion sections" });
      const root = list.locator("..");
      const middle = list.getByRole("tab", { name: "Comments" });
      const first = list.getByRole("tab", { name: "Post" });
      const last = list.getByRole("tab", { name: "History" });
      const panel = root.getByRole("tabpanel");
      const style = (locator, property) =>
        locator.evaluate((el, property) => getComputedStyle(el)[property], property);

      assert.equal(await style(middle, "borderTopLeftRadius"), "12px");
      assert.equal(await style(middle, "backgroundColor"), await style(panel, "backgroundColor"));
      assert.equal(await middle.locator("[data-curve]:visible").count(), 2);
      const triggerBox = await middle.boundingBox();
      const panelBox = await panel.boundingBox();
      assert.equal(triggerBox.y + triggerBox.height, panelBox.y + 1);

      await middle.focus();
      await page.keyboard.press("ArrowLeft");
      await first.and(page.getByRole("tab", { selected: true })).waitFor();
      const ring = await first.evaluate((el) => {
        const styles = getComputedStyle(el, "::after");
        return {
          width: styles.borderTopWidth,
          radii: [styles.borderTopLeftRadius, styles.borderTopRightRadius,
            styles.borderBottomRightRadius, styles.borderBottomLeftRadius],
        };
      });
      assert.equal(ring.width, "2px");
      assert.deepEqual(ring.radii, ["10px", "10px", "10px", "10px"]);
      assert.equal(await style(panel, "borderTopLeftRadius"), "0px");
      assert.equal(await first.locator("[data-curve=start]:visible").count(), 0);

      await page.keyboard.press("End");
      await last.and(page.getByRole("tab", { selected: true })).waitFor();
      assert.equal(await style(panel, "borderTopRightRadius"), "0px");
      assert.equal(await last.locator("[data-curve=end]:visible").count(), 0);

      await list.evaluate((el) => { el.dataset.size = "lg"; });
      assert.equal(await style(last, "borderTopLeftRadius"), "16px");
      await root.evaluate((el) => { el.dir = "rtl"; });
      assert.equal(await style(panel, "borderTopLeftRadius"), "0px");
    }
  } finally {
    await page.close();
  }
});
