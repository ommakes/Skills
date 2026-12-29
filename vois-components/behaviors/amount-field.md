<!-- GENERATED from behaviors/amount-field.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# AmountField behavior

Take a money amount the person types, large and centred, such as the amount to send or pay, and show each keypress as it lands.

**Use something else when:**

- Input with a currency prefix: The amount is one field among many in a form. A big figure belongs on a screen whose job is the amount.
- Slider: The person picks from a range and the exact value matters less than the rough size.

**Basis:** Vois, checked 2026-12-21. Written with the component on the checked date, from motion-morphs.md and the helpers in motion-logic.md, which the component imports from the registry's vois-motion-logic (generated from that doc). Type-checked in strict mode and rendered in jsdom (keys, ignored keypresses, the status text); the browser test in registry/scripts/amount-field.test.mjs covers the motion and was not run here, because this environment has no Chromium. Not run on a phone or with a screen reader. Typing animates on purpose: motion-morphs.md section 3 treats each keypress as the person's own action, which DS-ANIMATION-003 does not cover (it is about moves made with keys, like arrowing between tabs).

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| AmountField | yes | A div that centres the figure and clips it. data-invalid when over max. Props: value and onValueChange (the typed string, digits and one point), or defaultValue; currency (ISO code, default USD) and locale; max; maxDigits (default 12); minScale (default 0.5). |
| input | yes | A real text input with inputmode decimal, transparent, over the figure. It takes the props passed to AmountField (id, aria-label, aria-describedby, name). |
| figure | yes | aria-hidden. The currency symbol and one masked span per character, scaled to fit. |
| status | yes | A visually hidden polite status with the formatted amount after a pause. |

## Interaction

- **BHV-AMOUNT-FIELD-001** `native` Typing opens the phone's number keyboard, because the input has inputmode decimal.
- **BHV-AMOUNT-FIELD-002** `native` Only digits and one decimal point are kept. The locale's decimal sign counts as the point. A letter, a second point, a digit past the currency's fraction digits or past maxDigits is ignored. A paste replaces the value and may carry the currency sign or code and group separators.
- **BHV-AMOUNT-FIELD-003** `native` Typing always happens at the end of the figure, because the figure has no caret.
- **BHV-AMOUNT-FIELD-014** `differs` A keypad drawn on screen instead of the phone's keyboard. Use the phone keyboard. A drawn keypad is a later add from the send-flow plan; it would need its own keys to be buttons with names.

## Focus

- **BHV-AMOUNT-FIELD-011** `native` The focus ring shows on the field when it has keyboard focus.

## State

- **BHV-AMOUNT-FIELD-004** `native` A typed digit rises into place from below inside its own mask over --motion-duration-fast with --motion-ease-standard. Digits already there do not roll. (DS-MOTION-001)
- **BHV-AMOUNT-FIELD-005** `native` A deleted digit drops out of its mask. A digit replaced at the same place rolls (0 to 5 on the first keypress).
- **BHV-AMOUNT-FIELD-006** `native` Group separators and the decimal point are their own elements: a new one enters like a digit, one that exists glides as the digits around it move. The figure stays centred.
- **BHV-AMOUNT-FIELD-007** `native` The figure scales down as it grows so it stays inside the field, never below minScale (0.5 by default), and grows back as digits are deleted or the field widens.
- **BHV-AMOUNT-FIELD-008** `native` Empty, it shows a muted 0 in the secondary text color.
- **BHV-AMOUNT-FIELD-009** `native` Over max, the input is aria-invalid and the field has data-invalid. It does not shake. (DS-ANIMATION-010)
- **BHV-AMOUNT-FIELD-010** `native` Under reduced motion a typed or deleted digit crossfades in place, and the figure re-centres and rescales at once. (DS-ANIMATION-004)
- **BHV-AMOUNT-FIELD-013** `native` The currency symbol sits where the locale puts it, before or after the figure.

## Accessibility

- **BHV-AMOUNT-FIELD-012** `native` Screen readers read and edit a normal text field. A polite status announces the formatted amount after the person pauses, not each digit. (DS-A11Y-028)

## Common mistakes

- **BHV-AMOUNT-FIELD-015** `supply` Do not leave AmountField without a name. Give the input a visible label with htmlFor, or aria-label.
- **BHV-AMOUNT-FIELD-016** `supply` Do not show the over-limit reason only through the field. Put it in the helper line and point aria-describedby at it. (DS-A11Y-009)
- **BHV-AMOUNT-FIELD-017** `supply` Do not shake the field while the person types over the limit. (DS-ANIMATION-010)
