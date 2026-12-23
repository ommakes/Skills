<!-- GENERATED from behaviors/swatch-picker.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Swatch picker behavior

Pick one color from a fixed set, such as a theme's palette, with an optional None.

**Use something else when:**

- ColorPicker: Any color is allowed, for something the person makes.
- Select: The choices are names, not colors.

**Basis:** radix-ui, checked 2026-12-19. Swatch picker is outside the Notion UI SDK inventory, whose Color Picker page is a free color picker. Behaviors come from the item's own design notes and the DS rules, checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Trigger | yes | A field that shows the chosen swatch, its name and a chevron. |
| Popup | yes | A Radix Popover that holds one radio group. |
| Group heading | no | Names a group of swatches. |
| Swatch | yes | One radio per color, named by its label. |
| None | no | A full-width row for no color, shown when noneLabel is given. |

## Interaction

- **BHV-SWATCH-PICKER-001** `native` Clicking the trigger opens the swatches. Clicking a swatch chooses it and closes the popup.
- **BHV-SWATCH-PICKER-002** `native` Arrow keys move through every swatch in reading order and choose as they go, and the popup stays open.
- **BHV-SWATCH-PICKER-003** `differs` Escape closes the popup and puts back the color that was chosen when it opened. Arrow keys choose, they do not preview. Escape keeps the last swatch reached. Store the value on open and restore it on Escape if that is wrong.

## Keyboard

- **BHV-SWATCH-PICKER-004** `native` Enter chooses the focused swatch and closes the popup.
- **BHV-SWATCH-PICKER-005** `differs` Up and Down move one row in the grid. Up and Down move one swatch, as Right and Left do, not one row.
- **BHV-SWATCH-PICKER-006** `differs` Home and End move to the first and last swatch and choose it. Home and End move focus only. Space or Enter chooses.

## Focus

- **BHV-SWATCH-PICKER-007** `native` Opening the popup puts focus on the chosen swatch, or on the first one when nothing is chosen.
- **BHV-SWATCH-PICKER-008** `native` Closing the popup returns focus to the trigger. (DS-A11Y-036)
- **BHV-SWATCH-PICKER-009** `native` The chosen ring and the focus ring never sit on the same pixels. (DS-A11Y-002)

## State

- **BHV-SWATCH-PICKER-010** `supply` With a name, the chosen value is submitted with the form. SwatchPicker takes no name, and its radio group renders in a portal outside the form, so nothing is submitted. Add a hidden input with the value.
- **BHV-SWATCH-PICKER-011** `native` A disabled picker cannot be opened.
- **BHV-SWATCH-PICKER-012** `native` The value is the swatch's value, or an empty string for None.

## Accessibility

- **BHV-SWATCH-PICKER-013** `native` Each swatch is announced by its color name and its place in the set.
- **BHV-SWATCH-PICKER-014** `native` The chosen color's name shows in the trigger, so nobody has to tell colors apart by hue. (DS-A11Y-017)
- **BHV-SWATCH-PICKER-015** `differs` The trigger is named by a visible label and still announces the chosen color. With aria-label the chosen color's name is not read on the trigger. Name it with FieldLabel or aria-labelledby instead. (DS-A11Y-030)
- **BHV-SWATCH-PICKER-016** `differs` Each swatch's hit area is at least the minimum size. Each swatch is under --hit-area-min (44), and a larger target would overlap its neighbor at this spacing. Use larger swatches or more space on a touch screen. (DS-A11Y-001)
- **BHV-SWATCH-PICKER-017** `differs` A swatch's name shows on hover and on focus. The title tip shows on pointer hover only. A keyboard user reads the name in the trigger, which updates as the arrows choose, and a screen reader hears the aria-label. A Vois Tooltip is not used here, an exception to BHV-TOOLTIP-021: Radix clicks a radio when an arrow key focuses it, which closes the tooltip at once, and a tooltip open on the focused swatch would take the first Escape away from the popup.

## Common mistakes

- **BHV-SWATCH-PICKER-018** `supply` Do not draw a swatch without an edge. A white swatch disappears on a white popup. SwatchPicker adds a 1px --border-overlap edge. Keep it if you restyle the swatches.
- **BHV-SWATCH-PICKER-019** `supply` Do not use it to pick any color. It has no hue control and no hex input.
