<!-- GENERATED from behaviors/checkbox.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Checkbox behavior

Turn one option on or off, or pick several options from a set.

**Use something else when:**

- Switch: The change takes effect at once, outside a form that is submitted later.
- RadioGroup: Only one option of the set can be chosen.

**Basis:** radix-ui, checked 2026-12-19. Behaviors come from the Checkbox page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Checkbox | yes | A button with the checkbox role. Inside a form, Radix adds a hidden native checkbox. |
| Indicator | yes | Shows the check mark, or a dash when mixed. |
| FieldLabel | yes | The visible text, tied to the checkbox so a click on it toggles. |

## Interaction

- **BHV-CHECKBOX-001** `native` Clicking the checkbox or its label checks or unchecks it. (DS-A11Y-035)
- **BHV-CHECKBOX-002** `native` Pressing a mixed checkbox checks it. Only code puts it back into the mixed state.
- **BHV-CHECKBOX-003** `supply` A parent checkbox is checked when every child is, unchecked when none are, and mixed in between. It changes only enabled children. Radix has no checkbox group. Work out the parent's state from the children, and point it at them with aria-controls.

## Keyboard

- **BHV-CHECKBOX-004** `native` Space checks or unchecks the checkbox, and checks a mixed one.
- **BHV-CHECKBOX-005** `differs` Enter submits its form and does not toggle the checkbox. Enter does nothing on a Radix checkbox: it neither toggles nor submits, and vois-checkbox adds nothing. vois-switch does submit on Enter (BHV-SWITCH-007), so the two differ here.

## Focus

- **BHV-CHECKBOX-011** `native` Keyboard focus shows a ring outside the box. (DS-A11Y-002, DS-A11Y-018)

## State

- **BHV-CHECKBOX-006** `native` A disabled checkbox cannot be focused or changed and is not submitted.
- **BHV-CHECKBOX-007** `supply` A read-only checkbox stays focusable and is submitted, but clicks and Space do not change it. Radix has no read-only mode. Control checked, ignore onCheckedChange and set aria-readonly.
- **BHV-CHECKBOX-008** `native` A checked checkbox submits its value under its name. Unchecked and mixed submit nothing. The default value is on.
- **BHV-CHECKBOX-009** `native` A required checkbox blocks submit until it is checked, and a form reset returns it to its starting state.
- **BHV-CHECKBOX-010** `supply` An invalid checkbox is marked invalid, and its error says so in words. FieldControl sets aria-invalid. The checkbox uses border-negative while retaining its check or dash, and shows only the focus ring while it has keyboard focus; supply visible error text. (DS-A11Y-031, DS-A11Y-017)

## Accessibility

- **BHV-CHECKBOX-012** `differs` The hit area is at least the minimum size and larger on a touch screen. The box is 24px on its own and 18px inside another component. Radix has no size rule. vois-checkbox sets both. In a row, card or list item you build, pass size="compact". A label tied to the checkbox adds area. (DS-A11Y-001, DS-COMPONENT-010)
- **BHV-CHECKBOX-013** `native` The checkbox has the checkbox role, and a mixed one is announced as mixed.
- **BHV-CHECKBOX-014** `supply` A visible label is tied to the checkbox, and a description is read with it. Use Field with orientation horizontal: the Checkbox in FieldControl, then FieldContent with FieldLabel and FieldDescription. (DS-A11Y-035, DS-A11Y-031)
- **BHV-CHECKBOX-015** `supply` A group of checkboxes is named as a whole. Put the group in FieldSet with FieldLegend. (DS-A11Y-016)

## Common mistakes

- **BHV-CHECKBOX-016** `supply` Do not drop the part's props when rendering a custom element. Its role, label and keys go with them.
