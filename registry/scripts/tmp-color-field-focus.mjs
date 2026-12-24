// TEMPORARY, removed before review: how often is focus back at the instant the ColorField panel leaves the page, and does it always come back?
import { start, skip } from "./harness-browser.mjs";
if (skip) { console.error(skip); process.exit(1); }
const { base, browser, stop } = await start();
const runs = 300;
let early = 0, never = 0, slowest = 0;
const page = await browser.newPage();
for (let i = 0; i < runs; i++) {
  await page.goto(`${base}/color-picker?theme=light`);
  const field = page.locator('[data-slot="color-field"]').first();
  await field.click();
  const popup = page.getByRole("dialog", { name: "Accent color" });
  await popup.waitFor();
  const hex = popup.getByRole("textbox", { name: "Hex color" });
  await hex.fill("#00ff00");
  await hex.press("Enter");
  await page.keyboard.press("Escape");
  await popup.waitFor({ state: "detached" });
  if (!(await field.evaluate((el) => el === document.activeElement))) early++;
  const t = Date.now();
  try { await page.waitForFunction((el) => el === document.activeElement, await field.elementHandle(), { timeout: 2000 }); slowest = Math.max(slowest, Date.now() - t); } catch { never++; }
}
console.log(`RESULT runs=${runs} old_read_too_early=${early} focus_never_returned=${never} slowest_wait_ms=${slowest}`);
await stop();
process.exit(never ? 1 : 0);
