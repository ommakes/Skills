// Real-browser tests of the Table and the Chart on their harness pages: the row sizes, the frame, a table in a Card,
// sorting, the stacked rows, the sticky header, the statuses beside them in dark, and what a chart gives to someone who can't see it or uses a keyboard.
// Run: node registry/scripts/table-chart.test.mjs
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { skip, start } from "./harness-browser.mjs";

let run;
const open = async (path, width = 900) => {
  const page = await run.browser.newPage({ viewport: { width, height: 800 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`${run.base}/${path}`);
  await page.locator("table, figure, [data-slot=badge]").first().waitFor();
  return { page, errors };
};

describe("Table and Chart in a browser", { skip }, () => {
  before(async () => { run = await start(); });
  after(async () => { await run?.stop(); });

  test("Table: the header is 40 and rows are 32, 44 and 56 (DS-TABLE-019), and with a touch screen none is under 48", async () => {
    for (const hasTouch of [false, true]) {
      const context = await run.browser.newContext({ viewport: { width: 900, height: 800 }, hasTouch });
      const page = await context.newPage();
      await page.goto(`${run.base}/table?theme=light`);
      for (const [density, mouse, touch] of [["compact", 32, 48], ["balanced", 44, 48], ["spacious", 56, 56]]) {
        const t = page.locator(`table[aria-label="Plans, ${density}"]`);
        await t.waitFor();
        assert.equal((await t.locator("thead th").first().boundingBox()).height, 40, `${density} header`);
        for (const row of [0, 1]) assert.equal((await t.locator("tbody th").nth(row).boundingBox()).height, hasTouch ? touch : mouse, `${density} row ${row}`);
      }
      await context.close();
    }
  });

  // The box around a table, and what one of its parts looks like.
  const boxOf = (t) => t.locator("xpath=..").evaluate((el) => { const s = getComputedStyle(el); return { pad: s.paddingTop, round: s.borderTopLeftRadius, tint: s.backgroundImage !== "none", left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right }; });

  test("Table: the frame is solid, holds the rows as a rounded card, and takes the header's line away", async () => {
    for (const theme of ["light", "dark"]) {
      const { page, errors } = await open(`table?theme=${theme}`);
      const t = page.getByRole("table", { name: "Open invoices" });
      const box = await boxOf(t);
      assert.deepEqual([box.pad, box.round, box.tint], ["4px", "12px", true], theme);
      const head = await t.locator("thead th").first().evaluate((el) => { const s = getComputedStyle(el), f = getComputedStyle(el.closest("[data-slot=table-container]")); return [s.borderBottomWidth, s.backgroundColor === f.backgroundColor, s.backgroundImage === f.backgroundImage]; });
      assert.deepEqual(head, ["0px", true, true], "the header paints what the frame paints");
      const rows = t.locator("tbody tr");
      assert.match(await rows.first().evaluate((el) => getComputedStyle(el).clipPath), /8px 8px 0/);
      assert.match(await rows.last().evaluate((el) => getComputedStyle(el).clipPath), /0(px)? 0(px)? 8px/);
      assert.equal(await rows.last().locator("td").first().evaluate((el) => getComputedStyle(el).borderBottomWidth), "0px");
      const plain = page.getByRole("table", { name: "Plans, no frame" });
      assert.deepEqual([(await boxOf(plain)).pad, (await boxOf(plain)).tint], ["0px", false]);
      assert.equal(await plain.locator("thead th").first().evaluate((el) => getComputedStyle(el).borderBottomWidth), "2px");
      assert.deepEqual(errors, []);
      await page.close();
    }
  });

  test("Table: in a Card there is no frame, lines run to the Card's edges, and the text lines up with the Card's title", async () => {
    const { page } = await open("table?theme=light");
    const t = page.getByRole("table", { name: "Plans", exact: true });
    const card = page.locator("[data-slot=card]").filter({ has: t });
    const [box, edge] = [await boxOf(t), await card.boundingBox()];
    assert.deepEqual([box.pad, box.tint, box.left, box.right], ["0px", false, edge.x, edge.x + edge.width]);
    const textLeft = (l) => l.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().left; });
    const title = await textLeft(card.locator("[data-slot=card-title]"));
    assert.equal(title, edge.x + 16);
    for (const cell of ["thead th", "tbody th"]) assert.equal(await textLeft(t.locator(cell).first()), title, cell);
    // A Card with its padding taken off has none to give.
    await card.evaluate((el) => el.classList.add("p-0"));
    assert.equal((await boxOf(t)).left, edge.x);
    await page.close();
  });

  test("Table: the line between rows is a step stronger than --border-pretty in dark, and the same in light", async () => {
    for (const [theme, same] of [["light", true], ["dark", false]]) {
      const { page } = await open(`table?theme=${theme}`);
      const [line, pretty] = await page.getByRole("table", { name: "Open invoices" }).locator("tbody td").first().evaluate((el) => {
        const i = document.body.appendChild(document.createElement("i")); i.style.color = "var(--border-pretty)"; const c = getComputedStyle(i).color; i.remove();
        return [getComputedStyle(el).borderBottomColor, c];
      });
      assert.equal(line === pretty, same, theme);
      await page.close();
    }
  });

  test("Table: numbers are in the mono font, and totals are semibold", async () => {
    const { page } = await open("table?theme=light");
    const t = page.getByRole("table", { name: "Open invoices" });
    const look = (l) => l.evaluate((el) => { const s = getComputedStyle(el); return [/mono/.test(s.fontFamily), s.fontWeight, s.fontSize, s.fontVariantNumeric]; });
    assert.deepEqual(await look(t.locator("tbody tr").first().locator("td").last()), [true, "500", "16px", "tabular-nums"]);
    assert.deepEqual(await look(t.locator("tfoot td").last()), [true, "600", "16px", "tabular-nums"]);
    assert.equal((await look(t.locator("tbody th").first()))[0], false, "words keep the text font");
    assert.equal((await look(t.locator("thead th").last()))[0], false, "so does a number column's header");
    await page.close();
  });

  test("Table: a sortable header is a button that fills its cell, and only the sorted column has aria-sort", async () => {
    const { page } = await open("table?theme=light");
    const t = page.getByRole("table", { name: "Open invoices" });
    const heads = t.locator("thead th");
    assert.deepEqual(await heads.evaluateAll((els) => els.map((el) => el.getAttribute("aria-sort"))), [null, null, null, "descending"]);
    const box = await heads.first().boundingBox();
    await page.mouse.click(box.x + box.width - 3, box.y + 3); // the corner of the cell, far from the words
    assert.deepEqual(await heads.evaluateAll((els) => els.map((el) => el.getAttribute("aria-sort"))), ["ascending", null, null, null]);
    assert.equal(await t.getByRole("rowheader").first().textContent(), "Harbor Pilates");
    await page.keyboard.press("Enter");
    assert.equal(await heads.first().getAttribute("aria-sort"), "descending");
    assert.notEqual(await t.getByRole("button", { name: "Studio" }).evaluate((el) => getComputedStyle(el).outlineStyle), "none");
    await page.close();
  });

  test("Table: in a narrow container the rows stack, nothing scrolls sideways, and it is still a table", async () => {
    const { page } = await open("table?theme=light", 360);
    const t = page.getByRole("table", { name: "Open invoices" });
    const cells = t.locator("tbody tr").first().locator("[data-slot=table-cell]");
    const [title, due] = [await cells.nth(0).boundingBox(), await cells.nth(1).boundingBox()];
    assert.ok(due.y >= title.y + title.height && due.x === title.x, "the second value sits under the first");
    assert.match(await cells.nth(1).evaluate((el) => getComputedStyle(el, "::before").content), /^"Due"/);
    assert.doesNotMatch(await cells.nth(3).evaluate((el) => getComputedStyle(el, "::before").fontFamily), /mono/, "the name beside a number keeps the text font");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await t.getByRole("columnheader").count(), 4);
    assert.equal(await t.getByRole("row").count(), 6);
    assert.ok((await t.getByRole("button", { name: "Amount" }).boundingBox()).height > 0, "a sortable header can still be pressed");
    // The density's row height does not apply there, and an empty cell takes no room.
    await t.evaluate((el) => el.style.setProperty("--row-h", "72px"));
    assert.equal((await cells.nth(1).boundingBox()).height, 32, "stacked");
    assert.equal(await cells.nth(1).evaluate((el) => { const was = el.innerHTML; el.replaceChildren(); const { height } = el.getBoundingClientRect(); el.innerHTML = was; return height; }), 0);
    // narrow="keep"
    const keep = page.locator('table[aria-label="Plans, compact"] tbody tr').first().locator("[data-slot=table-cell]");
    assert.equal((await keep.nth(0).boundingBox()).y, (await keep.nth(1).boundingBox()).y);
    await page.close();
  });

  test("Table: a sticky header stays at the top of the page and covers the rows under it", async () => {
    const { page } = await open("table?theme=light&state=sticky");
    const head = page.locator("[data-slot=table-header][data-sticky] th").first();
    await page.evaluate(() => scrollTo(0, 400));
    assert.equal((await head.boundingBox()).y, 0);
    assert.equal(await page.evaluate(() => document.elementFromPoint(innerWidth / 4, 20).closest("th") !== null), true, "the header is on top of the rows");
    assert.doesNotMatch(await head.evaluate((el) => getComputedStyle(el).backgroundColor), /\/ 0?\.|, 0?\.\d+\)|transparent/);
    await page.close();
  });

  // Fill against text, as [name, ratio]. Both are read off the page, whatever color format the browser gives.
  const ratios = (locator) => locator.evaluateAll((els) => {
    const x = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    const light = (color) => { x.fillStyle = color; x.fillRect(0, 0, 1, 1); const [r, g, b] = [...x.getImageData(0, 0, 1, 1).data].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    return els.map((el) => { const s = getComputedStyle(el); return [el.dataset.color ?? el.textContent, (light(s.backgroundColor) + 0.05) / (light(s.color) + 0.05)]; });
  });

  test("Badge, Pagination and Calendar: a solid fill in dark is light, under dark text", async () => {
    const { page } = await open("badge?theme=dark");
    const badges = await ratios(page.locator("[data-slot=badge][data-variant=solid]"));
    assert.ok(badges.some(([color]) => color === "accent"));
    await page.goto(`${run.base}/pagination?theme=dark`);
    const current = page.locator("[data-slot=pagination-link][data-active]");
    await current.first().hover();
    const pages = await ratios(current);
    assert.equal(pages.length, 2);
    await page.goto(`${run.base}/calendar?theme=dark`);
    const days = await ratios(page.locator("[data-selected-single] > span, [data-range-edge] > span"));
    assert.deepEqual(days.map(([day]) => day), ["7", "4", "14"]);
    for (const [name, ratio] of [...badges, ...pages, ...days]) assert.ok(ratio >= 7, `${name}: ${ratio.toFixed(2)}`);
    await page.close();
  });

  test("Checkbox: 24 on its own and 18 inside another component, with the radio beside it, and no hit area covers another (DS-COMPONENT-010)", async () => {
    for (const hasTouch of [false, true]) {
      const context = await run.browser.newContext({ viewport: { width: 900, height: 800 }, hasTouch });
      const page = await context.newPage();
      const boxes = async (path, slot) => {
        await page.goto(`${run.base}/${path}?theme=light`);
        const found = page.locator(`[data-slot=${slot}]:visible`);
        await found.first().waitFor();
        return found.evaluateAll((els) => els.filter((el) => !el.closest(".sr-only")).map((el) => {
          const box = el.getBoundingClientRect(), hit = getComputedStyle(el, "::after"), row = el.closest("tr, label")?.getBoundingClientRect();
          // In a table a cell clips the hit area to its row, so a press just inside the row's edge is never another row's.
          const inTable = el.closest("tr"), x = box.left + box.width / 2;
          const strays = inTable ? [row.top + 1, row.bottom - 2].filter((y) => { const at = y > 0 && y < innerHeight && document.elementFromPoint(x, y)?.closest("[data-slot=checkbox]"); return at && at !== el; }).length : 0;
          return { size: box.width, asked: el.dataset.size, hit: parseFloat(hit.height), middle: box.top + box.height / 2, row: row && row.top + row.height / 2, inTable: !!inTable, strays };
        }));
      };
      for (const [path, slot] of [["data-table", "checkbox"], ["table", "checkbox"], ["choice-list", "checkbox"], ["choice-list", "radio-group-item"], ["choice-card", "checkbox"]]) {
        const found = await boxes(path, slot);
        assert.ok(found.length > 1, path);
        found.forEach((one, i) => {
          assert.equal(one.size, 18, `${path} ${slot}`);
          assert.equal(one.hit, hasTouch ? 48 : 44);
          if (path !== "choice-card") assert.ok(Math.abs(one.middle - one.row) <= 1, `${path}: ${one.middle - one.row} off the middle of its row`);
          assert.equal(one.strays, 0, `${path}: a press in row ${i} reaches another row's box`);
          if (i && !one.inTable) assert.ok(one.middle - found[i - 1].middle >= one.hit - 0.01, `${path}: ${one.middle - found[i - 1].middle} between two boxes`);
        });
      }
      const alone = await boxes("checkbox", "checkbox");
      assert.deepEqual([...new Set(alone.map((one) => `${one.asked} ${one.size}`))].sort(), ["auto 24", "compact 18"]);
      await context.close();
    }
  });


  test("Chart: it has a text alternative, and the arrow keys read each point out", async () => {
    const { page, errors } = await open("chart?theme=light");
    const figure = page.locator("figure").first();
    assert.match(await figure.locator("figcaption").textContent(), /Saturday is highest at 2,140/);
    await figure.locator("svg.recharts-surface").first().focus();
    await page.keyboard.press("ArrowRight");
    const tip = figure.getByRole("status");
    await tip.waitFor();
    const first = await tip.textContent();
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(([el, was]) => el.textContent !== was, [await tip.elementHandle(), first]);
    assert.match(await tip.textContent(), /This week1,\d{3}Last week/);
    assert.notEqual(await figure.locator("svg.recharts-surface").first().evaluate((el) => getComputedStyle(el).outlineStyle), "none");
    assert.deepEqual(errors, []);
    await page.close();
  });

  test("Chart: lines, legend and tooltip take their colors from the config, and a dashed series has a dashed key", async () => {
    const { page } = await open("chart?theme=light");
    const figure = page.locator("figure").first();
    await figure.locator("[data-slot=chart-legend] li").first().waitFor();
    assert.deepEqual(await figure.locator("[data-slot=chart-legend] li").allTextContents(), ["This week", "Last week"]);
    assert.equal(await figure.locator("[data-slot=chart-legend] li").nth(1).locator("path[stroke-dasharray]").count(), 1);
    const line = await figure.locator(".recharts-line-curve").first().evaluate((el) => getComputedStyle(el).stroke);
    const key = await figure.locator("[data-slot=chart-legend] li").first().locator("span").first().evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.equal(line, key);
    await page.close();
  });

  test("Chart: the series colors are Vois's, in light and dark, even where shadcn init has written its own", async () => {
    for (const theme of ["light", "dark"]) {
      const { page } = await open(`chart?theme=${theme}`);
      // What shadcn init leaves at the end of an app's stylesheet.
      await page.addStyleTag({ content: ":root { --chart-1: rgb(1, 2, 3); --chart-5: rgb(1, 2, 3); } .dark { --chart-1: rgb(4, 5, 6); --chart-5: rgb(4, 5, 6); }" });
      const figure = page.locator("figure").filter({ hasText: "Visits by class type" });
      await figure.locator("[data-slot=chart-legend] li").nth(4).waitFor();
      assert.deepEqual(await figure.locator("[data-slot=chart-legend] li").allTextContents(), ["Yoga", "Strength", "Cycling", "Boxing", "Dance"], "in the order they are drawn, not by letter");
      const keys = await figure.locator("[data-slot=chart-legend] li").evaluateAll((items) => items.map((li) => getComputedStyle(li.querySelector("span")).backgroundColor));
      const want = await figure.evaluate((el, steps) => steps.map((step) => { const i = el.appendChild(document.createElement("i")); i.style.color = `var(--${step})`; const c = getComputedStyle(i).color; i.remove(); return c; }),
        theme === "light" ? ["blue-10", "orange-9", "cyan-10", "violet-12", "rose-8"] : ["blue-8", "orange-8", "cyan-8", "violet-9", "rose-7"]);
      assert.deepEqual(keys, want, theme);
      await page.close();
    }
  });

  test("Chart: in dark, no part keeps one of Recharts' own grays", async () => {
    const { page } = await open("chart?theme=dark");
    const figure = page.locator("figure").first();
    await figure.locator(".recharts-text").first().waitFor();
    await figure.locator("svg.recharts-surface").first().focus();
    await page.keyboard.press("ArrowRight");
    await figure.locator(".recharts-tooltip-cursor").waitFor({ state: "attached" }); // a line has no width, so it never counts as visible
    // What the browser computes for the token is the same string for the same color, so the two can be compared.
    const { tick, texts, grays } = await figure.evaluate((el) => {
      const probe = el.appendChild(document.createElement("i"));
      probe.style.color = "var(--text-secondary)";
      const tick = getComputedStyle(probe).color;
      probe.remove();
      const parts = [...el.querySelectorAll("svg.recharts-surface *")].map((node) => getComputedStyle(node));
      const gray = (color) => ["rgb(102, 102, 102)", "rgb(128, 128, 128)", "rgb(204, 204, 204)", "rgb(255, 255, 255)"].includes(color);
      return {
        tick,
        texts: [...el.querySelectorAll(".recharts-text")].map((node) => getComputedStyle(node).fill),
        grays: parts.filter((style) => gray(style.stroke) || gray(style.fill)).length,
      };
    });
    assert.ok(texts.length > 6);
    assert.deepEqual([...new Set(texts)], [tick]);
    assert.equal(grays, 0);
    await page.close();
  });

  test("Chart: the table view holds the same numbers", async () => {
    const { page } = await open("chart?theme=light");
    await page.getByRole("radio", { name: "Table" }).first().click();
    const t = page.getByRole("table", { name: "Class visits" });
    assert.deepEqual(await t.getByRole("columnheader").allTextContents(), ["Day", "This week", "Last week"]);
    assert.deepEqual(await t.locator("tbody tr").nth(5).locator("[data-slot=table-cell]").allTextContents(), ["Sat", "2,140", "1,720"]);
    await page.close();
  });

  test("Chart: loading and failed fill the same height as the chart", async () => {
    const { page } = await open("chart?theme=light");
    const height = async (sel) => (await page.locator(sel).first().boundingBox()).height;
    assert.equal(await height("[data-slot=chart-skeleton]"), await height("figure"));
    assert.equal(await height("[data-slot=chart-message]"), await height("figure"));
    assert.equal(await page.locator("figure[aria-busy=true]").count(), 1);
    await page.close();
  });
});
