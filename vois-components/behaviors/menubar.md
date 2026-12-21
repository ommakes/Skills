<!-- GENERATED from behaviors/menubar.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Menubar behavior

A row of top-level menus for commands in a tool, such as File, Edit and View. It works like the menu bar of a desktop app.

**Use something else when:**

- DropdownMenu: One menu is enough, or the menu opens from a button rather than a bar.
- NavigationMenu: The items are links that change the page.

**Basis:** radix-ui, checked 2026-12-21. Behaviors come from the Notion UI SDK inventory (2026-11-21). The support tags were first checked on 2026-11-24 against radix-ui/primitives@eb3a2b7, and rechecked on 2026-12-21 against the versions above. The Notion page lists no common mistakes; the three here come from the source. BHV-MENUBAR-011, 022 and 023 were also checked on 2026-12-03 in a real browser (registry/scripts/menubar.test.mjs). The 2026-12-21 recheck read the code only; no browser was available to run that test.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Menubar (root) | yes | The bar. It holds the roving focus and the open menu. |
| MenubarMenu | yes | One menu with its trigger and content. |
| MenubarTrigger | yes | The top-level button. It has the menuitem role. |
| MenubarContent | yes | The open list. It is not modal. |
| MenubarItem | yes | A command. |
| MenubarCheckboxItem | no | A command that toggles. |
| MenubarRadioGroup | no | A group where one item is on. |
| MenubarSub | no | A submenu with MenubarSubTrigger and MenubarSubContent. |
| MenubarSeparator | no | A line between groups. |
| MenubarLabel | no | A heading inside a menu. |
| MenubarShortcut | no | Shows the keys for an item. Radix has no such part; vois-menubar adds it. |

## Interaction

- **BHV-MENUBAR-011** `differs` Pointing at a trigger while another menu is open switches to that menu. Pointing at one while the bar is closed does nothing. A pointer that is only passing over a trigger on its way into the open menu does not switch to it. A pointer that stops on that trigger switches to it after 50 ms. The UI SDK Menubar page says a trigger the pointer is only passing over does not take the menu. Radix has no such check, so a diagonal move toward the open menu can switch menus by mistake. vois-menubar holds the switch while the pointer is inside the hull of its last position and all 4 corners of the open menu. The hull is drawn again on each move, so a move along the bar or a turn away switches at once, and a pointer that stops inside it switches after 50 ms. There is no close delay. A triangle to the 2 nearest corners is not enough: a popup that opens under a wide trigger has a straight path that leaves it. Mouse only.
- **BHV-MENUBAR-012** `native` Clicking an open trigger closes it. Clicking an outside element closes the menu and the click goes through to that element. Read from the source; registry/scripts/menubar.test.mjs covers only the outside click. Radix does not block the outside click. Do not rely on the first click being swallowed.
- **BHV-MENUBAR-013** `supply` The whole bar can be disabled in one prop. Radix Menubar has no disabled prop (index.d.ts lists value, defaultValue, onValueChange, loop and dir). Disable each trigger, or wrap the bar and set aria-disabled yourself.
- **BHV-MENUBAR-014** `native` The bar reports which menu is open, and it can be controlled. The value is the id of the open menu, or empty when none is open.
- **BHV-MENUBAR-015** `supply` A reason comes with every close: outside press, Escape, item chosen. onValueChange gives the new value only (index.d.ts). Track the reason in your own handlers.
- **BHV-MENUBAR-022** `decide` A pointer that stops on a trigger inside the held area waits this long before that trigger responds. The UI SDK gives no number. vois-menubar uses 50 ms (SAFE_POLYGON_SETTLE_MS in registry/vois/safe-polygon/safe-polygon.ts, installed as lib/safe-polygon.ts). The figure comes from a design post that quotes Deber et al., CHI 2015: a delay is first noticed at about 55 ms for a drag and about 96 ms for a tap. The study was not checked here. Change it in one place, and keep it well under the 100 ms a submenu waits to open.
- **BHV-MENUBAR-023** `differs` Moving to the next menu, by pointer or by arrow key, leaves the next menu open. With the exit animation every Vois menu has, Radix closes the whole bar when you hover from File to Edit, the new menu too, and the same when you click a menu item in the new menu while the old one is still fading. Reduced motion does not hide it, because the old menu still fades out (opacity only) before it unmounts. Found in a real browser. vois-menubar makes a menu that is no longer the open one ignore presses and focus outside it, while another menu is open. If you pass your own onInteractOutside to MenubarContent, it runs first.

