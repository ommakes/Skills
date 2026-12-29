<!-- GENERATED from behaviors/specialized-inputs.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Specialized inputs behavior

Take a typed value (email, phone, web address, US ZIP code, name, VIN, money, percent, Social Security number or driver's license) with the right keyboard, check, format and privacy handling.

**Use something else when:**

- Input: The value has no type in the vois-fields field table.
- InputOTP: The value is a one-time code.
- A date field: The value is a date (vois-fields dates).

**Basis:** Vois, checked 2026-12-29. The Notion UI SDK inventory has no Specialized Inputs page, although component-names.json names one. Behaviors come from the vois-fields field table. Checks and formats are tested in registry/scripts/specialized-inputs.test.mjs, in Chromium only. Not run on a phone.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| EmailInput | no | type email, inputmode email, autocomplete email. |
| PhoneInput | no | type tel, inputmode tel, autocomplete tel. |
| UrlInput | no | type url, inputmode url, autocomplete url. |
| UsZipCodeInput | no | type text, inputmode numeric, autocomplete postal-code. |
| PersonNameInput | no | type text, autocomplete name, autocapitalize words. |
| VinInput | no | Uppercases and strips separators, counts to 17, warns on a check digit mismatch. |
| MoneyInput | no | inputmode decimal. Stores a decimal string; the currency sits outside. |
| PercentInput | no | inputmode decimal, 0 to 100 by default. |
| SsnInput | no | Masked to the last four after entry, with a Show button and a hidden field that posts the value. |
| DriversLicenseInput | no | Masked like SSN. The caller passes the issuing state's length bounds. |

## Interaction

- **BHV-SPECIALIZED-INPUTS-001** `native` Each input sets the type, keyboard and autofill hint its field table row asks for.
- **BHV-SPECIALIZED-INPUTS-002** `native` A caller cannot change an input's type or keyboard by mistake.
- **BHV-SPECIALIZED-INPUTS-003** `native` A caller can change the autofill hint, such as a work email or a billing ZIP code.
- **BHV-SPECIALIZED-INPUTS-004** `native` Phone numbers, emails and web addresses are not capitalized by the phone keyboard.
- **BHV-SPECIALIZED-INPUTS-005** `native` A value is checked on blur, never while typing. Show result.error in a FieldError. A required check belongs to submit.
- **BHV-SPECIALIZED-INPUTS-006** `native` A web address without a scheme gets https:// on blur. Pressing Enter formats first. A script that submits the form skips it, so run checkUrl on submit.
- **BHV-SPECIALIZED-INPUTS-007** `native` A phone number is grouped for the user's region on blur and stored with its country code. Pass storedName to post E.164, or run checkPhone on the server. US and Canada unless the value starts with +.
- **BHV-SPECIALIZED-INPUTS-008** `native` A ZIP+4 gets its hyphen on blur. No maxLength, so a paste with spaces is not cut.
- **BHV-SPECIALIZED-INPUTS-009** `native` A person's name accepts any characters and any length up to 100 or more. Do not add a letters-only check or a short limit (vois-fields person-name row).

## State

- **BHV-SPECIALIZED-INPUTS-010** `native` Every state of the Input (focus, error, disabled, read-only, prefill) applies.
- **BHV-SPECIALIZED-INPUTS-015** `native` A Social Security or license number is masked after entry, can be shown, and is never posted as dots. Submit with POST: a GET form would put the value in the URL. With react-hook-form, use Controller and onValueChange, not register.

## Accessibility

- **BHV-SPECIALIZED-INPUTS-011** `supply` Each input has a visible label, and its hint and error are read with it. Put it in a Field. The input type tells a screen reader the kind of value, not its name. (DS-A11Y-006, DS-A11Y-031)

## Common mistakes

- **BHV-SPECIALIZED-INPUTS-012** `supply` Do not let the browser's own validation message be the only error. Set noValidate on the form and show your own error. (DS-A11Y-009)
- **BHV-SPECIALIZED-INPUTS-013** `supply` Do not store a ZIP code as a number. A leading zero is part of the code.
- **BHV-SPECIALIZED-INPUTS-014** `supply` Do not use type number for a ZIP code or a phone number. Use these inputs.
