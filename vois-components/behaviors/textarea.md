<!-- GENERATED from behaviors/textarea.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Textarea behavior

Take free text over more than one line, such as notes, a description or feedback.

**Use something else when:**

- Input: The answer fits on one line, such as a name or a title.
- A rich text editor: People need bold, lists or links in what they type.

**Basis:** native textarea, checked 2026-12-21. Behaviors come from the Textarea page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Vois source on the checked date. Native rows rest on standard browser behavior of the textarea it renders. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Textarea | yes | One native <textarea>. Takes rows, placeholder, maxLength and the other native attributes. size is default or native. |
| Field | no | Not part of the textarea. Wrap it in a Field for the label, the description, the error and the ids that tie them to it. |

## Interaction

- **BHV-TEXTAREA-001** `native` Clicking the field focuses it, typing enters text, and Enter starts a new line.
- **BHV-TEXTAREA-002** `native` The field grows with its text from 3 lines up to 12, then scrolls inside. Change the counts with a class, such as [--textarea-max-lines:8]. (DS-LAYOUT-FIELD-001, DS-LAYOUT-FIELD-003)
- **BHV-TEXTAREA-003** `native` In browsers without field-sizing, the field starts at its rows and the user can drag it taller. (DS-LAYOUT-FIELD-004)
- **BHV-TEXTAREA-004** `native` maxLength stops the field taking more text at the limit.
- **BHV-TEXTAREA-005** `supply` A character count shows how much is left. Derive it from the value and show it in a FieldDescription, so it is tied to the field. Announce it only near the limit.
- **BHV-TEXTAREA-006** `native` The value submits with its form under its name, and required blocks an empty submit.
- **BHV-TEXTAREA-007** `supply` A shortcut sends the message: Command or Control with Enter, or Enter with Shift and Enter for a new line. There is none. Enter always starts a new line. If you add one, do not submit while an input method is composing (event.isComposing).

## Keyboard

- **BHV-TEXTAREA-008** `native` Enter starts a new line.

## Focus

- **BHV-TEXTAREA-009** `native` Clicking the field's label focuses the textarea. (DS-A11Y-006)
- **BHV-TEXTAREA-010** `native` The focused field shows the field focus ring outside its edge, and the 1px edge takes the active color. (DS-A11Y-018)

## State

- **BHV-TEXTAREA-011** `native` A disabled textarea keeps its value, cannot be edited, is skipped by Tab and is left out of the submitted values.
- **BHV-TEXTAREA-012** `native` A read-only textarea shows its value as plain text, with no box.
- **BHV-TEXTAREA-013** `native` A field marked invalid shows the error look, except while it has focus. Then it shows the focus look only. (DS-A11Y-031)
- **BHV-TEXTAREA-014** `native` A value filled in for the user shows the prefill look.

## Accessibility

- **BHV-TEXTAREA-015** `supply` It has a visible label, and its description and error are read with it. Put it in a Field with FieldLabel, FieldDescription and FieldError, which add the id, aria-describedby and aria-invalid. (DS-A11Y-006, DS-A11Y-031)

## Common mistakes

- **BHV-TEXTAREA-016** `supply` Do not autosize it with JavaScript (scrollHeight, a ResizeObserver or a library). field-sizing does it. (DS-LAYOUT-FIELD-001)
- **BHV-TEXTAREA-017** `supply` Do not use the placeholder as the label or the instructions. (DS-A11Y-006)
