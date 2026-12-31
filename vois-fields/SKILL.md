---
name: vois-fields
version: 1.2.1
description: >
  Rules for specialized input fields: which keyboard, autofill, stored format, check timing and privacy
  handling each kind of field needs. Use after vois-components has chosen an Input, Textarea, Select or
  Combobox, and before vois-tokens styles it, whenever a field takes an email, phone, URL, postal code,
  name, VIN, driver's license, SSN, money, percent, date, date range or one-time code. Also covers typed
  dates and range pickers, prefilled values (show the source, let the user fix it), type-ahead pickers,
  and sensitive data. Works standalone, with no MCP server.
attribution: Personify Labs
license: CC-BY 4.0
---

# Vois Fields

You are deciding how one input field behaves. `vois-components` chose the component. `vois-tokens` will style it. This skill decides what the field means and what that implies: the keyboard, autofill, stored value, when to check it, and what must never leak.

## The build route

When someone asks you to build, add or change something people will see, take these steps in order. Open each skill when you reach it: load the skill, or read its `SKILL.md`. Seeing it named here does not count, and neither does reading one of its reference files.

1. `design-ask`: what is really being asked, and what you are assuming.
2. `vois-patterns`: the structure, and which extra skills this request needs.
3. `vois-components`: which components, and which of them the project already has.
4. `vois-tokens`: spacing, type, color and motion. Then write the code and save the files.
5. `righter`, only after the files are saved: read every word in them, and fix it there. Do not load it with the others.

**This skill joins after step 3**, once the component for the field is picked. Then **open `vois-tokens`** and carry on from step 4. If you opened this skill first, finish here, then go to the first step above that you have not done.

**A small change** (one control or component, or a fix on a screen that already exists) does not take this route. Look the component up instead of reading whole skills. From the app's folder, run `node <skills>/vois-components/scripts/query.mjs --local . <Component>`, where `<skills>` is the folder these skills are installed in, and build from the packet it prints. Several names can go in one command: `--local . Dialog Button`. Run it alone, as one plain command with the real path written out: no variables, loops, pipes, or other commands on the line. If it can't run, open `vois-components` instead. Open a skill only for what the packet does not answer, such as `righter` when you write more than a label.

A new screen, form, dialog or flow takes every step. When there is nothing to build (a question, a copy fix, a review), use only the skill that answers it. If `vois-router` or `vois-loop` is running the work, follow its order instead. If a skill is not installed, say so in one line and go on.

---

## How to use it

1. **Find the row for what the field MEANS**, not what it looks like. Open `data/field-types.json`. A "Policy holder VIN" is a `vin`. A "Mobile" is a `phone`. If no row fits, use the closest one and say so. Do not invent attribute values.
2. **Copy the row.** Its `input` block gives `type`, `inputmode`, `autocomplete`, `autocapitalize`, `spellcheck` and `maxlength`. Its `stored` and `shown` blocks give the canonical value and what the box shows. Its `check` block gives when and how to check. Its `privacy` block gives the class and what is allowed.
3. **Apply the core rules** in `references/core-rules.md`. They hold for every field: never block paste, keep the shown and stored value apart, codes are text, format on blur, incomplete is not invalid, check on blur, a format check is not proof.
4. **If the value is filled in for the user**, read `references/prefill.md`. If the field picks a record from a large set, read `references/type-ahead.md`. If it takes a date or a range of dates, read `references/dates.md`.
5. **Hand off to `vois-tokens`** for size, spacing, states and color. Field height, label and error text styling are there (`DS-COMPONENT-007`, forms).

## Decision tree: what does this field mean?

Take the first node that fits. Each ends in a row in `data/field-types.json`.

