<!-- GENERATED from behaviors/number-roll.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# NumberRoll behavior

Show a number that updates from live data, such as a balance or a running count, so the person sees which digits changed without the whole figure flickering.

**Use something else when:**

- AmountField: The person types the number. Typed digits are keyed by the order they were typed, not by place.
- Plain text: The number updates many times a second for long stretches, such as a stopwatch. Rolling never finishes.

**Basis:** Vois, checked 2026-12-21. Written with the component on the checked date, from motion-morphs.md and the helpers in motion-logic.md, which the component imports from the registry's vois-motion-logic (generated from that doc). Type-checked in strict mode and rendered in jsdom (keys, ignored keypresses, the status text); the browser test in registry/scripts/number-roll.test.mjs covers the motion and was not run here, because this environment has no Chromium. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| NumberRoll | yes | An inline-flex span with tabular figures. Props: value, a number; locale and format, which go to Intl.NumberFormat; live (default true), a polite status that announces the settled value, set false for a figure that follows typing. |
| place | yes | aria-hidden. One masked span per character, keyed by its place from the decimal point. |
| status | no | A visually hidden polite status with the settled value, when live is on (the default). With live off, a plain visually hidden copy. |

## State

- **BHV-NUMBER-ROLL-001** `native` Only digits whose place changed roll. Places that kept their digit do not move. (DS-MOTION-001)
- **BHV-NUMBER-ROLL-002** `native` A changed digit rolls inside its mask over --motion-duration-fast with --motion-ease-standard: up when the value grew, down when it shrank. (DS-MOTION-001)
- **BHV-NUMBER-ROLL-003** `native` A place that appears (999 to 1,000) fades in, and the places around it glide to make room.
- **BHV-NUMBER-ROLL-004** `native` More than two updates in a second swap the digits at once.
- **BHV-NUMBER-ROLL-005** `native` Under reduced motion a changed digit crossfades in place over --motion-duration-fast. Nothing rolls or glides. (DS-ANIMATION-004)
- **BHV-NUMBER-ROLL-006** `native` The first value shows without motion.
- **BHV-NUMBER-ROLL-007** `native` Separators, the decimal point and the currency symbol come from the locale and never roll.

## Accessibility

- **BHV-NUMBER-ROLL-008** `native` With live on, a polite status announces the value once, after updates pause for a second. Each digit is never announced. (DS-A11Y-028)
- **BHV-NUMBER-ROLL-009** `native` With live off, the value is still in the page for screen readers, but changes are not announced.

## Common mistakes

- **BHV-NUMBER-ROLL-010** `supply` Do not leave live on for a figure that follows something the person types, such as a converted amount. Two announcements compete.
- **BHV-NUMBER-ROLL-011** `supply` Do not use NumberRoll for a number the person types. Every digit would roll on every keypress. Use AmountField.
- **BHV-NUMBER-ROLL-012** `supply` Do not round in the format options to hide churn. Rate limiting already stops the roll on fast updates.
