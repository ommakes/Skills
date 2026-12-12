// Run after node harness/build.mjs with Playwright installed at the repository root.
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { fileURLToPath } from "node:url"

const browser = await chromium.launch()
try {
  for (const touch of [false, true]) {
    const page = await browser.newPage({ hasTouch: touch, isMobile: touch, viewport: { width: touch ? 390 : 1200, height: 844 } })
    page.setDefaultTimeout(3000)
    await page.route("http://localhost/**", route => {
      const path = new URL(route.request().url()).pathname
      const file = path === "/app.js" || path === "/app.css" ? path.slice(1) : "index.html"
      return route.fulfill({ path: fileURLToPath(new URL("../harness/dist/" + file, import.meta.url)) })
    })
    await page.goto("http://localhost/data-table?theme=light")
    const rows = page.locator("tbody tr")
    const first = rows.first()
    const more = first.getByRole("button", { name: /More actions/ })
    const quick = first.getByRole("button", { name: "Favorite" })
    await more.scrollIntoViewIfNeeded()
    const before = await more.boundingBox()
    const opacity = () => quick.evaluate(el => getComputedStyle(el.parentElement).opacity)
    assert.equal(await opacity(), touch ? "1" : "0")
    if (!touch) {
      await first.hover()
      await quick.click()
      assert.equal(await quick.getAttribute("aria-pressed"), "true")
      await page.mouse.move(0, 0)
      await more.focus()
      assert.equal(await opacity(), "1")
      assert.deepEqual(await more.boundingBox(), before)
    }
    await more.click()
    await page.getByRole("menuitem").click()
    await first.getByRole("checkbox").click()
    await rows.nth(2).getByRole("checkbox").click({ modifiers: ["Shift"] })
    await page.getByText("3 selected").waitFor()
    assert.equal(await page.locator("thead [role=checkbox]").getAttribute("aria-checked"), "mixed")
    await page.getByText("Clear selection").click()
    assert.equal(await page.locator("[data-selected=true]").count(), 0)
    const header = page.locator("thead [role=checkbox]")
    assert.equal(await header.evaluate(el => el === document.activeElement), true)
    await header.click()
    await page.getByText("6 selected").waitFor()
    await header.click()
    assert.equal(await rows.first().evaluate(el => el.offsetHeight), 48)
    await page.getByText("Relaxed rows").click()
    assert.equal(await rows.first().evaluate(el => el.offsetHeight), 64)
    await page.getByRole("button", { name: "Renewal" }).click()
    assert.match(await first.innerText(), /Noah Park/)
    await page.getByLabel("Search members").fill("maya")
    assert.equal(await rows.count(), 1)
    await page.close()
  }
} finally {
  await browser.close()
}
