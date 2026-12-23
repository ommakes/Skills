<!-- GENERATED from behaviors/slider.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Slider behavior

Set a number along a scale by dragging a thumb or using the keyboard. StepSlider picks one step of a short named scale.

**Use something else when:**

- Input: The exact value matters. Pair a Slider with a number Input.
- SegmentedControl: There are 2 to 5 choices with no order.
- Select: The values are a long list of names.
- RangeSlider: There is a minimum and a maximum.
- SliderField: It is a row in a properties pane, with its label and value on one line.

**Basis:** native input, checked 2026-12-19. Behaviors come from the Slider page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Vois source on the checked date. Native rows rest on standard browser behavior of the range input and were not tested in a browser. A range with two thumbs is a separate item, vois-range-slider.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Slider | yes | One native range input, styled, with one thumb. |
| StepSlider | no | A transparent range input over a drawn track, with a stop for each step and the step's label in the thumb. |
| Label | yes | Names the slider: aria-label, aria-labelledby, or a label that points at its id. |

## Interaction

- **BHV-SLIDER-001** `native` Dragging the thumb changes the value, and pressing the track moves the thumb there and starts a drag.
- **BHV-SLIDER-002** `supply` Two thumbs can set a range, and they never pass each other. Use RangeSlider (vois-range-slider), or RangeSliderField in a properties pane.
- **BHV-SLIDER-003** `supply` Values are reported on each step of a drag, and once more when the drag ends, which is the moment to save. onValueChange runs on each step, and there is no commit callback. Save on pointerup and keyup, or wait for a pause.
- **BHV-SLIDER-004** `differs` A value set from outside is kept inside the bounds and snapped to the step. Clamp and snap the value before you pass it.
- **BHV-SLIDER-005** `native` The value keeps its type: a number for Slider, a step's value for StepSlider.

## Keyboard

- **BHV-SLIDER-011** `native` Arrow keys move one step. Page Up and Page Down move a larger step. Home and End go to the ends. The browser sets the size of the larger step. Shift with an arrow key does not move faster. (DS-A11Y-023)
- **BHV-SLIDER-012** `differs` In right-to-left text, the keys, the thumb and the filled part follow the reading direction. Under dir=rtl the fill and the StepSlider thumb sit on the wrong side. Flip them for right-to-left pages.

## Focus

- **BHV-SLIDER-013** `native` Tab reaches the thumb, and clicking the slider's label focuses it.
- **BHV-SLIDER-014** `native` Keyboard focus shows a ring on the thumb, not a box around the whole input. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-SLIDER-006** `differs` With a name, the slider submits its value with the form. A StepSlider in a form submits the position. Add a hidden input with the step's value.
- **BHV-SLIDER-007** `differs` A form reset returns the slider to its starting value. A form reset leaves the slider where it is. Reset the value in the form's onReset.
- **BHV-SLIDER-008** `native` A disabled slider cannot be focused or moved and is not submitted.
- **BHV-SLIDER-009** `supply` A read-only slider stays focusable and is submitted, but drags and keys leave the value alone. A range input has no readonly. Control the value, ignore changes and set aria-readonly.
- **BHV-SLIDER-010** `native` A slider always has a value, so marking it required never blocks a form.

## Accessibility

- **BHV-SLIDER-015** `supply` The slider is named by its label. Pass aria-label, aria-labelledby, or an id that FieldLabel or InspectorLabel points at. (DS-A11Y-006)
- **BHV-SLIDER-016** `native` The value is announced in words where the number alone is unclear, such as a percent or a step's name. Without getValueText a Slider announces the bare number.
- **BHV-SLIDER-017** `differs` The hit area is at least the minimum size, and larger on a touch screen, while the track stays thin. A native range has no size rule. vois-slider sets it. (DS-A11Y-001)

## Common mistakes

- **BHV-SLIDER-018** `supply` Do not let a StepSlider step's description disagree with its label. A screen reader hears both.
- **BHV-SLIDER-019** `supply` Do not save on every step of a drag.
