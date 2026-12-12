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
  // A mouse screen and a touch screen that both scroll sideways, and a phone.
  for (const [width, touch] of [[800, false], [800, true], [390, true]]) {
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
    const region = page.getByRole("region", { name: "Members" })
    const more = first.getByRole("button", { name: /More actions/ })
    const quick = first.locator('button[aria-label="Favorite"]')
    await more.waitFor()

    // Actions are always shown, at the right edge of the table. A narrow table keeps More only.
    assert.equal(await quick.isVisible(), !narrow)
    const edge = async () => (await region.boundingBox()).x + await region.evaluate(el => el.clientWidth)
    const gap = async () => { const box = await more.boundingBox(); return await edge() - (box.x + box.width) }
    assert.ok(await gap() >= 0 && await gap() <= 14, "More sits at the right edge")

    // The header and the first column stay put; More stays at the right edge.
    const header = page.locator("thead th").nth(1)
    const name = first.locator("td").nth(1)
    const [headBefore, nameBefore] = [await header.boundingBox(), await name.boundingBox()]
    await region.evaluate(el => { el.scrollLeft = 200 })
    assert.equal((await name.boundingBox()).x, nameBefore.x)
    assert.ok(await gap() <= 14)
    await region.evaluate(el => { el.scrollTop = 200 })
    assert.equal((await header.boundingBox()).y, headBefore.y)
    await region.evaluate(el => { el.scrollLeft = 0; el.scrollTop = 0 })

    // Long text is cut in the middle, and the whole string is still there for a screen reader.
    const email = first.locator("td").filter({ hasText: "@members" }).locator('[data-slot=middle-truncate]')
    const shown = await email.locator('[data-slot=middle-truncate-text]').textContent()
    assert.match(shown, /^maya.*….*\.org$/)
    assert.equal(await email.getAttribute("title"), "maya.chen.montgomery-vale@members.example.org")
    assert.match(await email.locator(".sr-only").textContent(), /^maya\.chen\.montgomery-vale@/)

    if (!touch) {
      // One wheel gesture, one axis.
      await region.hover()
      const position = () => region.evaluate(el => [el.scrollLeft, el.scrollTop])
      await page.mouse.wheel(90, 40)
      await page.waitForTimeout(100)
      let [x, y] = await position()
      assert.ok(x > 0 && y === 0, `sideways only, got ${x},${y}`)
      await page.mouse.wheel(40, 90)
      await page.waitForTimeout(100)
      assert.deepEqual(await position(), [x, 90])
      await region.evaluate(el => { el.scrollLeft = 0; el.scrollTop = 0 })

      // Spare width is shared, so the whole address comes back when there is room, and is cut again without it.
      await page.locator("main").evaluate(el => { el.style.maxWidth = "none" })
      await page.setViewportSize({ width: 2600, height: 844 })
      await page.waitForFunction(() => !document.querySelector("tbody tr [title*='@']"))
      await page.setViewportSize({ width, height: 844 })
      await page.waitForFunction(() => document.querySelector("tbody tr [title*='@']"))

      await quick.click()
      assert.equal(await quick.getAttribute("aria-pressed"), "true")
    }
    const cell = first.locator("td").last()
    const tint = () => cell.evaluate(el => getComputedStyle(el).backgroundImage)
    await more.click()
    await page.getByRole("menuitem", { name: "Copy name" }).click()
    const status = page.getByRole("status").filter({ hasText: /selected/ })
    const live = page.locator("span.sr-only[role=status]")
    assert.equal(await live.textContent(), "")
    await first.getByRole("checkbox").click()
    assert.equal(await status.textContent(), "1 selected")
    assert.match(await tint(), /linear-gradient/)
    await rows.nth(2).getByRole("checkbox").click({ modifiers: ["Shift"] })
    const bar = page.getByRole("group", { name: "Selection actions" })
    await bar.getByText("3 selected").waitFor()
    const all = page.locator("thead [role=checkbox]")
    assert.equal(await all.getAttribute("aria-checked"), "mixed")
    await page.getByText("Clear selection").click()
    assert.equal(await page.locator("[data-selected=true]").count(), 0)
    assert.equal(await all.evaluate(el => el === document.activeElement), true)
    await all.click()
    await bar.getByText("24 selected").waitFor()
    await all.click()
    assert.equal(await rows.first().evaluate(el => el.offsetHeight), 48)
    await page.getByText("Relaxed rows").click()
    assert.equal(await rows.first().evaluate(el => el.offsetHeight), 64)
    // Ascending, descending, none.
    const sort = page.getByRole("button", { name: "Renewal" })
    await sort.click()
    assert.match(await first.innerText(), /Noah/)
    await sort.click()
    await sort.click()
    assert.equal(await page.locator("th[aria-sort]").count(), 0)
    await page.getByLabel("Search members").fill("maya")
    assert.equal(await rows.count(), 4)
    await page.close()
  }
} finally {
  await browser.close()
}
