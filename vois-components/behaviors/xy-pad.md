<!-- GENERATED from behaviors/xy-pad.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# XY pad behavior

Set two values at once by dragging a point in a square, when the two are felt together: an offset, a tone, saturation and brightness.

**Use something else when:**

- SliderField: The two values have nothing to do with each other. Use two of them.
- VectorField: People know the numbers.
- AnchorPicker: Only nine positions make sense.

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
| Pad | yes | A square that fills its column. |
| Point | yes | Two native range inputs in one place, one for each axis. |
| Grid | no | Dots at each tenth and a stronger one in the middle, or two axis lines when the sides have words. |
| Edges | no | A word on each side, for axes that are words and not numbers. |

## Interaction

- **BHV-XY-PAD-001** `native` Pressing the pad moves the point to the pointer, and dragging moves it. Up is more.
- **BHV-XY-PAD-002** `native` Shift during a drag keeps the point on the axis it moves most along.
- **BHV-XY-PAD-003** `native` onValueChange runs on each step. onValueCommit runs once, at the end of a drag or after a key, which is the moment to save or filter.

## Keyboard

- **BHV-XY-PAD-006** `native` The four arrow keys move the point the way they point, with Shift ten steps, whichever axis has focus. (DS-A11Y-023)
- **BHV-XY-PAD-007** `native` Page Up, Page Down, Home and End move the axis that has focus.

## Focus

- **BHV-XY-PAD-008** `native` Tab reaches the horizontal axis, then the vertical one. Both draw the ring round the point. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-XY-PAD-004** `native` The point stays inside the pad at the ends.
- **BHV-XY-PAD-005** `native` A disabled pad cannot be focused or moved.

## Accessibility

- **BHV-XY-PAD-009** `supply` The pad has a name, and each axis has its own. aria-label for the pad; x.label and y.label are required. (DS-A11Y-006)
- **BHV-XY-PAD-010** `native` Each move says both values.
- **BHV-XY-PAD-011** `native` On a touch screen the page does not scroll while a finger is on the pad. Leave room beside the pad to scroll the page.
- **BHV-XY-PAD-012** `native` The point has 3:1 contrast against the pad in light and dark.

## Common mistakes

- **BHV-XY-PAD-013** `supply` Do not leave out the values as text or number fields when the exact numbers matter.
- **BHV-XY-PAD-014** `supply` Do not write edge words that are not opposites. Quiet faces Bold, not Airy.
