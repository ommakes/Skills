<!-- GENERATED from behaviors/anchor-picker.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Anchor picker behavior

Pick one of nine points on a box, such as a transform origin, an image crop or a badge's corner.

**Use something else when:**

- XYPad: Any point is allowed, not only nine.
- SegmentedControl: There is one axis: start, center, end.

**Basis:** Vois, checked 2026-12-23. Written with the component on the checked date. native means the Vois item, or the browser control inside it, does it. The mouse, keyboard and contrast rows are covered by the browser test named in source. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Box | yes | 72 square, three by three. |
| Point | yes | Nine radios. The chosen one is larger and square, so it does not rest on color alone. |

## Interaction

- **BHV-ANCHOR-PICKER-001** `native` Pressing a point chooses it.

## Keyboard

- **BHV-ANCHOR-PICKER-005** `native` The arrow keys move on the grid and choose as they go. Up and Down change the row. They stop at the edges. (DS-A11Y-023)
- **BHV-ANCHOR-PICKER-012** `native` An onKeyDown on the picker runs before the arrow keys move. preventDefault in it stops the move.

## Focus

- **BHV-ANCHOR-PICKER-006** `native` One tab stop, on the chosen point, with a ring round its cell. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-ANCHOR-PICKER-002** `native` The value is a CSS position, ready for transform-origin, object-position or background-position.
- **BHV-ANCHOR-PICKER-003** `native` With name, the form gets the value.
- **BHV-ANCHOR-PICKER-004** `native` A disabled picker cannot be focused or changed.

## Accessibility

- **BHV-ANCHOR-PICKER-007** `native` Each point has a name in words: Top left, Center, Bottom right. Pass names for another language.
- **BHV-ANCHOR-PICKER-008** `supply` The picker has a name. aria-label or aria-labelledby. (DS-A11Y-006)
- **BHV-ANCHOR-PICKER-009** `native` The chosen point differs by size and shape, not only color. (DS-A11Y-017)
- **BHV-ANCHOR-PICKER-010** `differs` Each cell is 24 square, 32 on a touch screen. 24 is the WCAG 2.5.8 minimum and under the 44 of DS-A11Y-001, because nine 44 cells would not fit a pane. Do not make it smaller. (DS-A11Y-001)

## Common mistakes

- **BHV-ANCHOR-PICKER-011** `supply` Do not use it for a direction. Use an angle field.
