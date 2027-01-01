<!-- GENERATED from behaviors/number-field.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Number field behavior

A number you type, step with buttons or drag. VectorField puts two to four together for one property with several axes.

**Use something else when:**

- AmountField: The number is money and the screen's main job.
- Input: The digits are not an amount: a phone number, a postal code, a card number.
- Stepper: You want to show progress through the steps of a flow.
- SliderField: The scale has two clear ends and the feel matters more than the number.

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
| Value | yes | A text input with the spinbutton role. |
| Minus and plus buttons | no | buttons={false} leaves them out in a dense row. |
| Prefix | no | A short mark such as X or W, or an icon. A pointer drags it sideways. |
| Unit | no | px, %, ° after the value. |
| Link | no | On a VectorField with linkable: keeps the axes in proportion. |

## Interaction

- **BHV-NUMBER-FIELD-001** `native` A button press changes the value by one step. Holding it repeats after 400ms and stops at the bound.
- **BHV-NUMBER-FIELD-002** `native` Dragging the prefix sideways changes the value, one step for each 4px, with Shift ten.
- **BHV-NUMBER-FIELD-003** `native` Typing is free until Enter or leaving the field. Then the value is clamped and put on the step. Escape undoes the edit.
- **BHV-NUMBER-FIELD-004** `native` The scroll wheel over the field never changes the number.
- **BHV-NUMBER-FIELD-005** `native` Linked axes keep the ratio they had, and rounding does not add up over a long drag.
- **BHV-NUMBER-FIELD-006** `native` onValueChange runs on each step. onValueCommit runs once, when a press, a hold, a drag or a typed value ends, which is the moment to save or filter.
- **BHV-NUMBER-FIELD-018** `native` A typed decimal comma is read as a decimal point ("1,5" is 1.5). A comma before exactly three digits is still a thousands mark ("1,200").

## Keyboard

- **BHV-NUMBER-FIELD-009** `native` Up and Down move one step, with Shift ten. Page Up and Page Down move ten. (DS-A11Y-023)

## Focus

- **BHV-NUMBER-FIELD-010** `native` Each field is one tab stop. The buttons are left out of the tab order, because the arrow keys do their job.
- **BHV-NUMBER-FIELD-011** `native` The ring goes round the whole box, and the 1px edge takes the active color. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-NUMBER-FIELD-007** `native` At a bound, the button that can go no further is disabled.
- **BHV-NUMBER-FIELD-008** `native` aria-invalid shows the error colors on the box, except while the input has focus. Then it shows the focus look only. Put the reason in a FieldError and point aria-describedby at it. (DS-A11Y-009)

## Accessibility

- **BHV-NUMBER-FIELD-012** `native` The field is a spinbutton with its value, unit and the bounds it has.
- **BHV-NUMBER-FIELD-013** `supply` The field has a name, and so does each axis. Point a label at its id or pass aria-label. A VectorField takes a name for the group and one for each axis. (DS-A11Y-006)
- **BHV-NUMBER-FIELD-014** `supply` The buttons say what they change. decreaseLabel and increaseLabel start as Decrease and Increase. Write Fewer guests where that is clearer.
- **BHV-NUMBER-FIELD-015** `native` The buttons' hit area is 44 tall, 48 on a touch screen. In a compact field they are 28 wide, which meets the 24 minimum and no more. (DS-A11Y-001)

## Common mistakes

- **BHV-NUMBER-FIELD-016** `supply` Do not make the drag on the prefix the only way to change a value.
- **BHV-NUMBER-FIELD-017** `supply` Do not use a unit in the label and again after the value.
