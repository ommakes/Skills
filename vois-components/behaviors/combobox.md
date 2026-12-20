<!-- GENERATED from behaviors/combobox.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Combobox behavior

Search a list of options and choose one or several values.

**Use something else when:**

- Select: The list is short enough to scan without searching, about ten options or fewer.
- Autocomplete: The value is the text itself, such as a search box, an address or a free-form field where anything typed is valid and suggestions only help fill it in.

**Basis:** cmdk, inside the Radix Popover (through vois-command and vois-popover), checked 2026-12-19. Rewritten for the built vois-combobox. It follows the shadcn/ui combobox recipe (a button that opens a Popover with a Command inside), not the Base UI combobox the earlier draft described, so it adds no library. Chips, a clear button, a create option, select-all and server results are not built, and those rows say you supply them. registry/scripts/combobox.test.mjs checks rows 001, 005, 009, 018, 019, 022 and 028 by id, and its screen reader tests check row 034. Its browser tests run only where Chromium is installed; they passed in the public Skills CI on 2026-12-20.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Combobox | yes | The whole component. Takes the options, the value and the open state as props. |
| Trigger (combobox-trigger) | yes | A button with the combobox role and the Vois Input look. It shows the chosen label, or the placeholder. Its label names it. |
| Popup (combobox-content) | yes | A Vois Popover with no tail, as wide as the trigger. |
| Search field | yes | The Vois CommandInput. searchLabel names it and is its placeholder. |
| List and options | yes | The Vois CommandList, with one CommandItem per option. Options with a group are listed under its heading. |
| Empty message | no | emptyText, shown when nothing matches. |
| Hidden native select | yes | Submits the value with the form, checks required and follows a form reset. Visually hidden and out of the tab order. |

## Interaction

- **BHV-COMBOBOX-001** `native` Typing in the search field filters the options. Choosing one shows its label on the trigger.
- **BHV-COMBOBOX-002** `native` Closing the list without choosing leaves the value as it was. The form submits the value, not the typed text.
- **BHV-COMBOBOX-003** `supply` A clear button can clear the selection, keep focus on the combobox, and show only while there is a value. Not built in vois-combobox yet. In single mode, add a button beside the trigger that sets the value to null.
- **BHV-COMBOBOX-004** `native` Deleting the search text never clears the value. The search and the value are separate.
- **BHV-COMBOBOX-005** `native` Matching ignores case and accents. Each label keeps its original spelling. Matching letters are not marked in the results yet.
- **BHV-COMBOBOX-006** `native` Groups disappear when filtering leaves them empty.
- **BHV-COMBOBOX-007** `unchecked` When the options change while the list is open, the selection and highlight stay with their items. Removing the highlighted item clears the highlight.
- **BHV-COMBOBOX-008** `decide` With no text typed, the list can show suggestions such as recent items. Typing switches to searching the full collection. Which suggestions to show is a product choice.
- **BHV-COMBOBOX-009** `native` In multiple mode, choosing an option toggles it, keeps the list open and clears the search. Each chosen option shows a check and reports that it is checked. Chips with their own remove buttons are not built yet.
- **BHV-COMBOBOX-010** `supply` A select-all option can toggle every matching enabled option, with a mixed state while only some are chosen. Not built in vois-combobox.
- **BHV-COMBOBOX-011** `native` The trigger shows the chosen labels joined by commas on one line, cut with an ellipsis when they don't fit.
- **BHV-COMBOBOX-012** `decide` Once a maximum number of selections is reached, the other options become unavailable until one is removed. The maximum is a product choice.
- **BHV-COMBOBOX-013** `supply` A create option can appear when the typed text matches no label, and add the new item before choosing it. Not built in vois-combobox.
- **BHV-COMBOBOX-014** `native` Typed text never becomes the value. Only an option can be chosen. Use Autocomplete when free text should be the normal path.
- **BHV-COMBOBOX-015** `native` The search field lives inside the popup, behind a button that shows the current value. Choosing in single mode, Escape and Tab close the popup and return focus to that button.
- **BHV-COMBOBOX-016** `supply` Scrolling or moving the highlight to the last option loads another page of results, once per page and not while a page is already loading.
- **BHV-COMBOBOX-017** `supply` On small touch screens the list can open as a sheet with the search field in its header. Choosing an item closes it unless several values are allowed. Swiping down closes it. (DS-RESPONSIVE-008)

## Keyboard

- **BHV-COMBOBOX-018** `native` Down Arrow and Up Arrow open the list from the trigger. In the list they move through the matches, and Enter chooses. The first match is highlighted while typing, so Enter chooses it at once.
- **BHV-COMBOBOX-019** `native` Keyboard navigation skips disabled options. A disabled option cannot be chosen.
- **BHV-COMBOBOX-020** `supply` Backspace in an empty search can remove the last chosen value, and arrow keys can move between chips. Not built: vois-combobox has no chips yet.
- **BHV-COMBOBOX-021** `native` Focus leaving the popup closes it. Tab closes it and puts focus back on the button, so the next Tab moves on in the page's order.

## Focus

- **BHV-COMBOBOX-022** `native` A disabled combobox cannot be focused or changed and submits nothing.
- **BHV-COMBOBOX-023** `supply` A read-only combobox can stay focusable and submit its value without opening. vois-combobox has no read-only mode yet.

## State

- **BHV-COMBOBOX-024** `supply` While a new option is saving, it can report that it is busy and unavailable, and a failed save can make its error available. Not built: vois-combobox has no create option.
- **BHV-COMBOBOX-025** `supply` While server results load, the list reports that it is busy, and the result count is announced once typing pauses. Not built: vois-combobox filters the options it is given. Loading from a server is yours to add.
- **BHV-COMBOBOX-026** `native` The value and whether the popup is open are separate pieces of state, each with a controlled prop, so a change can be refused and the current value stays. The search text is internal and has no prop.
- **BHV-COMBOBOX-027** `native` The page stays usable while the list is open. A press outside closes it.
- **BHV-COMBOBOX-028** `native` The form submits the selected value, or one entry per value in multiple mode. Required blocks an empty submission. A form reset brings back the starting value.

## Accessibility

- **BHV-COMBOBOX-029** `native` In a field, the field supplies the input's accessible name, description and error. Submitting a required field without a selection marks the input invalid. The invalid look comes from Field's invalid prop or a FieldError, not from the combobox on its own. (DS-A11Y-030)
- **BHV-COMBOBOX-030** `supply` Decorative icons stay out of accessible names, filtering and match marks. An icon-only option still needs an accessible name. (DS-A11Y-007, DS-A11Y-008)
- **BHV-COMBOBOX-031** `supply` When only a few rows render from a very long list, each rendered item still carries its position in the full list for screen readers.
- **BHV-COMBOBOX-034** `native` In single mode the chosen option starts highlighted and scrolled into view, and a screen reader hears it first with its chosen state.

## Common mistakes

- **BHV-COMBOBOX-032** `supply` Do not leave an icon-only option without an accessible name. (DS-A11Y-007)
- **BHV-COMBOBOX-033** `supply` When virtualizing a long list, do not let the real row height drift from the virtualizer's measurement. Use the scroller's visible height when revealing a row.
