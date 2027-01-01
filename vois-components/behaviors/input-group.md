<!-- GENERATED from behaviors/input-group.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Input group behavior

Put an icon, a prefix, a unit or a button inside the same box as an input, such as a search field, a password field or a URL with https:// in front.

**Use something else when:**

- Input: The field needs nothing inside its box.
- Combobox: Typing filters a list of choices.
- A specialized input: The field is only a typed value (email, phone, URL). Wrap it in an InputGroup only if it also needs an icon or a button.

**Basis:** Vois, checked 2026-12-21. Input group is outside the Notion UI SDK inventory; its Password Input page informs the password rows. Behaviors come from the item's own design notes and the DS rules, checked against the Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| InputGroup | yes | The box. It looks like an Input and shows the input's states. size is default, native or compact; shape="pill" is the search field. |
| InputGroupInput | yes | The native input inside. Takes prefill like the Input. |
| InputGroupAddon | no | An icon or text at inline-start or inline-end. |
| InputGroupText | no | Text inside the box, such as a unit. segment makes it the full-height prefix, as "https://". |
| InputGroupButton | no | A small button inside the box. size="segment" is the full-height button at the end. |
| InputGroupPasswordToggle | no | The show and hide password button. |

## Interaction

- **BHV-INPUT-GROUP-001** `native` Typing, selection, paste and autofill work as in any text box.
- **BHV-INPUT-GROUP-002** `differs` A click anywhere in the box focuses the input. The input fills the rest of the box, so most clicks reach it. A click on an icon or the side padding does nothing.
- **BHV-INPUT-GROUP-003** `native` A button inside the box never submits the form.
- **BHV-INPUT-GROUP-004** `native` The password toggle shows and hides the password, and its name says what it will do next. Switch the same InputGroupInput between type password and text. Do not swap in a new input: the caret and the typed value would be lost.
- **BHV-INPUT-GROUP-005** `supply` A clear button empties the field and puts focus back in it. Use InputGroupButton with InputGroupClearIcon and an aria-label such as "Clear search". Clear the value and focus the input in its onClick.

## Keyboard

- **BHV-INPUT-GROUP-006** `native` Tab moves to the input, then to each button in the box. Icons and text are skipped.

## Focus

- **BHV-INPUT-GROUP-007** `native` The box shows the focus ring and the active edge while its input has focus. A focused button draws its own ring instead. (DS-A11Y-018)

## State

- **BHV-INPUT-GROUP-008** `native` Error, disabled and prefill on the input show on the whole box, in the Input's order: disabled, then focus, then error, then prefill, then hover. Error and focus never show together: the red comes back when focus leaves.
- **BHV-INPUT-GROUP-009** `native` Icons in the box follow its state: primary on hover and focus, negative on error while the input has no focus, faded when disabled.
- **BHV-INPUT-GROUP-010** `native` The box is 36 tall, 48 in the native size and 32 when compact in a table or dense row. (DS-COMPONENT-007)

## Accessibility

- **BHV-INPUT-GROUP-011** `supply` The input has a label tied to it. InputGroupInput is a plain input. Put it in a Field (FieldControl around it) or give it aria-label. (DS-A11Y-006, DS-A11Y-031)
- **BHV-INPUT-GROUP-012** `differs` The box is not announced as an extra unnamed group. Some screen readers say "group" before the field. Pass aria-labelledby pointing at the field's label, or role="presentation" when the box only decorates one input.
- **BHV-INPUT-GROUP-013** `native` Icons are hidden from screen readers. Hide icons you pass in yourself. (DS-A11Y-008)
- **BHV-INPUT-GROUP-014** `supply` Each icon-only button in the box has a name. InputGroupButton does not require one, unlike IconButton. Pass aria-label. (DS-A11Y-007)
- **BHV-INPUT-GROUP-015** `native` The password toggle has no pressed state, so it is not read as "Hide password, pressed".
- **BHV-INPUT-GROUP-016** `native` Buttons in the box have a hit area of at least --hit-area-min, and --hit-area-coarse on a coarse pointer. (DS-A11Y-001)

## Common mistakes

- **BHV-INPUT-GROUP-017** `supply` Do not place an icon over an Input with absolute positioning. Use InputGroup.
- **BHV-INPUT-GROUP-018** `supply` Do not put the only label in the placeholder or in an icon. (DS-A11Y-006)
