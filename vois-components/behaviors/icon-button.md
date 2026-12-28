<!-- GENERATED from behaviors/icon-button.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Icon button behavior

Run an action everyone knows from its icon, such as close, search, add, delete or more, where there is no room for a text label.

**Use something else when:**

- Button: The action is not one everyone knows from an icon, or there is room for a word.
- Toggle or InspectorToggle: The button stays pressed until pressed again.
- DropdownMenu: The button opens a list of actions. Use IconButton as its trigger.

**Basis:** Vois, checked 2026-12-21. Icon button is outside the Notion UI SDK inventory. Behaviors come from the DS-ICON and DS-A11Y rules and the item's own design notes, checked against the Vois source on the checked date. The name and tooltip rows are covered by icon-button.test.mjs (server render). Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| IconButton | yes | A Button with only an icon. label is required: it becomes the accessible name and the tooltip. |
| icon | yes | The glyph, such as a lucide icon. Hidden from screen readers and sized by the Button. |
| Tooltip | no | Built in. Shows the label on hover and focus. tooltip={false} turns it off. |

## Interaction

- **BHV-ICON-BUTTON-001** `native` Pressing it runs the action. Inside a form it never submits the form.
- **BHV-ICON-BUTTON-002** `native` It comes in four sizes, 28, 36 (the default) and 48, each one step up on a coarse pointer, and the circular 56. (DS-ICON-003, DS-COMPONENT-007)
- **BHV-ICON-BUTTON-003** `native` The hit area is at least --hit-area-min, and --hit-area-coarse on a coarse pointer. (DS-A11Y-001)
- **BHV-ICON-BUTTON-004** `native` While loading, it ignores presses at once, and after 400ms a spinner replaces the icon. The name stays the same.

## Keyboard

- **BHV-ICON-BUTTON-005** `native` Enter and Space press it.

## Focus

- **BHV-ICON-BUTTON-006** `native` Focus shows the Button's ring, and the tooltip opens on focus as well as hover. (DS-A11Y-029)

## State

- **BHV-ICON-BUTTON-007** `native` A disabled icon button shows no tooltip. Say why it is disabled in text beside it, not in a tooltip. (DS-A11Y-029)
- **BHV-ICON-BUTTON-008** `native` Turning disabled on and off, as while saving, keeps the same button.
- **BHV-ICON-BUTTON-009** `native` The three standard styles are ghost (default), soft and outline; glass is reserved for media overlays. (DS-ICON-007)

## Accessibility

- **BHV-ICON-BUTTON-010** `native` Its name says what it does, such as "Add to favorites", not what it shows. Write the label as an action. A missing or empty label is logged to the console, not thrown. (DS-ICON-005, DS-A11Y-007)
- **BHV-ICON-BUTTON-011** `native` The tooltip does not repeat the name to a screen reader.
- **BHV-ICON-BUTTON-012** `native` The icon is hidden from screen readers. (DS-A11Y-008)

## Common mistakes

- **BHV-ICON-BUTTON-013** `supply` Do not use Button size="icon" for an icon-only action. Use IconButton, which cannot be left without a name. (DS-ICON-005)
- **BHV-ICON-BUTTON-014** `supply` Do not let the targets of neighboring icon buttons overlap. (DS-ICON-004)
- **BHV-ICON-BUTTON-015** `supply` Do not use an icon only for an action people would have to guess. Use a Button with a word. (DS-ICON-005)
