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
      await page.setViewportSize({ width: 4000, height: 844 })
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
    const live = page.locator("[data-live=selection]")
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
    await bar.getByText("25 selected").waitFor()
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
    assert.equal(await rows.count(), 10)
    await page.close()
  }

  async function open(width, touch = false) {
    const page = await browser.newPage({ hasTouch: touch, isMobile: touch, viewport: { width, height: 844 } })
    page.setDefaultTimeout(3000)
    await page.route("http://localhost/**", route => {
      const path = new URL(route.request().url()).pathname
      const file = path === "/app.js" || path === "/app.css" ? path.slice(1) : "index.html"
      return route.fulfill({ path: fileURLToPath(new URL("../harness/dist/" + file, import.meta.url)) })
    })
    await page.goto("http://localhost/data-table?theme=light")
    await page.locator("[data-row]").first().waitFor()
    return page
  }
  const focused = page => page.evaluate(() => document.activeElement.closest("[data-row]")?.dataset.rowId ?? "")
  const dialog = page => page.getByRole("dialog")
  const gone = page => page.waitForFunction(() => !document.querySelector("[role=dialog]"))

  // Keyboard, opening a row, paging, states.
  {
    const page = await open(900)
    const rows = page.locator("tbody tr")
    const ids = await page.locator("[data-row]").evaluateAll(all => all.map(el => el.dataset.rowId))
    assert.equal(await page.locator("[data-row][tabindex='0']").count(), 1, "one tab stop for the rows")
    await rows.first().focus()
    await page.keyboard.press("ArrowDown")
    assert.equal(await focused(page), ids[1])
    await page.keyboard.press("End")
    assert.equal(await focused(page), ids[24])
    await page.keyboard.press("Home")
    await page.keyboard.press("ArrowUp")
    assert.equal(await focused(page), ids[0], "stops at the first row")
    await page.keyboard.press("Space")
    assert.equal(await page.locator("[data-selected=true]").count(), 1)
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Shift+Space")
    assert.equal(await page.locator("[data-selected=true]").count(), 2)
    await page.keyboard.press("Enter")
    await dialog(page).waitFor()
    assert.match(await dialog(page).innerText(), /Julian Brooks Montgomery-Vale/)
    assert.equal(await page.locator("[data-row][data-open=true]").count(), 1)
    await page.keyboard.press("Escape")
    await gone(page)
    // Focus returns to the row once the panel has gone.
    await page.waitForFunction(name => document.activeElement.dataset.rowId === name, ids[1])

    // A click on plain cell space opens. Controls in the row do not.
    await rows.nth(3).locator("td").nth(3).click()
    await dialog(page).waitFor()
    await page.keyboard.press("Escape")
    await gone(page)
    await rows.nth(3).getByRole("checkbox").click()
    await rows.nth(3).locator('button[aria-label="Favorite"]').click()
    await rows.nth(3).getByRole("button", { name: /More actions/ }).click()
    await page.getByRole("menuitem", { name: "Copy name" }).click()
    await page.waitForTimeout(200)
    assert.equal(await dialog(page).count(), 0, "menu items do not open the row")

    // Deleting the focused row moves focus to the one that took its place.
    await rows.nth(3).getByRole("button", { name: /More actions/ }).click()
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click()
    await page.waitForFunction(name => document.activeElement.dataset.rowId === name, ids[4])

    // Paging.
    await page.getByText("1-25 of 59").waitFor()
    const previous = page.getByRole("button", { name: "Previous page" })
    const next = page.getByRole("button", { name: "Next page" })
    assert.equal(await previous.getAttribute("aria-disabled"), "true")
    const region = page.getByRole("region", { name: "Members" })
    await region.evaluate(el => { el.scrollTop = 300 })
    await next.click()
    await page.getByText("26-50 of 59").waitFor()
    assert.equal(await region.evaluate(el => el.scrollTop), 0)
    assert.equal(await page.locator("[data-selected=true]").count(), 0, "selection stays on the page it was made on")
    await next.click()
    await page.getByText("51-59 of 59").waitFor()
    assert.equal(await next.getAttribute("aria-disabled"), "true")
    assert.equal(await next.evaluate(el => el === document.activeElement), true, "a button that turns off keeps focus")
    await next.click({ force: true })
    assert.equal(await rows.count(), 9)
    await page.getByLabel("Rows per page").selectOption("100")
    await page.getByText("1-59 of 59").waitFor()
    await page.getByLabel("Rows per page").selectOption("25")

    // Updating keeps the rows. Loading has skeletons. An error keeps the header and offers Retry.
    const state = page.getByLabel("Demo state")
    const load = page.locator("[data-live=load]")
    await state.selectOption("updating")
    assert.equal(await rows.count(), 25)
    assert.equal(await load.textContent(), "Updating")
    assert.equal(await page.locator("table").getAttribute("aria-busy"), "true")
    await state.selectOption("loading")
    assert.equal(await page.locator("[data-skeleton]").count(), 6)
    assert.equal(await page.locator("[data-row]").count(), 0)
    assert.equal(await load.textContent(), "Loading")
    assert.equal(await page.locator("thead th").count(), 8)
    await state.selectOption("error")
    await page.getByRole("button", { name: "Retry" }).waitFor()
    assert.equal(await load.textContent(), "Could not load the rows")
    assert.equal(await page.locator("thead th").count(), 8)
    await page.getByRole("button", { name: "Retry" }).click()
    await rows.nth(24).waitFor()
    await page.getByLabel("Search members").fill("nobody")
    await page.getByText("No members match").waitFor()
    await page.close()
  }

  // Stripes and cell previews.
  {
    const page = await open(1000)
    const rows = page.locator("tbody tr")
    const card = page.locator("[data-slot=hover-card-content]")
    const none = () => page.waitForFunction(() => !document.querySelector("[data-slot=hover-card-content]"))
    const paint = (row, cell) => rows.nth(row).evaluate((el, n) => [getComputedStyle(el).backgroundColor, getComputedStyle(el.children[n]).backgroundColor], cell)
    await page.mouse.move(0, 0)
    for (const cell of [0, 1, 7]) assert.notEqual((await paint(0, cell))[1], (await paint(1, cell))[1], `pinned cell ${cell} is striped`)
    const [odd, even] = [await paint(0, 3), await paint(1, 3)]
    assert.notEqual(odd[0], even[0], "every other row is shaded")
    await rows.nth(1).hover()
    assert.notEqual((await paint(1, 3))[0], even[0], "hover shows on a shaded row")
    await page.mouse.move(0, 0)
    await rows.nth(1).getByRole("checkbox").click()
    await page.mouse.move(0, 0)
    assert.notEqual((await paint(1, 3))[0], even[0], "selected shows on a shaded row")
    await rows.nth(1).getByRole("checkbox").click()
    await page.getByRole("button", { name: "Stripes" }).click()
    assert.deepEqual(await paint(1, 3), await paint(0, 3))

    // Pointer rest opens the card. A cell that returns null has none.
    const plan = row => rows.nth(row).locator("td").nth(3)
    assert.equal(await plan(2).locator("[data-preview]").count(), 0)
    await plan(0).locator("[data-preview]").hover()
    await card.filter({ hasText: "Billed once a year" }).waitFor()
    await page.mouse.move(0, 0)
    await none()

    // Keyboard focus opens it, Escape closes it, and the click still opens the row.
    await rows.nth(1).focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press("Tab")
    assert.equal(await plan(1).locator("[data-preview]").evaluate(el => el === document.activeElement), true)
    await card.filter({ hasText: "Billed each month" }).waitFor()
    await page.keyboard.press("Escape")
    await none()
    await page.keyboard.press("ArrowDown")
    assert.equal(await focused(page), await rows.nth(2).getAttribute("data-row-id"))
    await plan(0).locator("[data-preview]").click()
    await dialog(page).waitFor()
    await page.waitForTimeout(1200)
    assert.equal(await card.count(), 0, "no card over the open record")
    // Move the pointer off first, or resting on the cell would rightly open it again.
    await page.mouse.move(0, 0)
    await page.keyboard.press("Escape")
    await gone(page)
    await page.waitForTimeout(1200)
    assert.equal(await card.count(), 0, "no card pops up as focus returns")

    // The name carries a preview and is still the row's button.
    const name = rows.nth(3).locator("[data-row-open]")
    await name.hover()
    await card.filter({ hasText: "visits" }).waitFor()
    await name.click()
    await dialog(page).waitFor()
    await page.waitForTimeout(1200)
    assert.equal(await card.count(), 0, "no card over the open record")
    // Move the pointer off first, or resting on the cell would rightly open it again.
    await page.mouse.move(0, 0)
    await page.keyboard.press("Escape")
    await gone(page)
    await page.waitForTimeout(1200)
    assert.equal(await card.count(), 0, "no card pops up as focus returns")
    await page.close()
  }

  // Stripes show in the dark theme too.
  {
    const page = await open(1000)
    await page.goto("http://localhost/data-table?theme=dark")
    const color = row => page.locator("tbody tr").nth(row).locator("td").nth(1).evaluate(el => getComputedStyle(el).backgroundColor)
    await page.locator("tbody tr").first().waitFor()
    assert.notEqual(await color(0), await color(1))
    await page.close()
  }

  // Touch never shows a card. A tap on a preview cell opens the row.
  {
    const page = await open(800, true)
    await page.locator("tbody tr").first().locator("td").nth(3).locator("[data-preview]").tap()
    await dialog(page).waitFor()
    await page.waitForTimeout(1000)
    assert.equal(await page.locator("[data-slot=hover-card-content]").count(), 0)
    await page.close()
  }

  // A real touch tap opens a row in the table layout.
  {
    const page = await open(800, true)
    await page.locator("tbody tr").nth(2).locator("td").nth(3).tap()
    await dialog(page).waitFor()
    await page.close()
  }

  // Four columns on a phone stack; six keep the scrolling table.
  {
    const page = await open(390, true)
    assert.equal(await page.locator("table").count(), 1)
    await page.getByRole("button", { name: "Four columns" }).tap()
    const list = page.getByRole("list", { name: "Members" })
    const items = list.locator("li")
    await items.first().waitFor()
    assert.equal(await page.locator("table").count(), 0)
    assert.equal(await items.count(), 25)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, "no sideways scroll")
    assert.equal(await list.getByRole("checkbox").count(), 0)
    assert.match(await items.first().innerText(), /Active/)
    assert.ok((await items.first().boundingBox()).height >= 56)
    await items.first().tap()
    await dialog(page).waitFor()
    await page.keyboard.press("Escape")
    await gone(page)

    await page.getByRole("button", { name: "Select", exact: true }).tap()
    await items.nth(0).tap()
    await items.nth(1).tap()
    await page.getByRole("group", { name: "Selection actions" }).getByText("2 selected").waitFor()
    assert.equal(await dialog(page).count(), 0, "a tap selects while selecting")
    assert.equal(await page.getByText("Clear selection").count(), 0, "Cancel is the one way out on a phone")
    await page.getByRole("button", { name: "Select all" }).tap()
    await page.getByRole("group", { name: "Selection actions" }).getByText("25 selected").waitFor()
    await page.getByRole("button", { name: "Cancel" }).tap()
    assert.equal(await list.getByRole("checkbox").count(), 0)

    await page.getByLabel("Sort").selectOption("member:descending")
    assert.match(await items.first().innerText(), /Noah/)
    const state = page.getByLabel("Demo state")
    await state.selectOption("loading")
    assert.equal(await page.locator("[data-skeleton]").count(), 6)
    await state.selectOption("error")
    await page.getByRole("button", { name: "Retry" }).tap()
    await items.first().waitFor()
    await page.close()
  }
} finally {
  await browser.close()
}
