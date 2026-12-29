// The checks behind the specialized inputs, then the inputs themselves in a real browser.
// The browser tests need `playwright` and a Chromium; without them they are skipped, not passed.
// Run: node registry/scripts/specialized-inputs.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import * as f from "../vois/specialized-inputs/field-formats.ts";
import { skip, start } from "./harness-browser.mjs";

test("email, phone, url, zip and name store one form", () => {
  assert.equal(f.checkEmail("  Om@Example.com ").stored, "Om@Example.com");
  assert.ok(f.checkEmail("om@example").error);
  assert.deepEqual(f.checkPhone("202.555.0123"), { stored: "+12025550123", shown: "(202) 555-0123" });
  assert.equal(f.checkPhone("1 (202) 555-0123").stored, "+12025550123");
  assert.equal(f.checkPhone("+44 20 7946 0958").stored, "+442079460958");
  for (const value of ["555-0123", "call me", "+1 555 0123 99", "2025550123 ext 4"]) assert.ok(f.checkPhone(value).error, value);
  assert.equal(f.checkUrl("example.com/a").stored, "https://example.com/a");
  assert.equal(f.checkUrl("http://example.com").stored, "http://example.com");
  for (const value of ["example", "javascript:alert(1)", "two words.com"]) assert.ok(f.checkUrl(value).error, value);
  assert.equal(f.checkUsZip("021341234").stored, "02134-1234");
  assert.equal(f.checkUsZip(" 02134 ").stored, "02134");
  assert.ok(f.checkUsZip("2134").error);
  assert.equal(f.checkPersonName("  bell hooks ").stored, "bell hooks");
});

test("a VIN is cleaned, and a wrong check digit warns without blocking", () => {
  assert.equal(f.checkVin("1m8gdm9a xkp-042788").stored, "1M8GDM9AXKP042788");
  assert.equal(f.checkVin("1M8GDM9AXKP042788").warning, undefined);
  const off = f.checkVin("1M8GDM9A1KP042788");
  assert.equal(off.stored, "1M8GDM9A1KP042788");
  assert.ok(off.warning && !off.error);
  assert.equal(f.checkVin("WVWZZZ1JZXW000001").warning, undefined, "no check digit outside North America");
  assert.ok(f.checkVin("1M8GDM9AXKP04278").error);
  assert.ok(f.checkVin("1M8GDM9AXKPO42788").error);
});

test("sensitive values are stored bare and masked to the last four", () => {
  assert.equal(f.checkSsn("123-45-6789").stored, "123456789");
  assert.ok(f.checkSsn("12345678").error);
  assert.equal(f.maskSsn("123456789"), "•••-••-6789");
  assert.equal(f.maskTail("A1234567"), "••••4567");
  assert.equal(f.maskTail("123"), "•••", "a short value is never shown");
  assert.equal(f.checkLicense("a 123-456", { minLength: 7, maxLength: 7 }).stored, "A123456");
  assert.ok(f.checkLicense("A12", { minLength: 7 }).error);
});

test("amounts are decimal strings and respect the locale", () => {
  assert.deepEqual(f.checkMoney("1250"), { stored: "1250.00", shown: "1,250.00" });
  assert.equal(f.checkMoney("1,250.5").stored, "1250.50");
  assert.equal(f.checkMoney("9007199254740993.01").shown, "9,007,199,254,740,993.01", "no float rounding");
  assert.equal(f.checkMoney("1.250,5", { locale: "de-DE" }).stored, "1250.50");
  assert.ok(f.checkMoney("12.5", { locale: "de-DE" }).error, "a misplaced group is not read as 125");
  for (const value of ["1.005", "-1", "1,25", "abc", "."]) assert.ok(f.checkMoney(value).error, value);
  assert.equal(f.checkMoney("-1", { min: -10 }).stored, "-1.00");
  assert.equal(f.checkPercent("12.5").stored, "12.5");
  assert.ok(f.checkPercent("101").error);
  assert.ok(f.checkPercent("101", { max: undefined }).error, "an unset prop keeps the 100 cap");
  assert.ok(f.checkMoney("1,250", { locale: "es-ES" }).error, "three decimals, not one thousand");
  assert.equal(f.checkMoney(f.checkMoney("12500", { locale: "es-ES" }).shown, { locale: "es-ES" }).stored, "12500.00");
  assert.ok(f.checkMoney("1,25,000").error);
  assert.equal(f.checkMoney("1,25,000", { locale: "en-IN" }).stored, "125000.00");
  assert.equal(f.checkPhone("+44 (0)20 7946 0958").stored, "+442079460958");
  for (const value of ["mailto:a@b.com", "me@gmail.com"]) assert.ok(f.checkUrl(value).error, value);
});

let env;
before(async () => { if (!skip) env = await start(); });
after(async () => { await env?.stop(); });

async function open() {
  const context = await env.browser.newContext({ viewport: { width: 900, height: 1400 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${env.base}/specialized-inputs?theme=light`);
  await page.getByLabel("Phone number").waitFor();
  return { context, page, errors };
}

test("no error while typing; format and check on blur", { skip }, async () => {
  const { context, page, errors } = await open();
  const phone = page.getByLabel("Phone number");
  await phone.pressSequentially("20255");
  assert.equal(await phone.getAttribute("aria-invalid"), null);
  await phone.blur();
  assert.equal(await phone.getAttribute("aria-invalid"), "true");
  await phone.focus();
  await phone.press("End");
  await phone.pressSequentially("50123");
  assert.equal(await phone.getAttribute("aria-invalid"), null, "the error clears as it is fixed");
  await phone.blur();
  assert.equal(await phone.inputValue(), "(202) 555-0123");
  assert.deepEqual(errors, []);
  await context.close();
});

test("a VIN uppercases with the caret in place and takes a spaced paste", { skip }, async () => {
  const { context, page } = await open();
  const vin = page.getByLabel("VIN");
  await vin.fill("1m8 gdm9a-xkp 042788");
  assert.equal(await vin.inputValue(), "1M8GDM9AXKP042788");
  await page.getByText("17 of 17").waitFor();
  await vin.evaluate((el) => el.setSelectionRange(1, 1));
  await vin.press("z");
  assert.equal(await vin.evaluate((el) => el.selectionStart), 2);
  await context.close();
});

test("Enter formats first, and the reveal button has one state", { skip }, async () => {
  const { context, page } = await open();
  const url = page.getByLabel("Website address");
  await url.fill("example.com");
  await url.press("Enter");
  assert.equal(await url.inputValue(), "https://example.com");
  assert.equal(await page.getByRole("button", { name: "Show Social Security number" }).getAttribute("aria-pressed"), null);
  await context.close();
});

test("an SSN is masked after entry, posts its real value and can be shown", { skip }, async () => {
  const { context, page } = await open();
  const ssn = page.getByLabel("Social Security number", { exact: true });
  await ssn.pressSequentially("123-45-6789");
  assert.equal(await ssn.inputValue(), "123456789");
  await ssn.blur();
  assert.equal(await ssn.inputValue(), "•••-••-6789");
  assert.equal(await page.locator('input[type=hidden][name="ssn"]').inputValue(), "123456789");
  await page.getByRole("button", { name: "Show Social Security number" }).click();
  assert.equal(await ssn.inputValue(), "123-45-6789");
  await context.close();
});
