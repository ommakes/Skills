<!-- GENERATED from behaviors/command.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Command behavior

Search a list of commands and run one, from the keyboard or the pointer. Inside a Dialog it is a command palette.

**Use something else when:**

- Combobox: The person picks a value for a field, not an action to run.
- DropdownMenu: There are a few actions and no search.
- Select: The person chooses from a short list without typing.

**Basis:** cmdk, checked 2026-12-19. Behaviors come from the Command page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the cmdk and Vois source on the checked date. Not run in a browser. The library is not Radix.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Command (root) | yes | Holds the search text and the highlighted item. |
| CommandInput | yes | The search field, with the combobox role. Keyboard focus stays here. |
| CommandList | yes | The listbox. Up to 320 tall, and it scrolls inside. |
| CommandItem | yes | One command, with a unique value. |
| CommandGroup | no | Names related commands. |
| CommandEmpty | no | Shows when nothing matches. |
| CommandSeparator | no | A line between groups, hidden while the person searches. |
| CommandShortcut | no | Shows a command's keys. It does not bind them. |
| CommandDialog | no | Command inside a Dialog, with a hidden title that also names the search field. |

## Interaction

- **BHV-COMMAND-001** `native` Typing filters the commands and highlights the best match. Groups and separators that the search leaves empty disappear.
- **BHV-COMMAND-002** `native` Choosing a command runs it. Moving the highlight alone runs nothing.
- **BHV-COMMAND-003** `native` The first available command is highlighted by default.
- **BHV-COMMAND-004** `native` Hidden search terms can find a command without changing its label.
- **BHV-COMMAND-005** `differs` Commands written in the markup keep their order while the person searches, even when the best match is highlighted. cmdk sorts matches by score. Pass shouldFilter={false} and filter yourself to keep your order.
- **BHV-COMMAND-006** `supply` When commands come from a server, the search waits for typing to pause, stale results are dropped, and the list reports that it is busy. Pass shouldFilter={false}, wait for the pause and drop stale replies yourself, and show the cmdk Loading part.
- **BHV-COMMAND-007** `supply` A command's keyboard shortcut runs it, even when the search hides it. CommandShortcut only shows the keys. Bind them yourself.
- **BHV-COMMAND-008** `supply` A command that opens more choices switches the list to that page, and opened pages are kept as a stack. cmdk has no pages. Keep a stack in state and render the top page's items.
- **BHV-COMMAND-009** `supply` In a dialog, running a command closes the palette and returns focus to what opened it. CommandDialog does not close on select. Call onOpenChange(false) in onSelect; the Dialog returns focus. (DS-A11Y-021)

## Keyboard

- **BHV-COMMAND-010** `differs` Up and Down move the highlight and wrap around at the ends, unless wrapping is turned off. vois-command wraps, as the DropdownMenu and the Menubar's menus do. The Combobox is built on Command, so it wraps too. Pass loop={false} to stop at the ends.
- **BHV-COMMAND-011** `native` Home and End move to the first and last command, and Enter runs the highlighted one.
- **BHV-COMMAND-012** `native` Control with N, J, P or K also moves the highlight, and Alt with an arrow jumps between groups.
- **BHV-COMMAND-013** `differs` Escape clears the search first, then goes back a page, and only then closes a palette. vois-command clears the search on the first Escape and closes the palette on the next. It has no pages, so there is no going back a page: build that yourself if you add pages. A Command in a Popover, as in the Combobox, closes on the first Escape. A controlled CommandInput clears through onValueChange(""), so pass onValueChange with value.
- **BHV-COMMAND-014** `native` Keys pressed while an input method is composing text are left alone.

## Focus

- **BHV-COMMAND-015** `native` Focus stays in the search field, which points to the highlighted command.
- **BHV-COMMAND-016** `native` Keyboard movement scrolls the highlighted command into view.
- **BHV-COMMAND-017** `native` While the search field has keyboard focus, the highlighted command shows a ring as well as its fill. (DS-A11Y-002)

## State

- **BHV-COMMAND-021** `supply` While results load, the list is marked busy, and the number of results can be announced once typing pauses. cmdk's Loading part has the progressbar role. Announce the count in a polite live region yourself.

## Accessibility

- **BHV-COMMAND-018** `native` The search field has the combobox role and controls a listbox of options that is always shown.
- **BHV-COMMAND-019** `native` The search field has an accessible name. A Command on its own needs label, or the field falls back to its placeholder. (DS-A11Y-030)
- **BHV-COMMAND-020** `native` The separator is not read as an item of the list.

## Common mistakes

- **BHV-COMMAND-022** `supply` Do not leave a long list without a height limit and scrolling. Keyboard movement needs to scroll the highlight into view. CommandList is at most 320 tall. Keep a limit if you change it.
- **BHV-COMMAND-023** `supply` Do not set id on the input, the list or an item. cmdk replaces it with its own.
