<!-- GENERATED from behaviors/choice-list.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Choice list behavior

Pick one or several options from full-width rows, where each option needs a line of explanation under its label.

**Use something else when:**

- RadioGroup or Checkbox: The options are short and need no description.
- ChoiceCard: The choice reads better as a tile, such as a plan or a delivery speed.
- Select: There are more than about 7 options, or space is tight.
- SegmentedControl: The choice switches a view rather than setting a value.

**Basis:** radix-ui, checked 2026-12-21. Choice list is outside the Notion UI SDK inventory. Behaviors come from the item's own design notes, the Radio and Checkbox cards and the DS rules, checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| ChoiceRadioGroup | no | One choice. A Radix RadioGroup that also sets invalid and variant for its rows. Use it or ChoiceCheckboxGroup. |
| ChoiceCheckboxGroup | no | Several choices. A role=group of checkboxes; the value is an array of the checked items. |
| ChoiceListItem | yes | One row: a <label> around the radio or checkbox, with label and an optional description. |
| Legend or label | yes | The question the group answers. Not part of the item: wrap the group in a FieldSet with a FieldLegend. |

## Interaction

- **BHV-CHOICE-LIST-001** `native` A press anywhere on the row checks its radio or toggles its checkbox.
- **BHV-CHOICE-LIST-002** `native` In a radio group, checking one row unchecks the others.
- **BHV-CHOICE-LIST-003** `native` In a checkbox group, the value lists every checked row. The array follows the order of checking. Compare it as a set.
- **BHV-CHOICE-LIST-004** `native` A disabled row cannot be checked, and a disabled group disables every row.
- **BHV-CHOICE-LIST-005** `native` The value takes part in a form under the group's name, and form reset restores the first value. A checkbox group has no "at least one" rule. Check that yourself on submit.

## Keyboard

- **BHV-CHOICE-LIST-006** `native` A radio group is one tab stop. Tab lands on the checked row, or the first row when none is checked.
- **BHV-CHOICE-LIST-007** `native` Arrow keys move to the next or previous row and check it, skipping disabled rows and wrapping at the ends.
- **BHV-CHOICE-LIST-008** `native` Space checks the focused radio or toggles the focused checkbox. Enter does not.
- **BHV-CHOICE-LIST-009** `native` In a checkbox group, Tab moves to each checkbox in turn.

## Focus

- **BHV-CHOICE-LIST-010** `native` Keyboard focus shows the control's own ring. The row itself has no focus look. (DS-A11Y-002)

## State

- **BHV-CHOICE-LIST-011** `native` A checked row has a soft fill and a 2px accent edge.
- **BHV-CHOICE-LIST-012** `native` Neighboring checked rows in a checkbox group join into one block.
- **BHV-CHOICE-LIST-013** `native` An invalid group shows every enabled row in the negative look, and that wins over checked. The row whose control has keyboard focus shows its normal look.
- **BHV-CHOICE-LIST-014** `native` variant="aux" uses the auxiliary fill on hover and when checked.

## Accessibility

- **BHV-CHOICE-LIST-015** `native` Each control is named by its row's label and described by its description. (DS-A11Y-035)
- **BHV-CHOICE-LIST-016** `supply` The group has a name that is read with each option. Wrap the group in a FieldSet with a FieldLegend, or pass aria-labelledby to the group. (DS-A11Y-016)
- **BHV-CHOICE-LIST-017** `differs` An invalid group says so, and its error is read with it. Show the error in text under the group and point the group's aria-describedby at it. (DS-A11Y-031, DS-A11Y-017)
- **BHV-CHOICE-LIST-018** `native` A required radio group says so to a screen reader. A checkbox group has no required prop. Say "Required" in the legend. (DS-A11Y-024)

## Common mistakes

- **BHV-CHOICE-LIST-019** `supply` Do not put a link, button or field in the description. The whole row is a label, so a press on it also checks the row.
- **BHV-CHOICE-LIST-020** `supply` Do not build selectable rows from divs with click handlers. Use these real radios and checkboxes. (DS-A11Y-005)
