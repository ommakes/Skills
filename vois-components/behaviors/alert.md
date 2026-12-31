<!-- GENERATED from behaviors/alert.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Alert behavior

An inline message that stays on the page, next to what it is about.

**Use something else when:**

- Toast: The message reports something that just happened and can go away.
- AlertDialog: The person must answer before going on.
- Field: The message is about one input.

**Basis:** none, checked 2026-12-30. Vois source, styled from the Figma Alert set (node 3603:4785). Checked against the file, and the role and icon rows in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Alert | yes | The tinted box with its icon. |
| AlertTitle | no | A short heading. |
| AlertDescription | yes | The message. |
| AlertAction | no | One trailing control, a text button or an icon button, never both. |

## Interaction

- **BHV-ALERT-004** `native` It stays until the thing it reports changes. It never times out.
- **BHV-ALERT-005** `supply` An alert has at most one trailing control: a text button or an icon button, never both. It uses a soft overlay fill that darkens in light mode and lightens in dark mode, one step stronger on hover and on press. AlertAction takes one element and styles it. An alert that needs a next step is not also dismissible.

## State

- **BHV-ALERT-001** `supply` The tint wraps only the message. The card or section around it keeps its own background. A layout choice the caller makes.
- **BHV-ALERT-006** `native` A message about the whole container can sit flush at its top or bottom edge. A container has at most one.

## Accessibility

- **BHV-ALERT-002** `native` Each status has an icon of its own shape, hidden from screen readers, so color is not the only signal. The text says what is wrong. (DS-COLOR-003)
- **BHV-ALERT-003** `supply` An alert that appears after an action is announced. No role by default. Pass role="alert" for an error, role="status" otherwise.
