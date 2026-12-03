<!-- GENERATED from behaviors/dropdown-menu.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Dropdown menu behavior

A menu offers actions and settings from a button or a context menu, handling focus, arrow keys, typeahead, and dismissal.

**Use something else when:**

- Popover: a text field sits beside a list of choices, such as a search box or a rename field. The field keeps its keys in a popover, while in a menu the pointer moves focus from item to item

**Basis:** radix-ui, checked 2026-12-03. Behaviors come from the Menu page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix source on the checked date. Rows that say a real browser were also run in Chromium with Playwright 1.63, on the harness story for the dropdown menu, with a clock the page could not move where timing matters. The Menu page covers the context menu too. vois has no context-menu item yet, so those rows are tagged supply.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| DropdownMenu (root) | yes | Holds the open state. Run an action in the item's onSelect, since Radix has no onAction on the root. |
| DropdownMenuTrigger | yes | The button that opens the menu. |
| ContextMenuTrigger | no | The area that opens a context menu at a right-click or long press. Radix has it. vois has no context-menu item yet. |
| DropdownMenuContent | yes | The popup that holds the items. |
| DropdownMenuItem | yes | A plain action. |
| DropdownMenuGroup | no | Organizes related actions. |
| DropdownMenuLabel | no | Names a group. The SDK calls it a group label. |
| DropdownMenuSeparator | no | Divides groups. It is not a focus stop. |
| DropdownMenuCheckboxItem | no | Toggles on its own. It closes the menu in Radix unless you prevent it. |
| DropdownMenuRadioGroup | no | Holds radio items that choose one value. |
| DropdownMenuRadioItem | no | One choice in a radio group. It closes the menu in Radix unless you prevent it. |
| DropdownMenuItemIndicator | no | Draws the check or dot. Radix has it. vois draws the check and dot inside the item and does not export this part. |
| Item icon | no | A decorative icon. The SDK has a part for it. In vois it is any svg inside an item, so mark it aria-hidden. |
| DropdownMenuShortcut | no | Shows the keys for an item. It is a plain span and does not bind the keys. |
| DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent | no | Add another level of menu. |

## Interaction

