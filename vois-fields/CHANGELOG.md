# Changelog

All notable changes to the Vois Fields skill are documented here.

---

## [1.2.1] - 2026-12-31

### Changed
- The route: open `righter` only after the code is saved. The lookup runs as one plain command, with `vois-components` as the fallback when it can't run.

---

## [1.2.0] - 2026-12-31

### Changed
- The build route, near the top: this skill joins after `vois-components` and leads to `vois-tokens`.

---

## [1.1.1] - 2026-12-20

### Changed
- `FIELD-RANGE-MOTION`: only a press on the previous or next month button slides the grid. A month change from the keyboard (Page Up, Page Down, an arrow across the month's edge) swaps at once, as `DS-ANIMATION-003` asks.
- `data/field-types.json`, `date` row: when a numeric date reads two ways, the date it read is said back beside the field (`FIELD-DATE-AMBIGUOUS`, `FIELD-DATE-ECHO`).

---

## [1.1.0] - 2026-12-20

### Added
- **Dates and date ranges, in a new `references/dates.md`.** Fourteen rules in a new `dates` category:
  - `FIELD-DATE-KIND`: pick the row by how the person knows the date. A fixed date read off something stays `date` (number keyboard, format example); a day counted from today is the new `date-relative` row; a start and an end is the new `date-range` row. Both new rows use the text keyboard, because they take words.
  - Typed input: accept day words, weekdays, offsets, month and day in either order, ends of periods and ranges, with no mask and no "Invalid date" for readable input (`FIELD-DATE-PHRASES`); a bare weekday or two-digit year points the way the field leans, forward by default, back for past data and birth dates (`FIELD-DATE-LEAN`); a numeric date that reads two ways says which reading was used and names the other (`FIELD-DATE-AMBIGUOUS`); the parsed date is said back in words beside the field, tied with `aria-describedby` and announced once on commit (`FIELD-DATE-ECHO`); help while typing, errors only on blur or submit (`FIELD-DATE-TIMING`); Enter, Escape and arrow keys in the text field (`FIELD-DATE-KEYS`).
  - Range picker, on top of the Calendar behavior card: six week rows every month (`FIELD-RANGE-STEADY`); a band that previews the range after the first pick, swaps a backwards pick and drops on Escape (`FIELD-RANGE-PREVIEW`); a summary with the length counting both ends, announced once (`FIELD-RANGE-SUMMARY`); presets that end today for data and start today for planning, as toggle buttons with `aria-pressed` (`FIELD-RANGE-PRESETS`); days outside the limits disabled, never removed, with the limit in text (`FIELD-RANGE-LIMITS`); focus, tab order and announcements (`FIELD-RANGE-GRID`); month changes slide and jumps fade, with the `DS-ANIMATION-004` crossfade under reduced motion (`FIELD-RANGE-MOTION`).
- `data/field-types.json`: `date-relative` and `date-range` rows (14 rows now). A test checks that all three date rows store `YYYY-MM-DD` and that the two that take words never get a number keyboard.

### Changed
- The `date` row now says it is for a fixed date (birth date, expiry, date of loss), and that its format example sits in hint text tied to the field, not only in the placeholder. `vois-tokens` 1.55.0 adds a detector for that (`DS-DATE-013`) and the display, time zone and storage rules for dates (`DS-DATE-001` to `DS-DATE-013`).
- "Not covered yet" no longer lists date ranges. It lists time of day and date-time inputs instead.
- `docs/field-explainer.html` carries the new rows.

---

## [1.0.2] - 2026-12-04

### Changed
- The submit timing rule points to `DS-ANIMATION-010` for motion.

---

## [1.0.1] - 2026-11-27

### Fixed
- **A symlinked install, or a path with a space, no longer makes `check-fields.mjs` print nothing and exit 0.** The entry-point check compared `process.argv[1]` with `import.meta.url` as raw strings. `npx skills add` links a skill as a symlink, so Node gives the script its real path and `argv[1]` the link path, and a path with a space or `%` is percent-encoded in the URL. Either way the script skipped `main()`, and an agent read the empty output as "no findings". Both sides now go through `realpathSync`, as `elevation-map.mjs` already did. An `argv[1]` that does not resolve (an import from `node -e` with arguments) no longer runs `main()`. `scripts/entry-points.test.mjs` runs every skill CLI from its real path, through a symlink and from a path with a space, `%` and `#`, and requires the same output each time. It also imports each one with another file as `argv[1]` and requires that nothing runs.

---

## [1.0.0] - 2026-11-14

### Added
- The skill: `SKILL.md`, `README.md`, and three references (`core-rules.md`, `prefill.md`, `type-ahead.md`).
- `data/field-types.json`: 12 field types (email, phone, URL, US ZIP code, person name, VIN, driver's license, SSN, money, percent, one-time code, date), each with input attributes, stored format, shown format, check timing, privacy class and confidence. VIN and prefill come first because commercial auto work needs them.
- `data/field-types.schema.json` and `scripts/check-fields.mjs`: a schema check plus rules a schema cannot say. 16 tests, with a guard test for each rule, and a check that a malformed table is reported, not thrown.
- `data/prefill-answer.schema.json`: the contract for a prefilled answer (`fieldType`, `value`, `origin`, `confidence`).
- `data/fields-rules.json`: 23 `FIELD-*` rules (the seven core input rules, five check timings, four sensitive data rules, six prefill rules, type-ahead defaults).
- `docs/field-explainer.html`: an interactive page for picking a field type.

### Not in this version
- Lint rules for blocked paste, `type="number"` in markup and inputs under 16px. The table check covers the data only.
- Date ranges, FEIN, USDOT and MC numbers, policy and claim numbers, file upload and repeating rows.
