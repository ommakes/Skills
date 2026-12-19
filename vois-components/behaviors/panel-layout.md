<!-- GENERATED from behaviors/panel-layout.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Panel layout behavior

Place a Panel beside the main area: pushed in line when it fits, floating over the page when it does not, and full screen on a phone.

**Use something else when:**

- Dialog: The task blocks the page until it ends.
- A list and detail layout: Two panes each need --pane-min, and a narrow screen shows one at a time (DS-PANEL-007).

**Basis:** Vois, checked 2026-12-19. Panel layout is outside the Notion UI SDK inventory. Behaviors come from the DS-PANEL rules and the item's own design notes, checked against the Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| PanelLayout | yes | The row. Holds open, side, the push width and the overlay tier. Give it a height. |
| PanelLayoutMain | yes | The main area. It takes the rest of the row. |
| PanelLayoutPanel | yes | A Panel that shows only while open. It is a landmark, so name it. |
| usePanelLayout | no | Gives the mode, the navigation mode and close. |

## Interaction

- **BHV-PANEL-LAYOUT-001** `native` From md up, an open panel pushes the main area aside when the window still leaves --main-min beside it. Otherwise it floats over the page. (DS-PANEL-003, DS-PANEL-001)
- **BHV-PANEL-LAYOUT-002** `native` Below md an open panel fills the screen. (DS-PANEL-002)
- **BHV-PANEL-LAYOUT-003** `native` A floating panel is as wide as its tier or half the window, whichever is smaller, never under the minimum, and it follows the window as it resizes. (DS-PANEL-006)
- **BHV-PANEL-LAYOUT-004** `native` The mode follows the window width and the theme's tokens. A missing token makes the panel full screen rather than push the page off the screen.
- **BHV-PANEL-LAYOUT-005** `native` While a push panel is open and the sidebar would leave the main area too narrow, the navigation folds to the rail. PanelLayout reports the mode. The app shell must read it and fold itself. (DS-PANEL-004)
- **BHV-PANEL-LAYOUT-006** `native` A floating panel is not modal: it has no scrim and no focus trap, and the page behind stays usable. (DS-PANEL-001)

## Keyboard

- **BHV-PANEL-LAYOUT-010** `native` Escape closes a floating or full screen panel. In push mode Escape does nothing. Give every panel a close button that calls onOpenChange(false) or close().
- **BHV-PANEL-LAYOUT-011** `unchecked` Escape inside a menu or popover opened from the panel closes that layer first, not the panel. PanelLayoutPanel skips an Escape whose default was prevented, and Radix layers prevent it when they close. Not tested in a browser.

## Focus

- **BHV-PANEL-LAYOUT-008** `native` When a floating or full screen panel opens, focus moves into it. When it closes, focus returns to what had it. (DS-A11Y-021)
- **BHV-PANEL-LAYOUT-009** `native` A push panel leaves focus where it is when it opens.
- **BHV-PANEL-LAYOUT-012** `differs` While a full screen panel is open, only the panel can be reached by keyboard and screen reader. Make the rest of the page inert yourself while the panel is open in full mode.
- **BHV-PANEL-LAYOUT-013** `differs` If a resize turns a push panel full screen while focus is in the main area, focus moves into the panel. Focus is lost after such a resize. Move focus to the panel when the mode changes to full.

## State

- **BHV-PANEL-LAYOUT-007** `native` On a server-rendered page, an open panel appears once the window is measured, so the first paint has no panel. A push panel that is open on load moves the main area after hydration.
- **BHV-PANEL-LAYOUT-016** `native` A floating panel casts its shadow away from the edge it is docked to, and menus opened from it stack above it.

## Accessibility

- **BHV-PANEL-LAYOUT-014** `native` A floating panel keeps its content clear of a notch, a rounded corner and the home bar. (DS-RESPONSIVE-010)
- **BHV-PANEL-LAYOUT-015** `supply` The panel is a named landmark. Panel renders an aside. Pass aria-label, or aria-labelledby its PanelTitle.

## Common mistakes

- **BHV-PANEL-LAYOUT-017** `supply` Do not use a floating panel for a task that blocks the page. Use a Dialog. (DS-PANEL-001)
- **BHV-PANEL-LAYOUT-018** `supply` Do not write a panel width as a number. Use the token names. (DS-PANEL-008)
- **BHV-PANEL-LAYOUT-019** `supply` Do not leave PanelLayout without a height. A push panel takes the full height of its row.
