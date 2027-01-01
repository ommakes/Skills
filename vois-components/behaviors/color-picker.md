<!-- GENERATED from behaviors/color-picker.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Color picker behavior

Choose any color, for something a person makes: a brand color in a theme editor, a drawing, a label. ColorField is a field that opens it in a popover.

**Use something else when:**

- SwatchPicker: The choice comes from a fixed set, such as a theme's palette.
- GradientEditor: The fill has more than one color.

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
| Plane | yes | An XYPad: saturation across, brightness up. |
| Hue | yes | A slider over the rainbow. |
| Opacity | no | alpha adds a slider and a percent field. |
| Hex | yes | The color as text. |
| Swatches | no | Saved colors, each with a name. |
| Field | no | ColorField: a swatch and the hex in a 32 tall field. |

## Interaction

- **BHV-COLOR-PICKER-001** `native` The plane, the sliders, the hex and the swatches all change the one color and stay in step.
- **BHV-COLOR-PICKER-002** `native` Going through gray or black keeps the hue, so the sliders do not jump to red.
- **BHV-COLOR-PICKER-003** `native` The hex takes 3, 4, 6 or 8 digits, with or without the #. Other text marks the box invalid, changes nothing and goes when you leave the field. The box has focus while you type, so it shows no red.
- **BHV-COLOR-PICKER-004** `native` onValueChange runs on each step. onValueCommit runs once, at the end of a drag, after a key or when a typed value is applied, which is the moment to save or filter.
- **BHV-COLOR-PICKER-005** `native` ColorField opens the picker in a popover. Escape or a press outside closes it and focus goes back to the field.

## Keyboard

- **BHV-COLOR-PICKER-008** `native` Every part works from the keyboard. The arrow keys move the point on the plane in both directions. (DS-A11Y-023)

## Focus

- **BHV-COLOR-PICKER-009** `native` The thumbs keep a white ring and a dark line, and focus adds the focus ring outside them, so both show on every color in both modes. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-COLOR-PICKER-006** `native` The value is hex text, with two more digits only when the color is not fully opaque.
- **BHV-COLOR-PICKER-007** `native` A disabled picker cannot be focused or changed.
- **BHV-COLOR-PICKER-016** `native` With name, ColorPicker and ColorField post the hex color with a form, and a form reset puts the default back.

## Accessibility

- **BHV-COLOR-PICKER-010** `native` Each slider says its value in words, such as Hue 210°.
- **BHV-COLOR-PICKER-011** `native` The color is written as hex text, so it does not rest on seeing the color. (DS-A11Y-017)
- **BHV-COLOR-PICKER-012** `supply` ColorField has a name that also says the color. The button's text is the hex. Point aria-labelledby at the label and the button itself, and pass panelLabel for the popover. (DS-A11Y-006)
- **BHV-COLOR-PICKER-013** `supply` Text on a color someone picked still has enough contrast. Check it when the color is saved, and offer the nearest color that passes. (DS-A11Y-004)

## Common mistakes

- **BHV-COLOR-PICKER-014** `supply` Do not use it to style the product's own surfaces. Those take a token.
- **BHV-COLOR-PICKER-015** `supply` Do not offer it where a set of swatches would do. Any color means nobody checked the contrast.
