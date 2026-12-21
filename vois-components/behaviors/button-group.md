<!-- GENERATED from behaviors/button-group.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Button group behavior

Join a few related actions into one control, such as Previous and Next, or a split button with its menu.

**Use something else when:**

- SegmentedControl: The buttons choose one view or mode that stays chosen.
- ToggleGroup: Each button turns a setting on or off.
- A toolbar: There are many controls in a row and arrow keys should move between them.

**Basis:** Vois, checked 2026-12-21. Button group is outside the Notion UI SDK inventory, whose Toolbar page is a different control. Behaviors come from the item's own design notes and the DS rules, checked against the Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| ButtonGroup | yes | The row (or column). Holds Vois Buttons, outline or secondary. orientation is horizontal or vertical. |
| Button | yes | Each action. The group joins the edges and does not restyle the colors. |
| ButtonGroupText | no | A label segment, such as a count or a unit, with the Button's edge. |
| ButtonGroupSeparator | no | A 1px line between two parts of one control, such as a split button and its menu trigger. |

## Interaction

- **BHV-BUTTON-GROUP-001** `native` Each button runs its own action.

## Keyboard

- **BHV-BUTTON-GROUP-002** `native` Tab moves to each button in turn. Arrow keys do nothing. That is right for a few actions. For a long row of controls, use a toolbar with arrow keys.

## Focus

- **BHV-BUTTON-GROUP-003** `native` The focused button sits above its neighbors, and its ring is drawn inside it so no neighbor covers it. (DS-A11Y-018)

## State

- **BHV-BUTTON-GROUP-004** `native` The buttons share edges: one line between neighbors, rounded corners only at the two ends.
- **BHV-BUTTON-GROUP-005** `native` Hover, press, disabled and the colors come from each Button's variant.
- **BHV-BUTTON-GROUP-006** `native` orientation="vertical" stacks the buttons and joins the top and bottom edges.

## Accessibility

- **BHV-BUTTON-GROUP-007** `supply` The group has a spoken name. It is role=group with no name. Pass aria-label, or aria-labelledby pointing at the text that names it.
- **BHV-BUTTON-GROUP-008** `native` A separator between parts is announced as a separator and is not a tab stop.
- **BHV-BUTTON-GROUP-009** `native` ButtonGroupText is read in order, as plain text. It is not tied to the buttons. If it names the group, point the group's aria-labelledby at it.
- **BHV-BUTTON-GROUP-010** `supply` Each icon-only button has a name. Use IconButton inside the group. (DS-ICON-005)

## Common mistakes

- **BHV-BUTTON-GROUP-011** `supply` Do not use it to switch views or modes. Use SegmentedControl.
- **BHV-BUTTON-GROUP-012** `supply` Do not mix button sizes in one group. Every button and text segment has the same height. (DS-COMPONENT-007)
- **BHV-BUTTON-GROUP-013** `supply` Do not put a child with no border in the group. The 1px overlap would cut into it.
