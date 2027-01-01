<!-- GENERATED from behaviors/segmented-control.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Segmented control behavior

Switch between 2 to 4 short, mutually exclusive views or modes shown side by side, such as List and Board.

**Use something else when:**

- RadioGroup: The choice is a form value that gets submitted.
- Tabs: Each option shows its own panel of content.
- ToggleGroup: Several options can be on at once, or the last one can be turned off.
- ButtonGroup: The items are actions, not a choice that stays chosen.

**Basis:** radix-ui, checked 2026-12-27. Behaviors come from the Segmented Control page of the Notion UI SDK inventory (2026-11-21), which describes a radio group with a sliding indicator. The Vois item is a Radix ToggleGroup fixed to one choice, so several rows are differs. The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser or with a screen reader. The clipped-reveal change was verified against the component source and in an isolated Chromium fixture with actual Vois styles; the full harness and screen reader review remain pending.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| SegmentedControl (root) | yes | Holds the one value. Renders a radio group with one tab stop. Give it a name with aria-label or aria-labelledby. |
| SegmentedControlItem | yes | One option. Give each a unique value and a short text label. An icon-only item needs an aria-label. |
| SegmentedControlIndicator | no | Notion names it. Vois supplies the indicator automatically: one thumb behind the items slides to the chosen one on pointer selection, with the edge and shadow on it. |

## Interaction

- **BHV-SEGMENTED-CONTROL-001** `native` Choosing an item checks it and unchecks the others. One item is chosen at a time.
- **BHV-SEGMENTED-CONTROL-002** `native` Once an item is chosen, pressing it again keeps it chosen. The control never goes back to no choice.
- **BHV-SEGMENTED-CONTROL-003** `differs` The chosen fill slides to the new item on a pointer press, and the label color fades. Keyboard, app-set and reduced-motion changes swap in place. Default for pointer selection. Keep label and icon positions fixed and use identical typography so the mask can cut through a glyph. Space or Enter, programmatic updates, reduced motion and forced colors swap in place, without a separate text-color tween. A repeat pointer selection starts from the visible indicator, and layout changes or ID-dependent custom labels fall back to the real selected item. No entrance slide. (DS-ANIMATION-003, DS-ANIMATION-004, DS-MOTION-001, DS-MOTION-006)
- **BHV-SEGMENTED-CONTROL-004** `native` An uncontrolled group defaults to its first enabled direct item when no starting value is passed. Prefer explicit defaultValue or value; controlled groups must keep one valid value. Use 2–4 equal-width items and heights 28/36/48. White knob, dark text, Base elevation in both modes.
- **BHV-SEGMENTED-CONTROL-005** `native` A disabled item cannot be focused or chosen, and arrow keys skip it.
- **BHV-SEGMENTED-CONTROL-006** `native` Disabling the whole control disables every item.
- **BHV-SEGMENTED-CONTROL-007** `supply` The control takes part in a form under a name, and a required control blocks submit until a choice is made. There is no hidden input: the value lives in React only. Use RadioGroup for a form choice, or put the value in a hidden input yourself.

## Keyboard

- **BHV-SEGMENTED-CONTROL-008** `native` The control is one tab stop.
- **BHV-SEGMENTED-CONTROL-009** `differs` Tab enters the control on the chosen item. Only the first time. After someone arrows to another item and leaves without choosing, Tab comes back to that item, not the chosen one. Screen readers still say which item is checked.
- **BHV-SEGMENTED-CONTROL-010** `native` Arrow keys move focus to the next or previous item, skip disabled items and wrap at the ends. Left and right flip in right-to-left.
- **BHV-SEGMENTED-CONTROL-011** `differs` Arrow keys check the item they move to, as in a radio group. Here arrow keys only move focus, and Space or Enter chooses, though the items are announced as radios. Keep it: choosing on arrow would switch the view on every key press.
- **BHV-SEGMENTED-CONTROL-012** `native` Home and Page Up move to the first item, End and Page Down to the last.
- **BHV-SEGMENTED-CONTROL-013** `differs` Space chooses the focused item. Enter submits the form. Here Enter chooses the item, like Space. Give the form its own submit button.

## Focus

- **BHV-SEGMENTED-CONTROL-014** `native` The focused item shows a 2px ring. On the chosen item the ring becomes the indicator's edge. (DS-A11Y-002)

## State

- **BHV-SEGMENTED-CONTROL-015** `native` A disabled item that is chosen keeps a 1px edge, so the choice stays visible.
- **BHV-SEGMENTED-CONTROL-016** `native` The control keeps its width when the choice moves.
- **BHV-SEGMENTED-CONTROL-025** `native` The chosen item is a white fill with a soft edge, a small shadow and darker text. With more contrast asked for, the edge is full strength. In light the soft edge is 1.6:1 and the fill 1.1:1, under the 3:1 of DS-A11Y-004. In dark the white fill is 11:1 on the track. Pass treatment="defined" (3.7:1) where people must see the choice by itself, such as a mode that changes what a save does. (DS-A11Y-004)

## Accessibility

- **BHV-SEGMENTED-CONTROL-017** `native` The control is a radio group and each item is a radio that says whether it is checked.
- **BHV-SEGMENTED-CONTROL-018** `supply` The control has a spoken name, from a visible heading or an aria-label. Pass aria-label or aria-labelledby on SegmentedControl.
- **BHV-SEGMENTED-CONTROL-019** `supply` Each item has a text name. An icon-only item has an aria-label. (DS-A11Y-007)
- **BHV-SEGMENTED-CONTROL-020** `differs` Each item's hit area is at least --hit-area-min tall, and --hit-area-coarse on a coarse pointer. Radix has no size rule. vois-segmented-control sets it. (DS-A11Y-001)

## Common mistakes

- **BHV-SEGMENTED-CONTROL-021** `supply` Do not use it for a form choice that is submitted. Use RadioGroup.
- **BHV-SEGMENTED-CONTROL-022** `supply` Do not use it to show panels of content. Use Tabs, which ties each item to its panel.
- **BHV-SEGMENTED-CONTROL-023** `supply` Use 2 to 4 items; avoid long labels. The labels do not wrap.
- **BHV-SEGMENTED-CONTROL-024** `supply` Do not import ToggleGroup or ToggleGroupItem from this item. Those names belong to vois-toggle-group.
