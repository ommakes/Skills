<!-- GENERATED from behaviors/radio-group.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Radio group behavior

Choose one option from a few, with every option in view and one tab stop for the group.

**Use something else when:**

- Select: There are more options than fit, or space is tight.
- SegmentedControl: The choice switches a view or a mode at once, outside a form.
- Checkbox: More than one option can be chosen.

**Basis:** radix-ui, checked 2026-12-19. Behaviors come from the Radio page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| RadioGroup | yes | Holds the value. Name it with a legend or a label. |
| RadioGroupItem | yes | One per option, with a value. The ring's width shows whether it is checked. |
| FieldLabel | yes | Each option's text, tied to its item. |

## Interaction

- **BHV-RADIO-GROUP-001** `native` Clicking an option or its label checks it. (DS-A11Y-035)
- **BHV-RADIO-GROUP-002** `supply` Wrapping an option's content in its label makes the whole card clickable. RadioGroupItem has no card form. Use ChoiceCard, or wrap the item and its text in one label.

## Keyboard

- **BHV-RADIO-GROUP-003** `native` Tab enters the group on the checked option, or on the first enabled one when nothing is checked.
- **BHV-RADIO-GROUP-004** `native` Arrow keys move to the next or previous option and check it. They skip disabled options and wrap at the ends.
- **BHV-RADIO-GROUP-005** `differs` Home and End move to the first and last option and check it. Home and End move focus without checking. Press Space to check.
- **BHV-RADIO-GROUP-006** `differs` Space checks the focused option, and Enter submits the form. Space checks. Enter neither checks nor submits.
- **BHV-RADIO-GROUP-007** `native` Left and Right follow the reading direction. The direction comes from the dir prop or a DirectionProvider, not from the page. Set it on right-to-left pages.

## Focus

- **BHV-RADIO-GROUP-013** `supply` Submitting a required group with no choice shows an error under the group and moves focus to it. The form moves focus. Field and FieldSet do not.
- **BHV-RADIO-GROUP-015** `native` Keyboard focus shows a ring outside the circle. (DS-A11Y-002)

## State

- **BHV-RADIO-GROUP-008** `native` Without a starting value, nothing is checked at first.
- **BHV-RADIO-GROUP-009** `native` A disabled group or option cannot be focused or checked.
- **BHV-RADIO-GROUP-010** `supply` A read-only group keeps its value and lets people focus and read the options. Arrow keys move focus without checking. Radix has no read-only mode.
- **BHV-RADIO-GROUP-011** `native` The checked value is submitted under the group's name, and a required group blocks submit until there is a choice.
- **BHV-RADIO-GROUP-012** `differs` A form reset returns the group to its starting value. After a reset the visible choice stays as it was. Control the value and reset it in the form's onReset.
- **BHV-RADIO-GROUP-014** `native` Checking an option grows its ring smoothly, or at once under reduced motion. (DS-ANIMATION-004)
- **BHV-RADIO-GROUP-021** `supply` An invalid option keeps its selected indication and receives an error boundary, except while it has keyboard focus; provide readable error text. Pass aria-invalid on the affected item; keep the group error associated. Unselected, its own ring turns red. Selected, a 2px ring sits outside it. (DS-A11Y-004, DS-A11Y-017)

## Accessibility

- **BHV-RADIO-GROUP-016** `differs` The hit area is at least the minimum size and larger on a touch screen, with a 22px default or 18px compact circle. Radix has no size rule. vois-radio-group sets it. A label tied to the radio adds area. (DS-A11Y-001)
- **BHV-RADIO-GROUP-017** `native` The group has the radiogroup role and each option the radio role.
- **BHV-RADIO-GROUP-018** `supply` The group is named by a legend or a label, and each option by its own text. Put the group in FieldSet with FieldLegend, and give each option a FieldLabel. (DS-A11Y-016, DS-A11Y-035)

## Common mistakes

- **BHV-RADIO-GROUP-019** `supply` Do not give buttons the radio role by hand. Use RadioGroup.
- **BHV-RADIO-GROUP-020** `supply` Do not drop the part's props when rendering a custom element. Its role, label and keys go with them.
