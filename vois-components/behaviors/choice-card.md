<!-- GENERATED from behaviors/choice-card.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Choice card behavior

Pick one or several options shown as tiles, each with a label, a description and an optional body, such as a plan or a delivery speed.

**Use something else when:**

- ChoiceList: The options read better as full-width rows.
- RadioGroup or Checkbox: The options are short and need no description.
- Card with a CardLink: Pressing the card goes somewhere or runs an action instead of choosing.

**Basis:** radix-ui, checked 2026-12-21. Choice card is outside the Notion UI SDK inventory. Behaviors come from the item's own design notes, the Choice list card and the DS rules, checked against the Radix and Vois source on the checked date. Keyboard and form rows are the Choice list's, since the card uses the same groups. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| ChoiceRadioGroup or ChoiceCheckboxGroup | yes | The group, from vois-choice-list. Holds the value, invalid and disabled. |
| ChoiceCardItem | yes | One card: a <label> around the radio or checkbox, with label, an optional description and an optional body. |
| Body | no | children of ChoiceCardItem, shown under the label row. Keep it free of controls. |
| Legend or label | yes | The question the group answers. Wrap the group in a FieldSet with a FieldLegend. |

## Interaction

- **BHV-CHOICE-CARD-001** `native` A press anywhere on the card checks its radio or toggles its checkbox.
- **BHV-CHOICE-CARD-002** `native` One card is chosen in a radio group; several can be in a checkbox group.
- **BHV-CHOICE-CARD-003** `native` Keyboard, form and disabled behavior are the Choice list's. See BHV-CHOICE-LIST-005 to 009.

## Focus

- **BHV-CHOICE-CARD-004** `native` When the control has keyboard focus, the whole card shows a 2px focus edge, and the control keeps its own ring. (DS-A11Y-002)

## State

- **BHV-CHOICE-CARD-005** `native` Hover raises the card a step and darkens its edge. A press takes the shadow away. (DS-ELEVATION-003)
- **BHV-CHOICE-CARD-006** `native` A checked card has a 2px active edge.
- **BHV-CHOICE-CARD-007** `native` An invalid group gives every enabled card a negative edge, 2px when checked. The focus edge replaces it on the card whose control has keyboard focus.
- **BHV-CHOICE-CARD-008** `native` A disabled card keeps its edge and fades its text.
- **BHV-CHOICE-CARD-009** `native` The order that wins is disabled, then focus, then negative, then checked, then hover, then resting.

## Accessibility

- **BHV-CHOICE-CARD-010** `native` Each control is named by its card's label and described by its description. (DS-A11Y-035)
- **BHV-CHOICE-CARD-011** `native` The body is not read as part of the control's name. Put anything a person needs to choose in the description, not only in the body.
- **BHV-CHOICE-CARD-012** `supply` The group has a name that is read with each option. Wrap the group in a FieldSet with a FieldLegend. (DS-A11Y-016)
- **BHV-CHOICE-CARD-013** `native` Checked and invalid are shown by more than color. Show an invalid group's error in text under it. (DS-A11Y-017)

## Common mistakes

- **BHV-CHOICE-CARD-014** `supply` Do not put a link, button or field in the body. The card is a label, so a press on it also checks the card.
- **BHV-CHOICE-CARD-015** `supply` Do not use a choice card to navigate. Use a Card with a CardLink.
