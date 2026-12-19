<!-- GENERATED from behaviors/field.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Field behavior

Tie one control to its label, description and error, and mark it required or invalid.

**Use something else when:**

- FieldSet with FieldLegend: A group of related controls, such as a radio group or a set of checkboxes, needs one name.

**Basis:** Vois, checked 2026-12-19. Behaviors come from the Field page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Vois source on the checked date. Not run in a browser or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Field | yes | Wraps one control. Makes the control's id and tracks whether it is invalid or required. |
| FieldLabel | yes | Names the control. It gets htmlFor from the Field. |
| FieldControl | no | Puts the id and the ARIA attributes on its one child. |
| FieldDescription | no | A description under the label, or helper text under the control. |
| FieldError | no | The error message. It renders only when there is one. |
| FieldSet and FieldLegend | no | A native fieldset and legend for a group of controls. |
| FieldGroup | no | Stacks fields. It has no role. |
| FieldContent | no | Holds the label and description beside a checkbox or switch. |

## Interaction

- **BHV-FIELD-001** `native` Pressing the label focuses the control. Pressing the label of a checkbox or switch toggles it. (DS-A11Y-006, DS-A11Y-035)
- **BHV-FIELD-002** `native` Double-clicking the label does not select its text.
- **BHV-FIELD-003** `supply` A radio group takes its name from the field's label, and each radio keeps a label of its own. FieldLabel points at one id. Name a RadioGroup with FieldSet and FieldLegend instead. (DS-A11Y-016)
- **BHV-FIELD-004** `native` A field set groups related fields under a legend, which names the group. (DS-A11Y-016)
- **BHV-FIELD-005** `supply` A description placed directly in a field set describes the whole group. FieldDescription links itself only inside a Field. In a FieldSet, set aria-describedby on the fieldset yourself.

## State

- **BHV-FIELD-006** `native` The description and the error describe the control, descriptions first and the error last. (DS-A11Y-031)
- **BHV-FIELD-007** `native` While the field is invalid the control is marked invalid, whether the error comes from a check, the server or a form library. (DS-A11Y-031)
- **BHV-FIELD-008** `supply` An error shows after a submit attempt and updates as the value changes, and the first invalid control takes focus. Field shows what it is given. The form decides when to check and moves focus (vois-fields).
- **BHV-FIELD-009** `native` Several messages show as a list, without repeats.
- **BHV-FIELD-010** `native` Marking the field required shows the required mark after the label and marks the control required. It does not set the native required attribute, so the browser's own check does not run. Check in the form.
- **BHV-FIELD-011** `native` Disabling a field set disables every control in it and leaves their values out of submit.
- **BHV-FIELD-012** `supply` Disabling a field disables its control and shows its label and text as disabled. Field has no disabled prop. Disable the control and dim the label yourself.
- **BHV-FIELD-013** `supply` A form reset restores the control's default and hides the errors. Field holds no value. The form clears its errors on reset.
- **BHV-FIELD-014** `native` A rejected submit shakes the first invalid control once. Typing stops it, and reduced motion, disabled and read-only skip it. (DS-ANIMATION-010, DS-ANIMATION-004)

## Accessibility

- **BHV-FIELD-015** `native` The error is announced once when it appears, and again when the control gets focus. (DS-A11Y-009)
- **BHV-FIELD-016** `differs` Help that a person needs is on the page, not only in a tooltip. A tooltip never opens on a touch screen, and the 24 target is under --hit-area-min. Put needed help in description instead. (DS-A11Y-029, DS-A11Y-001)
- **BHV-FIELD-017** `decide` A field adds no unnamed group around its one control. Field's root has role group and no name, as shadcn's does. Most screen readers skip an unnamed group. Decide whether to keep the role.

## Common mistakes

- **BHV-FIELD-018** `supply` Do not put anything before the legend in a field set.
- **BHV-FIELD-019** `supply` Do not put more than one control in a Field. The label and the error point at one id.
- **BHV-FIELD-020** `supply` Do not check on each keystroke before the first error shows. The alert repeats while the person types.
