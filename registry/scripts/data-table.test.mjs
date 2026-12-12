// Run: npm run data-table:test. Needs Playwright installed at the repository root. Skipped without it, except in CI.
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"

const { chromium } = await import("playwright").catch(error => {
  if (process.env.CI) throw error
  console.log("data-table: SKIPPED, playwright is not installed")
  process.exit(0)
})

const browser = await chromium.launch()
try {
  // A wide mouse screen, a wide touch screen and a phone.
  for (const [width, touch] of [[1200, false], [1024, true], [390, true]]) {
    const narrow = width < 500
    const page = await browser.newPage({ hasTouch: touch, isMobile: touch, viewport: { width, height: 844 } })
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
    const quick = first.locator('button[aria-label="Favorite"]')
    await more.scrollIntoViewIfNeeded()
    const before = await more.boundingBox()
    const opacity = () => quick.evaluate(el => getComputedStyle(el.parentElement).opacity)
    const cell = first.locator("td").last()
    const tint = () => cell.evaluate(el => getComputedStyle(el).backgroundImage)
    assert.equal(await quick.isVisible(), !narrow)
    if (!narrow) assert.equal(await opacity(), touch ? "1" : "0")
    if (!touch) {
      await first.hover()
      assert.match(await tint(), /linear-gradient/)
      await quick.click()
      assert.equal(await quick.getAttribute("aria-pressed"), "true")
      await page.mouse.move(0, 0)
      await more.focus()
      assert.equal(await opacity(), "1")
      assert.deepEqual(await more.boundingBox(), before)
    }
    await page.mouse.move(0, 0)
    await more.click()
    if (!touch) await page.waitForFunction(() => getComputedStyle(document.querySelector('tbody [aria-label="Favorite"]').parentElement).opacity === "1")
    await page.getByRole("menuitem", { name: "Copy name" }).click()
    const status = page.getByRole("status").filter({ hasText: /selected/ })
    const region = page.locator("span.sr-only[role=status]")
    assert.equal(await region.textContent(), "")
    await first.getByRole("checkbox").click()
    assert.equal(await status.textContent(), "1 selected")
    assert.match(await tint(), /linear-gradient/)
    await rows.nth(2).getByRole("checkbox").click({ modifiers: ["Shift"] })
    await page.getByRole("group", { name: "Selection actions" }).getByText("3 selected").waitFor()
    assert.equal(await page.locator("thead [role=checkbox]").getAttribute("aria-checked"), "mixed")
    await page.getByText("Clear selection").click()
    assert.equal(await page.locator("[data-selected=true]").count(), 0)
    const header = page.locator("thead [role=checkbox]")
    assert.equal(await header.evaluate(el => el === document.activeElement), true)
    await header.click()
    await page.getByRole("group", { name: "Selection actions" }).getByText("6 selected").waitFor()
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
