<!-- GENERATED from behaviors/slider-field.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Slider field behavior

A slider with its label and its value in one 40 or 32 tall row, for a properties pane or a control panel. RangeSliderField has a start and an end.

**Use something else when:**

- Slider: The slider stands alone in a form or a settings page. Its label goes above it.
- NumberField: The scale has no useful ends, or people mostly type the number.
- StepSlider: The steps have names.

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
| Label | yes | Inside the track, at the start. It names the slider. |
| Scale | yes | Runs between the label and the value, so the handle never slides under either. |
| Handle | yes | 4 wide. It carries the 3:1 contrast, not the fill. |
| Marks | no | One for each step up to 10, otherwise tenths. ticks={false} hides them. |
| Value | yes | A text field you can type in. A RangeSliderField shows its two values as text only. |

## Interaction

- **BHV-SLIDER-FIELD-001** `native` Pressing or dragging on the scale moves the handle to the pointer.
- **BHV-SLIDER-FIELD-002** `native` The value can be typed. Enter or leaving the field applies it, and Escape puts the old value back without closing a dialog around it.
- **BHV-SLIDER-FIELD-003** `native` A typed value outside the bounds goes to the nearest end, and text that is no number changes nothing.
- **BHV-SLIDER-FIELD-004** `native` onValueChange runs on each step. onValueCommit runs once, at the end of a drag, after a key or when a typed value is applied, which is the moment to save or filter.

## Keyboard

- **BHV-SLIDER-FIELD-006** `native` On the slider, the arrow keys move one step, Page Up and Page Down a larger one, Home and End go to the ends. (DS-A11Y-023)
- **BHV-SLIDER-FIELD-007** `native` In the value, Up and Down move one step, with Shift ten.

## Focus

- **BHV-SLIDER-FIELD-008** `native` Tab reaches the slider, then the value. The ring goes round the whole field for the slider and round the number for the value. (DS-A11Y-002, DS-A11Y-003)
- **BHV-SLIDER-FIELD-009** `native` In a RangeSliderField the ring goes round the handle that has focus, because two controls share the row.

## State

- **BHV-SLIDER-FIELD-005** `native` A disabled field cannot be focused or moved, and its label, value and handle turn to the disabled colors.

## Accessibility

- **BHV-SLIDER-FIELD-010** `native` The visible label names the slider, and the value field is named after it. (DS-A11Y-006)
- **BHV-SLIDER-FIELD-011** `native` The unit is said with the value.
- **BHV-SLIDER-FIELD-012** `native` The handle has 3:1 contrast against the field in light and dark.
- **BHV-SLIDER-FIELD-013** `native` The hit area on the scale is 44 tall, 48 on a touch screen, though the field is 40 or 32. (DS-A11Y-001)

## Common mistakes

- **BHV-SLIDER-FIELD-014** `supply` Do not mix 40 and 32 tall fields in one pane.
- **BHV-SLIDER-FIELD-015** `supply` Do not stack compact fields closer than 8 apart on a touch screen. Their 48 tall hit areas overlap. (DS-A11Y-001)