## Keyboard

- **BHV-MENUBAR-001** `native` Tab moves focus into the bar once. Arrow Left and Right then move between the top-level triggers, and Tab leaves the bar. The bar remembers the last trigger you were on and returns to it.
- **BHV-MENUBAR-002** `native` Home moves to the first trigger and End to the last. Arrow keys wrap from the last trigger to the first. Pass loop={false} on the Root to stop at the ends. vois-menubar passes it through.
- **BHV-MENUBAR-003** `native` Enter, Space or Arrow Down on a trigger opens its menu and focuses the first item.
- **BHV-MENUBAR-004** `differs` Arrow Up on a trigger opens its menu on the last item. Radix does not open on Arrow Up. vois-menubar adds it.
- **BHV-MENUBAR-005** `native` With a menu open, Arrow Left and Right move to the neighbor menu and keep it open. On a submenu trigger, the arrow toward the submenu opens the submenu instead. Focus lands on the new menu itself, not on an item, so the next Arrow Down or Up picks the first or last item (read from the source, not run). With an exit animation, Radix closes the whole bar instead; see BHV-MENUBAR-023 for the fix vois-menubar has.
- **BHV-MENUBAR-006** `differs` Typing a letter jumps to the next item that starts with it. Typeahead does not search the top-level triggers.
- **BHV-MENUBAR-007** `differs` Tab inside an open menu closes it and moves focus to the next tab stop after the bar. Shift and Tab moves to the one before. Escape closes the menu and keeps focus on its trigger. Radix blocks Tab. vois-menubar closes the menu and moves on, as the ARIA menubar pattern says. (DS-A11Y-036)

## Focus

- **BHV-MENUBAR-008** `native` Escape closes the menu and returns focus to its trigger. If the close came from an outside press, focus stays where the person clicked. (DS-A11Y-021, DS-A11Y-036)
- **BHV-MENUBAR-009** `native` A disabled trigger is skipped by Tab and by arrow keys. Radix drops it from the tab order and the arrow keys. Screen reader users then cannot discover it. Use aria-disabled yourself if it must be found.
- **BHV-MENUBAR-010** `supply` Focus can enter the bar from a shortcut such as Alt plus M. Radix has no global shortcut. Add a key handler that focuses the first trigger.

## State

- **BHV-MENUBAR-016** `differs` The bar can run vertically. Use NavigationMenu or a different pattern for a vertical bar.

## Accessibility

- **BHV-MENUBAR-017** `native` The bar has the menubar role. Each trigger has the menuitem role, aria-haspopup and aria-expanded. The menu is named by its trigger.
- **BHV-MENUBAR-018** `native` Right to left languages swap Left and Right, and the submenu opens to the other side. Pass dir on the Root, or set it on the document.
- **BHV-MENUBAR-024** `differs` The hit area of each top-level trigger is at least the minimum size, and larger on a touch screen, while the trigger stays the same size. Radix has no size rule. vois-menubar sets it. This row comes from vois-tokens DS-A11Y-001, not the Notion inventory. (DS-A11Y-001)

## Common mistakes

- **BHV-MENUBAR-019** `supply` Do not use a menubar for site navigation. Links in a menubar are announced as menu commands, not as page links. Use NavigationMenu for links that change the page.
- **BHV-MENUBAR-020** `native` Do not rely on Tab to move between menus. Tab leaves the bar. Use the arrow keys.
- **BHV-MENUBAR-021** `differs` Do not disable a trigger and expect it to stay reachable. It leaves the tab order. Add your own message elsewhere if the reason matters.