- **BHV-DROPDOWN-MENU-001** `native` Pressing the trigger opens the menu. Choosing an item closes it and runs its action. Run the action in the item's onSelect. Radix has no onAction on the root.
- **BHV-DROPDOWN-MENU-002** `native` Choosing an action closes the whole menu, including any open submenu.
- **BHV-DROPDOWN-MENU-003** `differs` Plain items close the menu when chosen. Checkbox and radio items stay open by default, so several settings can be changed in one visit. In Radix every item closes the menu. To keep it open, call event.preventDefault() in that item's onSelect. There is no setting for the whole menu, so do it on every checkbox and radio item, or write one wrapper that does.
- **BHV-DROPDOWN-MENU-004** `native` An item's select handler can prevent the close to keep the menu open for one action.
- **BHV-DROPDOWN-MENU-005** `native` Hovering a submenu trigger opens its submenu, and so does pressing the arrow toward it. The wait is fixed. See the row on the submenu delay.
- **BHV-DROPDOWN-MENU-006** `differs` The pointer can travel diagonally into a submenu without choosing an item it passes over, however long the trip takes. Radix draws its shape once and drops it after 300 ms, so a slow path finds the item responding and the submenu closing. vois draws the shape again on each move (hull of the pointer and all 4 submenu corners), as the menubar does. Radix's own shape stays on, and the item the pointer leaves for the submenu is kept from Radix's leave handler, which would otherwise focus the menu and close the submenu. Mouse only.
- **BHV-DROPDOWN-MENU-007** `differs` A pointer that stops inside the shape on an item it was crossing hands over to that item after 50 ms, and a pointer that turns away hands over at once. There is no fixed time window. Radix gives a still pointer no response while its shape lasts. Decided on 2026-12-03 (hover cards stay on Radix's delay: see BHV-HOVER-CARD-003). The 50 ms comes from a design post that quotes a CHI 2015 study that was not checked here; the UI SDK gives no number.
- **BHV-DROPDOWN-MENU-008** `supply` A context trigger opens the menu at a right-click or a long press, a right-click elsewhere in the same area moves an open menu, and a disabled trigger leaves the browser's own menu. vois has no context-menu item yet. Radix has ContextMenu: its trigger opens at the pointer on every contextmenu event, so an open menu moves to the new spot, opens on a 700 ms press for touch and pen, and when disabled leaves the browser's own menu alone (react-context-menu, ContextMenuTrigger). Not run in a browser.
- **BHV-DROPDOWN-MENU-009** `supply` On small touch screens the menu can show as a sheet instead of a popover, with a submenu replacing the current level, and the sheet can be dragged down to dismiss it. Radix has no sheet form for a menu. Nobody has built one in vois.
- **BHV-DROPDOWN-MENU-010** `native` The menu flips or shifts when it does not fit, and reports which side it landed on.
- **BHV-DROPDOWN-MENU-011** `supply` An item's shortcut shows a hint that fits the platform: Command plus the key on Apple devices and Control plus the key elsewhere. Shortcuts for items declared as data also work while the menu is closed. DropdownMenuShortcut is a plain span. It shows the text you give it and binds no key. Radix has no shortcut handling.
- **BHV-DROPDOWN-MENU-012** `unchecked` An item shown as a link follows the link on Enter, the same as a click, keeping its target and modifier keys. Radix runs click() on Enter, and a click made that way carries no Ctrl or Shift, so Ctrl+Enter probably does not open a new tab. Not run in a browser.
- **BHV-DROPDOWN-MENU-013** `supply` One menu can be shared by many triggers, such as file rows. Each trigger passes its own item, and only the active trigger is marked expanded and gets focus back. In Radix each DropdownMenuTrigger belongs to its own DropdownMenu. Render one menu per row, or build the sharing yourself.

## Keyboard

- **BHV-DROPDOWN-MENU-014** `differs` Arrow keys move between items and wrap from the last to the first, unless looping is turned off. Pass loop on DropdownMenuContent and on DropdownMenuSubContent if you want the SDK's wrap. Do it in every menu, so they all act the same.
- **BHV-DROPDOWN-MENU-015** `native` Typing finds an item by name. An explicit label sets what typeahead matches when an item has extra descriptive text. Radix calls the label prop textValue.
- **BHV-DROPDOWN-MENU-016** `differs` Escape inside a submenu closes only the submenu and returns focus to its trigger. Tested fix: control the submenu with the open prop on DropdownMenuSub, and in SubContent onEscapeKeyDown call event.preventDefault(), set it closed and focus the SubTrigger. The first Escape then closes the submenu and the second closes the menu. The SDK ties this row to DS-A11Y-036, but that rule asks only that Escape close a menu and return focus to its trigger, which Radix already does. See the row that asks which one to follow.
- **BHV-DROPDOWN-MENU-017** `native` Escape closes the menu and returns focus to its trigger. Escape inside a submenu closes only the submenu. See the row on Escape in a submenu. (DS-A11Y-036)
- **BHV-DROPDOWN-MENU-018** `differs` Escape inside a submenu closes only that submenu and puts focus on its trigger. A second Escape closes the menu and returns focus to its trigger. The UI SDK says Escape closes the submenu. Decided on 2026-12-03. It takes one more key press to leave a deep menu. In the test, a second Escape pressed while the submenu was still fading did not close the menu, so the test waits for the fade to end. Both ways fit DS-A11Y-036.
- **BHV-DROPDOWN-MENU-019** `supply` In a sheet presentation, Escape or the arrow toward the parent goes back one level. There is no sheet form in Radix or vois. See the row on sheets.
- **BHV-DROPDOWN-MENU-020** `supply` A context trigger area can be given a tab stop, so Shift+F10 and the context-menu key open it from the keyboard. Radix ContextMenu has no key handler for either key. vois has no context-menu item yet.

## Focus

- **BHV-DROPDOWN-MENU-021** `native` When the menu closes with focus inside it, focus returns to the trigger.
- **BHV-DROPDOWN-MENU-022** `supply` If an action removes the trigger or sends the user on, the final focus target can be set to a selector, an element, a function that returns one, or to nothing. Radix has no such prop. Use onCloseAutoFocus on DropdownMenuContent, call event.preventDefault(), and move focus yourself.
- **BHV-DROPDOWN-MENU-023** `differs` Disabled items stay focusable so people can find them, but cannot run or open a submenu. In Radix a disabled item is skipped by keys, so a keyboard or screen reader user may never hear it. To keep it findable, leave off the disabled prop, set aria-disabled, and call event.preventDefault() in onSelect. Ask first, since this changes what the menu announces.
- **BHV-DROPDOWN-MENU-024** `native` A disabled trigger is a native disabled button and cannot take focus.
- **BHV-DROPDOWN-MENU-025** `supply` A disabled trigger can be kept in the tab order so it can hold a tooltip that says why it is disabled. Pressing it still does nothing. Radix has no prop for this. Use aria-disabled on the trigger in place of disabled, and stop the open yourself.

## State

- **BHV-DROPDOWN-MENU-026** `differs` Every open and close carries a reason, and a change can be refused. There is no reason. To refuse a change, control the open prop and ignore it. Work out the reason yourself from the event that caused it.
- **BHV-DROPDOWN-MENU-027** `supply` If an action returns a promise, its item stays pending while it runs: it is marked busy and disabled, the menu stays open, and choosing it again does nothing until the promise settles. The menu closes when it resolves. A rejection keeps it open and stores the reason on the item until the next try. Radix runs onSelect and closes at once. Prevent the close in onSelect, track the promise, and close the menu yourself.
- **BHV-DROPDOWN-MENU-028** `supply` After a second of waiting, screen readers hear a pending announcement. The default is Loading. Radix announces nothing. Add a live region, and word its text with the righter skill.
- **BHV-DROPDOWN-MENU-029** `native` The menu stays mounted through its exit animation.
- **BHV-DROPDOWN-MENU-030** `supply` A callback reports when the exit animation has finished. Radix has no such callback. Listen for animationend on the content.
- **BHV-DROPDOWN-MENU-031** `differs` The default outside-press behavior consumes the press while it closes the menu. A stricter mode also locks scrolling and makes the page inert. A looser mode lets the press reach its target after the menu closes. Radix's default is already the SDK's stricter mode. For the looser one, pass modal={false}. There is no mode that consumes the press without also making the page inert. modal={false} was read from the source and not run.
- **BHV-DROPDOWN-MENU-032** `differs` A submenu opens after a short hover wait, about a tenth of a second by default, and the wait can be changed for each level. The time is right and cannot be changed. To change it, control the open prop on DropdownMenuSub and run your own timer.

## Accessibility

- **BHV-DROPDOWN-MENU-033** `supply` Decorative icons are kept out of an item's accessible name and out of typeahead matching. An icon-only item still needs an accessible name. Typeahead reads the item's text, so an svg adds nothing to it. The check, dot and chevron inside dropdown-menu.tsx are aria-hidden. Add aria-hidden to your own icons, and give an icon-only item an aria-label. (DS-A11Y-007)
- **BHV-DROPDOWN-MENU-034** `supply` Directional icons flip in right-to-left text. The submenu chevron in dropdown-menu.tsx is a fixed right-pointing icon on ml-auto. Flip it and the item padding yourself for right-to-left.
- **BHV-DROPDOWN-MENU-035** `native` Separators divide groups without becoming a focus stop.
- **BHV-DROPDOWN-MENU-036** `native` The menu follows the WAI-ARIA menu button pattern.

## Common mistakes

- **BHV-DROPDOWN-MENU-037** `supply` Do not put a text field inside a menu. Use a Popover for a text field beside a list of choices.
- **BHV-DROPDOWN-MENU-038** `supply` Do not leave an icon-only item without an accessible name. (DS-A11Y-007)
- **BHV-DROPDOWN-MENU-039** `supply` Do not rely on an item's label as its accessible name. In Radix the prop is textValue, and it only sets what typeahead matches. Use aria-label to change the name.
