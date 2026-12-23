<!-- GENERATED from behaviors/range-slider.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Range slider behavior

Set a minimum and a maximum on one track with two thumbs, such as a price or an age range.

**Use something else when:**

- Slider: There is one value.
- NumberField: People know the exact numbers. Use a VectorField with the axes Min and Max, under the slider or in its place.
- RangeSliderField: The range sits in a properties pane where each row is one line.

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
| Track | yes | 4 tall. The part between the thumbs has the control color. |
| Thumb | yes | Two native range inputs, each 20 round with its own name. |
| Values | yes | The two values as text beside the track. You supply it. |

## Interaction

- **BHV-RANGE-SLIDER-001** `native` Dragging a thumb moves that end. Pressing the track moves the nearest thumb there and starts a drag.
- **BHV-RANGE-SLIDER-002** `native` Dragging between the thumbs moves both ends and keeps the distance.
- **BHV-RANGE-SLIDER-003** `native` The thumbs never pass each other, and minGap keeps a least distance.
- **BHV-RANGE-SLIDER-004** `native` onValueChange runs on each step. onValueCommit runs once, at the end of a drag or after a key, which is the moment to save or filter.

## Keyboard

- **BHV-RANGE-SLIDER-007** `native` Tab reaches the low thumb, then the high one. Arrow keys move one step, Page Up and Page Down a larger one, Home and End go to the limits. (DS-A11Y-023)
- **BHV-RANGE-SLIDER-008** `native` In right-to-left text the low end is on the right, and the keys and the drag follow. Not covered by a test.

## Focus

- **BHV-RANGE-SLIDER-009** `native` A focus ring shows round the thumb that has focus. A dragged thumb takes focus, so the arrow keys go on from there. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-RANGE-SLIDER-005** `native` A disabled range cannot be focused or moved, and is not submitted.
- **BHV-RANGE-SLIDER-006** `native` With startName and endName, the form gets both values.

## Accessibility

- **BHV-RANGE-SLIDER-010** `supply` Each thumb has its own name, such as Lowest price and Highest price. startLabel and endLabel are required props. Write them for the value, not Start and End. (DS-A11Y-006)
- **BHV-RANGE-SLIDER-011** `native` Each thumb reports the values it can really take, so a screen reader hears that the low end stops at the high one.
- **BHV-RANGE-SLIDER-012** `supply` The value is said with its unit where the number alone is unclear. Pass getValueText.
- **BHV-RANGE-SLIDER-013** `native` The hit area is 44 tall, 48 on a touch screen, while the track stays thin. (DS-A11Y-001)

## Common mistakes

- **BHV-RANGE-SLIDER-014** `supply` Do not show the thumbs without the two values as text beside them.
- **BHV-RANGE-SLIDER-015** `supply` Do not filter a list on every step of a drag. Wait for onValueCommit.
