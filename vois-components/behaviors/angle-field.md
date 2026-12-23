<!-- GENERATED from behaviors/angle-field.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Angle field behavior

Set a direction or a rotation by turning a dial or typing degrees. AngleDial is the dial alone.

**Use something else when:**

- SliderField: The value has two ends and does not go round, such as a tilt from -45 to 45.
- AnchorPicker: Only the eight main directions make sense.

**Basis:** Vois, checked 2026-12-23. Written with the component on the checked date. native means the Vois item, or the browser control inside it, does it. The mouse, keyboard and contrast rows are covered by the browser test named in source. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Value | yes | A NumberField in degrees. |
| Dial | yes | 32 or 36 beside the value, 72 when it stands alone. |
| Hand | yes | Points at the angle. 0 is up and it grows clockwise, as in CSS. |

## Interaction

- **BHV-ANGLE-FIELD-001** `native` Dragging points the hand at the pointer. With Shift it goes to the nearest 15°.
- **BHV-ANGLE-FIELD-002** `native` The value goes round: one step below 0 is 359, and a typed 370 becomes 10.
- **BHV-ANGLE-FIELD-003** `native` onValueChange runs on each step. onValueCommit runs once, at the end of a drag, after a key or when a typed value is applied, which is the moment to save or filter.

## Keyboard

- **BHV-ANGLE-FIELD-006** `native` On the dial, the arrow keys turn one step. Shift with an arrow, or Page Up and Page Down, goes to the next 15° mark. (DS-A11Y-023)

## Focus

- **BHV-ANGLE-FIELD-007** `native` The number and the dial are two tab stops, each with its own ring. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-ANGLE-FIELD-004** `native` The dial and the number always show the same angle.
- **BHV-ANGLE-FIELD-005** `native` A disabled field cannot be focused or turned.

## Accessibility

- **BHV-ANGLE-FIELD-008** `supply` The angle has a name, and the two parts are named after it. aria-label is required, such as Gradient angle. (DS-A11Y-006)
- **BHV-ANGLE-FIELD-009** `native` The value is said in degrees.
- **BHV-ANGLE-FIELD-010** `native` The dial's hit area is at least 44, 48 on a touch screen, whatever its size. (DS-A11Y-001)
- **BHV-ANGLE-FIELD-011** `native` The hand has 3:1 contrast against the dial in light and dark.

## Common mistakes

- **BHV-ANGLE-FIELD-012** `supply` Do not use the dial alone where people need an exact angle. Use the field.
