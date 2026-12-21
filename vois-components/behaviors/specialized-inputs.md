<!-- GENERATED from behaviors/specialized-inputs.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Specialized inputs behavior

Take a typed value, such as an email address, phone number, web address, US ZIP code or a person's name, with the right keyboard and autofill.

**Use something else when:**

- Input: The value has no type in the vois-fields field table.
- InputOTP: The value is a one-time code.
- A date field: The value is a date (vois-fields dates).

**Basis:** Vois, checked 2026-12-21. The Notion UI SDK inventory has no Specialized Inputs page, although component-names.json names one. Behaviors come from the vois-fields field table rows for email, phone, url, postal-code-us and person-name, checked against the Vois source on the checked date. Native rows rest on standard browser behavior. Not run on a phone.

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
| UsZipCodeInput | no | type text, inputmode numeric, autocomplete postal-code, maxLength 10. |
| PersonNameInput | no | type text, autocomplete name, autocapitalize words. |

## Interaction

- **BHV-SPECIALIZED-INPUTS-001** `native` Each input sets the type, keyboard and autofill hint its field table row asks for.
- **BHV-SPECIALIZED-INPUTS-002** `native` A caller cannot change an input's type or keyboard by mistake.
- **BHV-SPECIALIZED-INPUTS-003** `native` A caller can change the autofill hint, such as a work email or a billing ZIP code.
- **BHV-SPECIALIZED-INPUTS-004** `native` Phone numbers, emails and web addresses are not capitalized by the phone keyboard.
- **BHV-SPECIALIZED-INPUTS-005** `supply` A value is checked on blur, never while typing. Nothing checks the value. Add the check from the field table row on blur, and show the error in a FieldError.
- **BHV-SPECIALIZED-INPUTS-006** `supply` A web address without a scheme gets https:// on blur. Add it on blur. Until then, a form that is not noValidate blocks submit of "example.com" with the browser's own message, because type is url.
- **BHV-SPECIALIZED-INPUTS-007** `supply` A phone number is grouped for the user's region on blur and stored with its country code. Format on blur and keep the cursor; store E.164 (vois-fields phone row).
- **BHV-SPECIALIZED-INPUTS-008** `supply` A ZIP+4 gets its hyphen on blur. The numeric keyboard has no hyphen on some phones. Accept 9 digits and add the hyphen on blur.
- **BHV-SPECIALIZED-INPUTS-009** `native` A person's name accepts any characters and any length up to 100 or more. Do not add a letters-only check or a short limit (vois-fields person-name row).

## State

- **BHV-SPECIALIZED-INPUTS-010** `native` Every state of the Input (focus, error, disabled, read-only, prefill) applies.

## Accessibility

- **BHV-SPECIALIZED-INPUTS-011** `supply` Each input has a visible label, and its hint and error are read with it. Put it in a Field. The input type tells a screen reader the kind of value, not its name. (DS-A11Y-006, DS-A11Y-031)

## Common mistakes

- **BHV-SPECIALIZED-INPUTS-012** `supply` Do not let the browser's own validation message be the only error. Set noValidate on the form and show your own error. (DS-A11Y-009)
- **BHV-SPECIALIZED-INPUTS-013** `supply` Do not store a ZIP code as a number. A leading zero is part of the code.
- **BHV-SPECIALIZED-INPUTS-014** `supply` Do not use type number for a ZIP code or a phone number. Use these inputs.
