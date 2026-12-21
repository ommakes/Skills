<!-- GENERATED from behaviors/page-grid.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Page grid behavior

Lay out a page region with the Vois margins and content width (PageFrame), and a set of equal cards, tiles or logos whose column count comes from the width of an item (CollectionGrid).

**Use something else when:**

- Table or DataTable: The items have attributes people compare across rows.
- List: Items are rows read top to bottom, such as a feed or notifications.
- PanelLayout: A Panel sits beside the main area. PageFrame goes inside the main area.

**Basis:** Vois, checked 2026-12-21. Page grid is outside the Notion UI SDK inventory. Behaviors come from the DS-GRID rules and vois-tokens references/grid.md, checked against the Vois source on the checked date. The registry CHANGELOG (0.20.0) records a one-time Chromium 153 check of the column count, margins and safe-area padding against grid-logic.mjs; there is no committed browser test, and nothing was run in a browser for this card.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| PageFrame | yes | The page region. A size container, so the margin and gutter tokens measure the region, not the window. fill drops the content max. |
| page frame content | yes | Drawn by PageFrame. Holds the content at --grid-content-max and pads each side. |
| CollectionGrid | no | A ul of equal items. itemMin picks the item token; cap sets the most columns per grid class. |
| CollectionGridItem | no | An li. It can shrink below its content's width (min-w-0). |

## Focus

- **BHV-PAGE-GRID-013** `native` Tab and reading order follow the order of the items in the code, left to right and top to bottom, at every width.

## State

- **BHV-PAGE-GRID-001** `native` The margins and the gutter measure the width of the page region, not the window. (DS-GRID-006)
- **BHV-PAGE-GRID-002** `native` Content stops at --grid-content-max and centers. A page that fills the region (dashboard, data grid, report, split view) opts out with fill. (DS-GRID-003)
- **BHV-PAGE-GRID-003** `native` Each side's padding is the larger of --grid-margin and the safe-area inset on that side, on the start and end sides, so a right-to-left page swaps them. (DS-GRID-004, DS-GRID-005)
- **BHV-PAGE-GRID-004** `supply` The region starts after any side navigation, so its width is the window minus the navigation. PageFrame knows nothing about navigation. Place it where the page area starts, beside the rail or sidebar, not around it. (DS-GRID-002)
- **BHV-PAGE-GRID-005** `native` The column count follows the collection formula: as many items of at least itemMin as fit, never more than the cap, never fewer than one. (DS-GRID-007)
- **BHV-PAGE-GRID-006** `native` The gap between items is --grid-gutter. (DS-GRID-004)
- **BHV-PAGE-GRID-007** `native` The cap is set per grid class of the region: narrow, sm, md and lg. A class left out takes the one before it, and a bad value is read as 1, the safe direction. (DS-GRID-001)
- **BHV-PAGE-GRID-008** `differs` The grid classes start at --breakpoint-sm, --breakpoint-md and --breakpoint-lg. The numbers match the tokens today (600, 768, 1024). If the breakpoint tokens change, change these three as well. (DS-GRID-001)
- **BHV-PAGE-GRID-009** `native` An unknown itemMin falls back to the card size. data-item-min still reports the value you passed, not the one used.
- **BHV-PAGE-GRID-010** `differs` Larger text raises itemMin, so fewer columns fit. Margins and gutters do not change. A larger browser text size does not change the count. Where items hold text, set --item-min yourself in rem on the CollectionGrid style. (DS-GRID-008)
- **BHV-PAGE-GRID-011** `supply` Items in a row line up in height. The grid stretches each li to the row, but a Card inside it keeps its own height. Give the item's child h-full.
- **BHV-PAGE-GRID-012** `supply` An empty collection shows an empty state, not a blank region. CollectionGrid renders an empty ul. Show an EmptyState instead when there are no items.

## Accessibility

- **BHV-PAGE-GRID-014** `differs` Screen readers announce the collection as a list with a count of items. Safari with VoiceOver can drop list semantics from a list styled with list-style none. Pass role="list" to CollectionGrid. (DS-A11Y-011)

## Common mistakes

- **BHV-PAGE-GRID-015** `differs` Do not use CollectionGrid outside a PageFrame or an element with @container. Its cap stays at the narrow value at every width. Put it inside a PageFrame, or add @container to its parent. (DS-GRID-006)
- **BHV-PAGE-GRID-016** `supply` Do not set a fixed column count with grid-cols-N or window breakpoints (md:grid-cols-3). The item width sets the count. (DS-GRID-006, DS-GRID-007)
- **BHV-PAGE-GRID-017** `supply` Do not nest a PageFrame inside another. The margins add up.
