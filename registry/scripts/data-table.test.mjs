// Run: npm run data-table:test. Needs Playwright installed at the repository root. Skipped without it, except in CI.
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"

const { chromium } = await import("playwright").catch(error => {
  if (process.env.CI) throw error
  console.log("data-table: SKIPPED, playwright is not installed")
  process.exit(0)
})

const browser = await chromium.launch()
const dialog = page => page.getByRole("dialog")
const gone = page => page.waitForFunction(() => !document.querySelector("[role=dialog]"))
try {
  // A mouse screen and a touch screen that both scroll sideways, and a phone.
  for (const [width, touch] of [[800, false], [800, true], [390, true]]) {
    const narrow = width < 600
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
    await first.waitFor()
    if (!narrow) await more.waitFor()

    // A wide table shows the actions on every row, at its right edge. A narrow one shows none until a row is picked.
    assert.equal(await quick.isVisible(), !narrow)
    assert.equal(await more.count(), narrow ? 0 : 1)
    const edge = async () => (await region.boundingBox()).x + await region.evaluate(el => el.clientWidth)
    const gap = async () => { const box = await more.boundingBox(); return await edge() - (box.x + box.width) }
    if (!narrow) assert.ok(await gap() >= 0 && await gap() <= 14, "More sits at the right edge")

    // The header and the first column stay put; More stays at the right edge.
    // A narrow table has no checkbox column yet, so the name comes first.
    const header = page.locator("thead th").nth(narrow ? 0 : 1)
    const name = first.locator("td").nth(narrow ? 0 : 1)
    const [headBefore, nameBefore] = [await header.boundingBox(), await name.boundingBox()]
    await region.evaluate(el => { el.scrollLeft = 200 })
    assert.equal((await name.boundingBox()).x, nameBefore.x)
    if (!narrow) assert.ok(await gap() <= 14)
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
    const cell = narrow ? first.locator("td").first() : first.locator("td").last()
    const tint = () => cell.evaluate(el => getComputedStyle(el).backgroundImage)
    const status = page.getByRole("status").filter({ hasText: /selected/ })
    const live = page.locator("[data-live=selection]")
    assert.equal(await live.textContent(), "")
    const bar = page.getByRole("group", { name: "Selection actions" })
    const all = page.locator("thead [role=checkbox]")
    if (narrow) {
      // A tap selects the row: no checkbox column, and the row's buttons float at its right edge, centered on it
      // [PATH-TABLE-NARROW-SELECT].
      const plain = row => rows.nth(row).locator("td").nth(1)
      const before = await first.boundingBox()
      await plain(0).tap()
      assert.equal(await status.textContent(), "1 selected")
      assert.equal(await bar.count(), 0, "one selected row has no second bar")
      assert.match(await tint(), /linear-gradient/)
      assert.equal((await first.boundingBox()).y, before.y, "selecting does not move the row")
      assert.equal(await dialog(page).count(), 0, "a tap selects, it does not open")
      const buttons = first.locator("[data-floating-actions]")
      await buttons.waitFor()
      assert.equal(await buttons.locator("button").count(), 3, "Open, one quick action and the menu")
      const [box, row] = [await buttons.boundingBox(), await first.boundingBox()]
      assert.ok(Math.abs(box.y + box.height / 2 - (row.y + row.height / 2)) <= 2, "centered on the row")
      assert.ok(await edge() - (box.x + box.width) >= 0 && await edge() - (box.x + box.width) <= 8, "at the right edge")
      assert.equal(await quick.isVisible(), true)
      await region.evaluate(el => { el.scrollLeft = el.scrollWidth })
      const last = await first.locator("td").nth(-2).boundingBox()
      assert.ok(last.x + last.width <= (await buttons.boundingBox()).x + 1, "the last column scrolls clear of the buttons")
      await region.evaluate(el => { el.scrollLeft = 0 })
      // Open comes first, so the way into the record is a button as well as the name.
      const view = buttons.locator("button").first()
      assert.match(await view.getAttribute("aria-label"), /^Open /)
      await view.tap()
      await dialog(page).waitFor()
      await page.keyboard.press("Escape")
      await gone(page)
      assert.equal(await status.textContent(), "1 selected", "opening keeps the row selected")
      await more.click()
      // The menu is a tray along the bottom of a phone.
      await page.locator("[data-slot=dropdown-menu-content]").waitFor()
      await page.waitForFunction(() => { const r = document.querySelector("[data-slot=dropdown-menu-content]").getBoundingClientRect(); return r.left === 0 && r.width === innerWidth && Math.abs(r.bottom - innerHeight) < 1 })
      await page.getByRole("menuitem", { name: "Copy name" }).click()
      assert.equal(await status.textContent(), "1 selected", "a row action keeps the row selected")
      // A second tap elsewhere adds that row, and the row buttons make way for the bar.
      await plain(2).tap()
      await bar.getByText("2 selected").waitFor()
      assert.equal(await page.locator("[data-floating-actions]").count(), 0)
      await page.getByRole("button", { name: "Select all" }).tap()
      await bar.getByText("25 selected").waitFor()
      await page.getByRole("button", { name: "Cancel" }).tap()
      assert.equal(await page.locator("[data-selected=true]").count(), 0)
      assert.equal(await page.locator("thead [role=checkbox]").count(), 0)
      // The name is still the way into the record, with a target taller than its text.
      const open = first.locator("[data-row-open]")
      const word = await open.boundingBox()
      assert.ok(word.width < (await first.locator("td").first().boundingBox()).width, "only the words open it")
      await page.touchscreen.tap(word.x + word.width / 2, word.y - 8)
      await dialog(page).waitFor()
      await page.keyboard.press("Escape")
      await gone(page)
    } else {
      await more.click()
      await page.getByRole("menuitem", { name: "Copy name" }).click()
      await first.getByRole("checkbox").click()
      assert.equal(await status.textContent(), "1 selected")
      assert.match(await tint(), /linear-gradient/)
      await rows.nth(2).getByRole("checkbox").click({ modifiers: ["Shift"] })
      await bar.getByText("3 selected").waitFor()
      assert.equal(await all.getAttribute("aria-checked"), "mixed")
      await page.getByText("Clear selection").click()
      assert.equal(await page.locator("[data-selected=true]").count(), 0)
      assert.equal(await all.evaluate(el => el === document.activeElement), true)
      await all.click()
      await bar.getByText("25 selected").waitFor()
      await all.click()
    }
    assert.equal(await rows.first().evaluate(el => el.offsetHeight), touch ? 48 : 44)
    if (!narrow) {
      // The header is 40 with no line on the frame, and 48 on touch so the checkbox in it has room. The number cells are mono, and nothing scrolls sideways when it all fits.
      const head = page.locator("thead th").nth(1)
      assert.deepEqual(await head.evaluate(el => [el.offsetHeight, getComputedStyle(el).fontWeight, getComputedStyle(el).borderBottomWidth]), [touch ? 48 : 40, "600", "0px"])
      assert.equal(await page.locator("thead [data-sort-icon=none]").count(), 3)
      const mono = index => rows.nth(1).locator("td").nth(index).evaluate(el => [/mono/.test(getComputedStyle(el).fontFamily), getComputedStyle(el).fontWeight])
      assert.deepEqual(await mono(5), [true, "500"], "Visits")
      assert.equal((await mono(4))[0], false, "Email")
      // On touch the buttons are bigger and the six columns do not all fit.
      if (!touch) {
        await page.setViewportSize({ width: 1300, height: 844 })
        await page.waitForFunction(() => { const el = document.querySelector("[role=region][aria-label=Members]"); return el.clientWidth > 900 && el.scrollWidth === el.clientWidth })
        await page.setViewportSize({ width, height: 844 })
      }
    }
    await page.getByText("Relaxed rows").click()
    assert.equal(await rows.first().evaluate(el => el.offsetHeight), 56)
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
    await page.getByRole("group", { name: "Selection actions" }).getByText("2 selected, 2 not shown").waitFor()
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

  // A search hides selected rows but keeps them selected. A removed row is dropped.
  {
    const page = await open(900)
    const rows = page.locator("tbody tr")
    const bar = page.getByRole("group", { name: "Selection actions" })
    const all = page.locator("thead [role=checkbox]")
    await rows.nth(0).getByRole("checkbox").click()
    await rows.nth(1).getByRole("checkbox").click()
    await page.getByLabel("Search members").fill("maya")
    await bar.getByText("2 selected, 1 not shown").waitFor()
    await bar.getByText("Not shown: Julian Brooks").waitFor()
    assert.equal(await page.locator("[data-live=selection]").textContent(), "2 selected, 1 not shown")
    await all.click()
    await bar.getByText("11 selected, 1 not shown").waitFor()
    await all.click()
    await bar.getByText("1 selected, 1 not shown").waitFor()
    assert.equal(await all.getAttribute("aria-checked"), "false")
    await page.getByLabel("Search members").fill("nobody")
    await bar.getByText("1 selected, 1 not shown").waitFor()
    await page.getByLabel("Search members").fill("")
    await rows.nth(1).waitFor()
    assert.equal(await page.locator("[data-selected=true]").count(), 1)
    await rows.nth(1).getByRole("button", { name: /More actions/ }).click()
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click()
    await bar.waitFor({ state: "detached" })
    await page.close()
  }

  // Stripes and cell previews.
  {
    const page = await open(1000)
    const rows = page.locator("tbody tr")
    const card = page.locator("[data-slot=hover-card-content]")
    const none = () => page.waitForFunction(() => !document.querySelector("[data-slot=hover-card-content]"))
    // A cell's base color and the see-through state laid over it. The row sets both once, so all its cells match.
    const paint = (row, cell) => rows.nth(row).evaluate((el, n) => { const s = getComputedStyle(el.children[n]); return [s.backgroundColor, s.backgroundImage] }, cell)
    const matches = async (row, why) => { const all = await rows.nth(row).evaluate(el => [...el.children].map(td => { const s = getComputedStyle(td); return s.backgroundColor + s.backgroundImage })); assert.equal(new Set(all).size, 1, why) }
    await page.mouse.move(0, 0)
    await matches(0, "a plain row is one color, pinned cells too")
    await matches(1, "so is a shaded one")
    const [odd, even] = [await paint(0, 3), await paint(1, 3)]
    assert.notEqual(odd[0], even[0], "every other row is shaded")
    await rows.nth(1).hover()
    assert.notEqual((await paint(1, 3))[1], even[1], "hover shows on a shaded row")
    await matches(1, "and so is a hovered one")
    await page.mouse.move(0, 0)
    await rows.nth(1).getByRole("checkbox").click()
    await page.mouse.move(0, 0)
    assert.notEqual((await paint(1, 3))[1], even[1], "selected shows on a shaded row")
    await matches(1, "and a selected one")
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

  // The frame: the header sits on it, the rows are a card inside it, and the header stays as the rows scroll.
  {
    const page = await open(1000)
    const box = page.locator("[data-slot=data-table-frame]")
    const look = () => box.evaluate(el => { const s = getComputedStyle(el); return [s.paddingTop, s.borderTopLeftRadius, s.backgroundImage !== "none"] })
    assert.deepEqual(await look(), ["4px", "12px", true])
    const top = () => page.locator("thead th").nth(1).evaluate(el => el.getBoundingClientRect().top - el.closest("[role=region]").getBoundingClientRect().top)
    await page.locator("[role=region][aria-label=Members]").evaluate(el => { el.scrollTop = 200 })
    assert.equal(await top(), 0, "the header stays")
    assert.doesNotMatch(await page.locator("thead th").nth(1).evaluate(el => getComputedStyle(el).backgroundColor), /\/ 0?\.|, 0?\.\d+\)|transparent/, "and rows do not show through it")
    // In a Card the Card is the frame: the table runs to its edges.
    await page.getByRole("button", { name: "In a card" }).click()
    const card = await page.locator("[data-slot=card]").boundingBox()
    const inside = await box.boundingBox()
    assert.deepEqual([(await look())[0], (await look())[2], inside.x, inside.width], ["0px", false, card.x, card.width])
    await page.close()
  }

  // More about a row, under it [PATH-TABLE-EXPAND-ROWS].
  {
    const page = await open(1000)
    await page.getByRole("button", { name: "Row details" }).click()
    const rows = page.locator("[data-row]")
    const chevron = row => rows.nth(row).getByRole("button", { name: /^Details for/ })
    const panel = page.locator("tr[data-row-detail]")
    assert.equal(await chevron(0).getAttribute("aria-expanded"), "false")
    assert.equal(await chevron(2).count(), 0, "a row with nothing more has no chevron")
    const left = locator => locator.evaluate(el => el.getBoundingClientRect().left)
    assert.equal(await left(rows.nth(0).locator("[data-row-open]")), await left(rows.nth(2).locator("[data-row-open]")), "and its name stays in line")
    await chevron(0).click()
    assert.equal(await dialog(page).count(), 0, "the chevron does not open the record")
    assert.equal(await chevron(0).getAttribute("aria-expanded"), "true")
    assert.equal(await panel.count(), 1)
    assert.equal(await panel.getAttribute("id"), await chevron(0).getAttribute("aria-controls"))
    assert.equal(await left(panel.locator("p")), await left(rows.nth(0).locator("[data-row-open]")), "the panel starts under the first column's value")
    assert.equal(await panel.evaluate(el => getComputedStyle(el.firstElementChild).backgroundColor), await rows.nth(0).locator("td").nth(3).evaluate(el => getComputedStyle(el).backgroundColor))
    // The arrow keys go from row to row, past the panel, and the stripes do not shift.
    await rows.nth(0).focus()
    await page.keyboard.press("ArrowDown")
    assert.equal(await focused(page), await rows.nth(1).getAttribute("data-row-id"))
    const color = row => rows.nth(row).locator("td").nth(3).evaluate(el => getComputedStyle(el).backgroundColor)
    assert.equal(await color(0), await color(2))
    assert.notEqual(await color(0), await color(1))
    // Two rows can be open at once, and the keyboard closes one.
    await chevron(1).click()
    assert.equal(await panel.count(), 2)
    await chevron(0).focus()
    await page.keyboard.press("Enter")
    assert.equal(await panel.count(), 1)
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

  // One swipe, one axis (DS-TABLE-014), with real touch gestures.
  {
    const page = await open(390, true)
    const region = page.getByRole("region", { name: "Members" })
    await region.scrollIntoViewIfNeeded()
    const cdp = await page.context().newCDPSession(page)
    const position = () => region.evaluate(el => [Math.round(el.scrollLeft), Math.round(el.scrollTop)])
    const reset = () => region.evaluate(el => { el.scrollLeft = 0; el.scrollTop = 0 })
    async function swipe(dx, dy) {
      const box = await region.boundingBox()
      const x = box.x + box.width * 0.8
      const y = box.y + Math.min(box.height, 400) * 0.8
      const point = step => [{ x: x - dx * step / 12, y: y - dy * step / 12 }]
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(0) })
      for (let step = 1; step <= 12; step++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(step) })
        await page.waitForTimeout(16)
      }
      // Rest before lifting, so there is no glide to wait for.
      await page.waitForTimeout(150)
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
      await page.waitForTimeout(600)
    }
    assert.equal(await region.evaluate(el => el.style.touchAction), "pan-y pinch-zoom")
    await swipe(200, 120)
    let [x, y] = await position()
    assert.ok(x > 100 && y === 0, `a slanted sideways swipe moves only sideways, got ${x},${y}`)
    await reset()
    await swipe(120, 200)
    ;[x, y] = await position()
    assert.ok(y > 100 && x === 0, `a slanted downward swipe moves only down, got ${x},${y}`)
    assert.equal(await page.locator("[data-selected=true]").count(), 0, "a swipe selects nothing")
    await page.close()
  }

  // On a phone the filters are one icon button, on the search row, with a count.
  {
    const page = await open(390, true)
    const filters = page.getByRole("button", { name: "Filters" })
    assert.equal(await page.getByLabel("Status").count() ? await page.getByLabel("Status").first().isVisible() : false, false)
    const [button, search] = [await filters.boundingBox(), await page.getByLabel("Search members").boundingBox()]
    assert.ok(button.width <= 48 && Math.abs(button.y + button.height / 2 - (search.y + search.height / 2)) <= 4, "an icon button beside search")
    await filters.tap()
    // The button opens the whole screen, a choice applies at once, and the footer says how many rows are behind it.
    const sheet = await (async () => { await dialog(page).waitFor(); return dialog(page) })()
    assert.ok((await sheet.boundingBox()).width >= 389, "full screen on a phone")
    await sheet.getByText("Trial", { exact: true }).tap()
    await sheet.getByRole("button", { name: /^Show \d+ results$/ }).tap()
    await gone(page)
    await page.getByRole("button", { name: "Filters, 1 applied" }).waitFor()
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Filters, 1 applied", "focus returns")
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
    // One checkbox per row for screen readers, none on screen.
    assert.equal(await list.getByRole("checkbox").count(), 25)
    assert.equal(await list.locator("[role=checkbox]").first().evaluate(el => el.parentElement.getBoundingClientRect().width), 1)
    assert.match(await items.first().innerText(), /Active/)
    assert.ok((await items.first().boundingBox()).height >= 56)
    // The name opens the record. A tap anywhere else on the row selects it.
    await items.first().locator("[data-row-open]").tap()
    await dialog(page).waitFor()
    await page.keyboard.press("Escape")
    await gone(page)

    const beside = async n => { await items.nth(n).scrollIntoViewIfNeeded(); const box = await items.nth(n).boundingBox(); await page.touchscreen.tap(box.x + box.width * 0.95, box.y + box.height / 2) }
    await beside(0)
    await items.first().locator("[data-floating-actions]").waitFor()
    await items.first().getByRole("button", { name: /^Open / }).tap()
    await dialog(page).waitFor()
    await page.keyboard.press("Escape")
    await gone(page)
    await beside(1)
    await page.getByRole("group", { name: "Selection actions" }).getByText("2 selected").waitFor()
    assert.equal(await dialog(page).count(), 0, "a tap selects")
    await page.getByRole("button", { name: "Select all" }).tap()
    await page.getByRole("group", { name: "Selection actions" }).getByText("25 selected").waitFor()
    await page.getByRole("button", { name: "Cancel" }).tap()
    assert.equal(await page.locator("[data-selected=true]").count(), 0)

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