1. Holds an identifier or a government number (VIN, license, SSN)? Use `vin`, `drivers-license` or `ssn`. These have the strictest handling: see `[FIELD-SENSITIVE-STORAGE]`.
2. Holds a code sent to the user? Use `one-time-code`.
3. Holds contact details? Use `email`, `phone`, `url` or `postal-code-us`.
4. Holds an amount? Use `money` or `percent`.
5. Holds a calendar day? A fixed date the person reads off something (birth date, expiry) is `date`. A day counted from today (due date, meeting) is `date-relative`. A start and an end is `date-range`. See `[FIELD-DATE-KIND]` and `references/dates.md`.
6. Holds what a person is called? Use `person-name`.
7. Picks one record from a large set? Use `references/type-ahead.md`.
8. Nothing fits? Treat it as plain text, apply the core rules, and ask for a new row.

## Rules in this skill

All tagged IDs live in `data/fields-rules.json`.

- **Core:** `[FIELD-PASTE]`, `[FIELD-VALUE-SPLIT]`, `[FIELD-TEXT-CODES]`, `[FIELD-FORMAT-BLUR]`, `[FIELD-INCOMPLETE]`, `[FIELD-CHECK-BLUR]`, `[FIELD-FORMAT-NOT-PROOF]`
- **When to check:** `[FIELD-TIMING-TYPING]`, `[FIELD-TIMING-PAUSE]`, `[FIELD-TIMING-BLUR]`, `[FIELD-TIMING-SUBMIT]`, `[FIELD-TIMING-ACTION]`
- **Sensitive data:** `[FIELD-SENSITIVE-STORAGE]`, `[FIELD-SENSITIVE-MASK]`, `[FIELD-SENSITIVE-LOOKUP]`, `[FIELD-SENSITIVE-SUGGEST]`
- **Prefill:** `[FIELD-PREFILL-SOURCE]`, `[FIELD-PREFILL-FIX]`, `[FIELD-PREFILL-NOTME]`, `[FIELD-PREFILL-SUGGEST]`, `[FIELD-PREFILL-UNDO]`, `[FIELD-PREFILL-CONFLICT]`
- **Type-ahead:** `[FIELD-TYPEAHEAD-DEFAULTS]`
- **Dates:** `[FIELD-DATE-KIND]`, `[FIELD-DATE-PHRASES]`, `[FIELD-DATE-LEAN]`, `[FIELD-DATE-AMBIGUOUS]`, `[FIELD-DATE-ECHO]`, `[FIELD-DATE-TIMING]`, `[FIELD-DATE-KEYS]`
- **Date ranges:** `[FIELD-RANGE-STEADY]`, `[FIELD-RANGE-PREVIEW]`, `[FIELD-RANGE-SUMMARY]`, `[FIELD-RANGE-PRESETS]`, `[FIELD-RANGE-LIMITS]`, `[FIELD-RANGE-GRID]`, `[FIELD-RANGE-MOTION]`

## Never

- Block paste or autofill.
- Use `type="number"` for a code, an ID or a phone number.
- Show an error while the user is still typing.
- Put a sensitive value in a URL, a log, an analytics event or an error report.
- Auto-select the first type-ahead result.
- Lock a prefilled value.
- Reject a VIN only because the check digit fails.
- Mask a date field or block letters in one that takes words, or answer readable input with "Invalid date".
- Invent a keyboard or autofill value that is not in the field table.

## Checks

`node vois-fields/scripts/check-fields.mjs` checks the field table against `data/field-types.schema.json` and against rules a schema cannot say (no `type="number"`, sensitive fields masked and kept out of URLs, no check on every keystroke, every proposed row has a `needsTest` note). The tests are in `scripts/check-fields.test.mjs`. Every `[FIELD-...]` tag in these files must match an entry in `data/fields-rules.json`, and the reverse. Date fields in code have one detector, in `vois-tokens`: `DS-DATE-013` flags a date format written only in a placeholder.

## Not covered yet

Time of day and date-time inputs, FEIN, USDOT and MC numbers, policy and claim numbers, file upload, and repeating rows such as a list of vehicles. Payment card fields are out of scope: use the payment provider's hosted fields and never build raw card inputs. No lint rule yet for blocked paste or `type="number"` in code: the table check covers the data, not the markup.

## Explainer

`docs/field-explainer.html` is an interactive page: pick a field type and see its keyboard, format, check timing and privacy handling.

## Confidence

Every rule is `proposed` in 1.0.0. See `references/core-rules.md`.
