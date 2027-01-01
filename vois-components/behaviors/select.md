<!-- GENERATED from behaviors/select.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Select behavior

Choose one value from a short list in a popup. The trigger shows the chosen value.

**Use something else when:**

- Combobox: The list is long, or typing should filter it.
- RadioGroup: There are 2 to 5 options and all of them should stay in view.
- DropdownMenu: The items are actions, not a value.

**Basis:** radix-ui, checked 2026-12-19. Behaviors come from the Select page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser. Multiple selection, search, select all and the bottom sheet from that page have no Radix part and are left out.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Select (root) | yes | Holds the value and the open state. |
| SelectTrigger | yes | The field. It has the combobox role. Name it with a visible label. |
| SelectValue | yes | Shows the chosen item's text, or the placeholder. |
| SelectContent | yes | The popup list. Vois places it below the trigger by default. |
| SelectItem | yes | One per option, each with a unique value. |
| SelectGroup and SelectLabel | no | Name a group of items. |
| SelectSeparator | no | A line between groups. It is not an option. |

## Interaction

- **BHV-SELECT-001** `native` Opening the trigger shows the list. Choosing an item closes it, and the trigger shows that item's text.
- **BHV-SELECT-002** `native` A mouse opens the list on press, so press, drag and release on an item chooses it. Touch and pen open it on a tap.
- **BHV-SELECT-003** `native` With the trigger focused and the list closed, typing chooses the next matching item without opening the list.
- **BHV-SELECT-004** `native` Related items can be grouped under a spoken name, and a separator never becomes an option.
- **BHV-SELECT-005** `native` Pressing outside the open list closes it without activating what is behind it.
- **BHV-SELECT-006** `native` The list opens below the trigger and does not cover it. It flips above when there is no room below. Radix's own default, item-aligned, puts the chosen item over the trigger. Pass position="item-aligned" to get it back.
- **BHV-SELECT-007** `supply` A clear action returns to the placeholder and puts focus back on the trigger. Radix has no clear part. Put a clear button beside the trigger, set the value to undefined, and focus the trigger.

## Keyboard

- **BHV-SELECT-012** `native` Space, Enter, Up and Down open the list from the trigger.
- **BHV-SELECT-013** `native` In the open list, Up and Down move through the items, Home and End go to the first and last, typing moves to a match, and Enter or Space chooses.
- **BHV-SELECT-014** `differs` The arrow keys wrap from the last item to the first, unless wrapping is turned off. Radix stops at either end and has no loop prop. Accept it.
- **BHV-SELECT-015** `native` Escape closes the list and returns focus to the trigger. Tab does nothing while the list is open. (DS-A11Y-036)

## Focus

- **BHV-SELECT-016** `native` The highlighted item scrolls into view as the keyboard moves.

## State

- **BHV-SELECT-008** `native` A placeholder shows while nothing is chosen.
- **BHV-SELECT-009** `native` A disabled select cannot be focused or changed. The arrow keys skip disabled items.
- **BHV-SELECT-010** `supply` A read-only select stays focusable and submits its value, but it cannot be changed. Radix has no read-only mode. Show the value as text, or control the value and ignore changes.
- **BHV-SELECT-011** `native` With a name, the value is submitted with the form. A required select blocks submit until something is chosen, a form reset restores the starting value, and autofill works.
- **BHV-SELECT-017** `native` While the list is open, the rest of the page is hidden from screen readers and does not scroll.

## Accessibility

- **BHV-SELECT-018** `native` The trigger has the combobox role and the popup is a listbox of options.
- **BHV-SELECT-019** `supply` The trigger is named by its visible label. The chosen value shown in the trigger is not its name. Use FieldLabel inside Field with SelectTrigger in FieldControl, or aria-labelledby. Use aria-label only when the design shows no label. (DS-A11Y-030)
- **BHV-SELECT-020** `supply` In a field, the description and the error describe the trigger, and an invalid select is marked invalid. FieldControl puts aria-describedby and aria-invalid on SelectTrigger, and the trigger draws the invalid look while it has no focus and its list is closed. (DS-A11Y-031)

## Common mistakes

- **BHV-SELECT-021** `supply` Do not give an item the value "". It reads as no value, so the placeholder shows.
- **BHV-SELECT-022** `supply` Do not put the clear button inside the trigger. A button cannot hold another button.
- **BHV-SELECT-023** `supply` Do not leave an icon-only item without a spoken label.
