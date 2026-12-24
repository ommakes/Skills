// Run after npm run build, with Playwright and Chromium available.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../public/", import.meta.url));
let playwright;
try { playwright = createRequire(import.meta.url)("playwright"); } catch {
  try { playwright = createRequire(new URL("../../package.json",import.meta.url))("playwright"); } catch {}
}
const missing = !playwright ? "Playwright unavailable" : !existsSync(join(root,"foundations/tokens/index.html")) ? "Build the documentation first" : false;
test("mobile navigation, architecture and horizontal table overflow", {skip:missing}, async t=>{
  let browser;
  try { browser=await playwright.chromium.launch(); } catch { t.skip("Chromium unavailable"); return; }
  const server=createServer(async(req,res)=>{
    try {
      let path=resolve(root,"."+new URL(req.url,"http://localhost").pathname);
      if(!path.startsWith(root)) throw new Error("Outside root");
      if((await stat(path)).isDirectory())path=join(path,"index.html");
      const content=await readFile(path);
      res.setHeader("Content-Type",({".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".woff2":"font/woff2"})[extname(path)]||"application/octet-stream");
      res.end(content);
    } catch { res.statusCode=404;res.end("Not found"); }
  });
  await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
  const base="http://127.0.0.1:"+server.address().port;
  try {
    for(const width of [320,375,390,768]) {
      const page=await browser.newPage({viewport:{width,height:844}});
      const noPageOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), "page must not scroll sideways at "+width);
      await page.goto(base+"/foundations/tokens/");
      await page.getByRole("heading",{name:"Token architecture",exact:true}).waitFor();
      await noPageOverflow();
      const trigger=page.getByRole("button",{name:"Open documentation navigation"});
      await trigger.click();
      const dialog=page.getByRole("dialog",{name:"Registry navigation"});
      assert.ok(await dialog.isVisible());
      assert.equal(await dialog.locator('[aria-current="page"]').textContent(),"Token overview");
      await page.keyboard.press("Escape");
      await dialog.waitFor({state:"hidden"});
      assert.ok(await trigger.evaluate(e=>e===document.activeElement));
      await page.goto(base+"/foundations/colors/?layer=System");
      const system=page.locator('[data-layer-panel="System"]');
      await system.waitFor();
      const wrap=system.locator(".docs-table-wrap").first();
      assert.ok(await wrap.evaluate(e=>e.scrollWidth>e.clientWidth && getComputedStyle(e.querySelector("td")).whiteSpace==="nowrap"), "token table must scroll locally at "+width);
      await noPageOverflow();
      await page.goto(base+"/components/button/");
      await page.getByRole("heading",{name:"Button",exact:true}).waitFor();
      await noPageOverflow();
      await page.close();
    }
  } finally { await browser.close(); server.close(); }
});
