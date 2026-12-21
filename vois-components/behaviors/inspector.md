<!-- GENERATED from behaviors/inspector.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Inspector behavior

Edit the selected thing's properties in a pane: collapsible sections of label and control rows, where every edit applies at once.

**Use something else when:**

- A form with a Save button: Edits must be reviewed and saved together.
- Dialog: The settings are edited once and then closed.
- Accordion: The sections are content to read, not controls.

**Basis:** radix-ui, checked 2026-12-21. Inspector is outside the Notion UI SDK inventory. Behaviors come from vois-components JOB-SECONDARY-CONTENT, the item's own design notes and the DS rules, checked against the Radix and Vois source on the checked date. Section rows build on the Collapsible card. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| InspectorSection | yes | One section, a Collapsible, open by default. |
| InspectorSectionTrigger | yes | A heading (h3 by default) around a full-width button with the section title and a chevron. |
| InspectorSectionContent | yes | The rows of the section. |
| InspectorRow | yes | A label and a control on one line (label one part, control two). stacked puts the label above. |
| InspectorLabel | yes | A <label>. Point htmlFor at the control, or give it an id for aria-labelledby. |
| InspectorControlGroup | no | Two or more controls that edit one property, such as a fill and its opacity. |
| InspectorToggle | no | A 32 square icon toggle that stays pressed, such as "edit each side". |

## Interaction

- **BHV-INSPECTOR-001** `native` Pressing a section's title opens or closes it. Sections start open.
- **BHV-INSPECTOR-002** `supply` Every edit applies at once. There is no Save button in the rows. Write each change through as it happens. If edits need confirming (publish, copy), put that one action in the PanelFooter.
- **BHV-INSPECTOR-003** `native` Pressing an InspectorToggle turns it on until pressed again, and it never submits a form.
- **BHV-INSPECTOR-004** `supply` Controls in the pane are the dense size, 32 tall. Use size="compact" on Select and Input, and the 32 StepSlider and SwatchPicker. InspectorToggle is 32 already. (DS-COMPONENT-007)
- **BHV-INSPECTOR-005** `native` Each toggle and section title has a hit area of at least --hit-area-min. On a coarse pointer the toggle's hit area stays 44, not 48. (DS-A11Y-001)

## Keyboard

- **BHV-INSPECTOR-006** `native` Tab moves through section titles and controls in order. Enter or Space opens or closes a section and presses a toggle.

## Focus

- **BHV-INSPECTOR-007** `native` Focus rings at the edge of a row are not cut off by the section's clip.
- **BHV-INSPECTOR-008** `native` A section title shows its ring inside the row; a toggle shows the field ring outside its edge. (DS-A11Y-018)

## State

- **BHV-INSPECTOR-009** `native` A toggle that is on has a pressed fill. A disabled toggle that is on keeps a 1px edge, so the setting stays visible.
- **BHV-INSPECTOR-010** `native` The chevron turns when a section closes, and under reduced motion it turns at once. (DS-ANIMATION-004)
- **BHV-INSPECTOR-011** `native` Every control in the pane starts on the same line.
- **BHV-INSPECTOR-012** `differs` A closed section drops what is inside it. Values must live in the selected item's state, not in the controls. That is true of an inspector anyway.

## Accessibility

- **BHV-INSPECTOR-013** `native` Each section title is a heading, so a screen reader can jump between sections. Pick level so it sits under the PanelTitle (h2). (DS-A11Y-015)
- **BHV-INSPECTOR-014** `supply` Each control is named by its row's label. Point InspectorLabel's htmlFor at the control's id. For a control that is not labelable, give the label an id and the control aria-labelledby. (DS-A11Y-006)
- **BHV-INSPECTOR-015** `supply` A control group is named for the property it edits. InspectorControlGroup is role=group with no name. Point its aria-labelledby at the row's label.
- **BHV-INSPECTOR-016** `supply` An icon toggle has a name, and says what it shows when it reveals more rows. Pass aria-label. If it shows more rows (individual sides), also pass aria-expanded and aria-controls. (DS-A11Y-007)

## Common mistakes

- **BHV-INSPECTOR-017** `supply` Do not put a Save button in each row.
- **BHV-INSPECTOR-018** `supply` Do not use full-height 36 fields in the pane. Use the compact size. (DS-COMPONENT-007)
