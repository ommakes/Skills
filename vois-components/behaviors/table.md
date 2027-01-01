<!-- GENERATED from behaviors/table.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Table behavior

A simple table for reading and comparing records: real columns, headers that can sort, and rows that stack when the space is narrow.

**Use something else when:**

- DataTable: People act on many rows: bulk selection, row actions, pinned columns, paging, or more than about 100 rows.
- List: Items have one or two values and nothing to compare across them.
- Grid of Cards: People browse items and do not compare attributes.

**Basis:** none, checked 2026-12-31. Vois source, shadcn's Table parts styled from the Figma sets Table / Cell (node 9920:2073) and Table / Column Header (9921:2063). Sizes, sorting, stacking and the sticky header are checked in Chromium by registry/scripts/table-chart.test.mjs. Not tested with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Table | yes | density (compact 32, balanced 44, spacious 56), frame, narrow (stack or keep) and striped. |
| TableHeader, TableBody, TableFooter, TableRow | yes | The sections and rows. TableHeader takes sticky. TableFooter is for totals. |
| TableHead | yes | A column header, with optional sort and onSort, leading and align. |
| TableCell | yes | A value, with optional rowHeader, label, leading, align and numeric. |
| TableCaption | no | The table's name. Without one, pass aria-label. |

## Interaction

- **BHV-TABLE-001** `native` The table never scrolls sideways. Columns share the width equally unless a TableHead sets its own. (DS-TABLE-003, DS-TABLE-009)
- **BHV-TABLE-002** `native` In a container under 600px each row stacks: the first cell is the title and the other values sit under it. (DS-TABLE-008)
- **BHV-TABLE-003** `supply` A stacked value that does not explain itself, such as a date or an amount, says what it is. Pass label to that TableCell.
- **BHV-TABLE-004** `supply` Sorting the rows when a header is pressed. Pass sort and onSort to TableHead and order the rows yourself.
- **BHV-TABLE-005** `native` A sticky header stays below the app header while the page scrolls. (DS-TABLE-003, DS-TABLE-007)

## Keyboard

- **BHV-TABLE-006** `native` A sortable header is a button that fills its cell, so Tab reaches it, and Enter and Space sort. (DS-TABLE-015)

## State

- **BHV-TABLE-007** `supply` A selected row has a tint and a checked box, never a tint alone. Set data-state="selected" on the TableRow and put a Checkbox in the first cell's leading. It is the 18px one there without a size. (DS-A11Y-017)
- **BHV-TABLE-008** `supply` An empty table says why, in place of the rows. See the PATH-TABLE-STATE-EMPTY rules.
- **BHV-TABLE-016** `native` Numbers are in the mono font at medium weight, and semibold in a TableFooter. A cell with align="end" counts as a number. Pass numeric for an ID or another number at the start, and numeric={false} for right-aligned words. The font is the theme's --font-family-mono: set it to your mono font, such as Geist Mono. (DS-TABLE-009)
- **BHV-TABLE-017** `native` A table that stands alone sits on a tinted frame: the header and totals are on the frame, and the rows are one rounded card. A Card turns the frame off, the lines run to the Card's edges, and the first column lines up with the Card's title. Nothing to set. frame={false} gives the plain table anywhere. (DS-TABLE-007, DS-TABLE-019)

## Accessibility

- **BHV-TABLE-009** `supply` It has a name: a caption or an aria-label. Use TableCaption, or aria-label on Table. (DS-A11Y-033)
- **BHV-TABLE-010** `native` Column headers are th with scope col, and the sorted one carries aria-sort. (DS-A11Y-033, DS-TABLE-015)
- **BHV-TABLE-011** `supply` The cell that names the row is a th with scope row. Pass rowHeader to that TableCell. (DS-A11Y-033)
- **BHV-TABLE-012** `native` It is still a table to a screen reader when the rows stack.

## Common mistakes

- **BHV-TABLE-013** `supply` Do not wrap it in an overflow container. The sticky header then sticks to that container and leaves the screen with it. (DS-TABLE-001, DS-TABLE-003)
- **BHV-TABLE-014** `supply` Do not left-align a column of numbers. Pass align="end" to its TableHead and its cells. (DS-TABLE-009)
- **BHV-TABLE-015** `supply` Do not make the whole row the only way to open a record. Put a real link in the first cell. (DS-A11Y-005)
- **BHV-TABLE-018** `supply` Do not put a table in a Card that has its own padding class. The table can't tell, and its edges end up in the wrong place. Set [--card-inset:...] on the Card. p-0 and px-0 are understood. (DS-TABLE-019)
