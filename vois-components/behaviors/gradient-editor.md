<!-- GENERATED from behaviors/gradient-editor.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Gradient editor behavior

Edit a CSS gradient: linear, radial or conic, its angle and its color stops. For something a person makes, not the product's own surfaces.

**Use something else when:**

- ColorPicker: The fill is one color.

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
| Type | yes | A segmented control: Linear, Radial, Conic. |
| Angle | no | An AngleField. A radial gradient has none. |
| Line | yes | The gradient drawn left to right, with a handle for each stop. |
| Add and Remove | yes | Two icon buttons after the line. |
| Stop color | yes | A ColorPicker with opacity for the chosen stop. |

## Interaction

- **BHV-GRADIENT-EDITOR-001** `native` Pressing an empty place on the line adds a stop in the color the line has there, so nothing changes until it moves.
- **BHV-GRADIENT-EDITOR-002** `native` Dragging a stop moves it, and it can pass its neighbors.
- **BHV-GRADIENT-EDITOR-003** `native` The Add button puts a stop in the widest gap.
- **BHV-GRADIENT-EDITOR-004** `native` onValueChange runs on each step. onValueCommit runs once, when a change ends, which is the moment to save or filter.

## Keyboard

- **BHV-GRADIENT-EDITOR-007** `native` On a stop, the arrow keys move it, with Shift ten. Delete or Backspace removes it. (DS-A11Y-023)

## Focus

- **BHV-GRADIENT-EDITOR-008** `native` Focusing a stop chooses it. A new stop takes focus, and removing one moves focus to its neighbor.
- **BHV-GRADIENT-EDITOR-009** `native` The ring goes round the stop that has focus. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-GRADIENT-EDITOR-005** `native` A gradient keeps at least two stops, and at most maxStops (8).
- **BHV-GRADIENT-EDITOR-006** `native` gradientToCss gives the CSS image, and only hex colors reach it.

## Accessibility

- **BHV-GRADIENT-EDITOR-010** `native` Each stop says its place, its color and its position: Stop 2 of 3, #da6979, 55%.
- **BHV-GRADIENT-EDITOR-011** `native` Everything the pointer does on the line has a button or a key. (DS-A11Y-023)
- **BHV-GRADIENT-EDITOR-012** `supply` Text over the gradient has enough contrast at its lightest and darkest point. Check both ends, not the average. (DS-A11Y-004)

## Common mistakes

- **BHV-GRADIENT-EDITOR-013** `supply` Do not use it for a surface that has a token.
