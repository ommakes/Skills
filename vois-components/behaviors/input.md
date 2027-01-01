<!-- GENERATED from behaviors/input.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Input behavior

A single line field for a value the person types, such as a name, an email or a policy number.

**Use something else when:**

- Textarea: The answer can run over one line.
- InputOTP: The value is a short one time code.
- Select or Combobox: The value must come from a known list.

**Basis:** native input, checked 2026-12-05. Read against the Vois source. Native rows rest on standard browser behavior of the input it renders and were not tested in a browser for this card.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Field | yes | Wraps one control and wires ids, invalid state and the error shake. |
| FieldLabel | yes | The visible name. |
| FieldControl | no | Puts the id and ARIA attributes on the input. |
| Input | yes | The native input. |
| FieldDescription | no | Description or helper text. |
| FieldError | no | The error message. Renders only when there is one. |

## Interaction

- **BHV-INPUT-001** `native` Typing, selection, copy, cut and paste work as in any text box.
- **BHV-INPUT-002** `native` Undo and redo work with the usual shortcuts. Rewriting the value in code, such as formatting on each keystroke, can break the undo history. Format on blur.
- **BHV-INPUT-003** `supply` Autofill and paste are allowed, and the value is cleaned after it arrives. Set autocomplete, type and inputmode for the kind of field (vois-fields field table, FIELD-PASTE).

## Keyboard

- **BHV-INPUT-004** `native` Enter submits the form when the form has a submit button, or when this is its only text field.

## Focus

- **BHV-INPUT-005** `native` Keyboard and pointer focus show the focus ring outside the edge, the 1px edge takes the active color, and the size does not change. (DS-A11Y-002, DS-A11Y-003, DS-A11Y-018)
- **BHV-INPUT-006** `supply` After a rejected submit, focus moves to the first invalid field. Neither Input nor Field moves focus. The form does it (FIELD-TIMING-SUBMIT). (DS-ANIMATION-010)

## State

- **BHV-INPUT-007** `supply` No error shows while the user types the first time. A local check runs on blur and again on submit. vois-fields owns the timing (FIELD-CHECK-BLUR, FIELD-INCOMPLETE).
- **BHV-INPUT-008** `supply` Once an error shows, the value is checked on each keystroke. The error stays until the value is fixed and has no timed revert. A server rejection cannot be checked locally. Do not call the server per keystroke; clear that error when the value changes and check again on submit. (DS-ANIMATION-010)
- **BHV-INPUT-009** `supply` A rejected submit shakes the first invalid field once. Blur and typing never shake it. With vois-field, bump errorMotionEvent on that Field only. It handles replay, reduced motion, disabled and read-only. Inside an InputGroup the whole group moves. (DS-ANIMATION-010, DS-ANIMATION-003, DS-ANIMATION-004)
- **BHV-INPUT-010** `native` Disabled blocks focus, changes and submission. Read-only keeps focus and submits the value but blocks changes, and shows it as plain text. The browser gives the behavior and vois-input draws both looks.
- **BHV-INPUT-011** `native` A value filled in for the user is marked as prefilled and stays editable. Pass prefill. An error look wins over the prefill look, and focus wins over both. vois-fields owns the prefill rules.
- **BHV-INPUT-018** `native` An empty field uses the recessed fill; in use it has the active edge and a stronger fill; filled fields retain the functional resting edge. A text field with no placeholder gets a blank one, because CSS reads a value from the placeholder not showing. A date, time or file input stays soft gray.

## Accessibility

- **BHV-INPUT-012** `supply` The field is named by a visible label that stays visible. A placeholder is not a label. Use FieldLabel inside Field, with the input in FieldControl. Use the functional border-interactive boundary on every input; a visible label does not substitute for contrast. (DS-A11Y-006, DS-A11Y-004)
- **BHV-INPUT-013** `supply` Helper and error text are linked with aria-describedby, and a failed field sets aria-invalid. FieldControl wires both. Without it, pass them yourself. (DS-A11Y-031)
- **BHV-INPUT-014** `supply` The error is announced when it appears, and says what is wrong in words, not by color alone. FieldError uses role=alert. righter owns the wording. (DS-A11Y-009, DS-A11Y-017)

## Common mistakes

- **BHV-INPUT-015** `supply` Do not remount the input to replay the shake. Focus and the caret are lost. (DS-ANIMATION-010)
- **BHV-INPUT-016** `supply` Do not shake several fields, or the whole form, for one rejected submit. (DS-ANIMATION-010)
- **BHV-INPUT-017** `supply` Do not use type number for a code, an ID or a phone number. Use type text with the right inputmode (FIELD-TEXT-CODES).
