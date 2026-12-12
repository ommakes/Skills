<!-- GENERATED from behaviors/data-table.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# DataTable behavior

A table for working through many records: scroll, sort, select and act on rows without losing the header, the row's name or its actions.

**Use something else when:**

- Table: There are few rows and no sorting, selection or row actions.
- List: Items have one or two values and nothing to compare across them.
- Grid of Cards: People browse items and do not compare attributes.

**Basis:** Vois, checked 2026-12-12. Vois's own table on a native table element, with the Vois Checkbox and IconButton. Behavior is checked by registry/scripts/data-table.test.mjs in Chromium. Not tested with a screen reader or on a real touch device.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| DataTable | yes | The component. Needs label, rows, rowId, rowLabel and columns. |
| columns | yes | id, label and cell, with optional compare, minWidth and align. |
| MiddleTruncate | no | For long text inside your own cell markup. |
| actions | no | Two quick IconButtons and a More trigger. |
| bulkActions | no | Adds the checkbox column and the floating bar. |
| empty | no | What to show when there are no rows. |

## Interaction

- **BHV-DATA-TABLE-001** `native` The table body scrolls inside its own bounded area, up and down and sideways. (DS-TABLE-001, DS-TABLE-002)
- **BHV-DATA-TABLE-002** `native` One wheel or trackpad gesture scrolls one axis only. At the top or bottom the page takes over. (DS-TABLE-014)
- **BHV-DATA-TABLE-003** `native` Touch panning is left to the browser, which decides the axis lock. (DS-TABLE-014)
- **BHV-DATA-TABLE-004** `native` The header row stays in place while rows scroll. (DS-TABLE-002, DS-TABLE-007)
- **BHV-DATA-TABLE-005** `native` The checkbox column and the first data column stay in place while the table scrolls sideways. (DS-TABLE-006, DS-TABLE-018)
- **BHV-DATA-TABLE-006** `native` Row actions are always shown, pinned to the right edge of every row. They are never hidden behind hover.
- **BHV-DATA-TABLE-007** `native` A table narrower than 480px shows only the More menu.
- **BHV-DATA-TABLE-008** `supply` The More menu repeats both quick actions, so nothing is lost on a narrow table. The component cannot add items to your menu. Add them yourself.
- **BHV-DATA-TABLE-009** `native` Text that does not fit is cut in the middle, keeping the start and the end, and grows back when there is room. (DS-TABLE-009)
- **BHV-DATA-TABLE-010** `supply` Text inside your own cell markup is cut in the middle too. Wrap it in MiddleTruncate, and give each flex parent min-w-0. (DS-TABLE-009)
- **BHV-DATA-TABLE-011** `native` Columns share spare width equally and never go below their minWidth. Past that the table scrolls sideways. (DS-TABLE-009)
- **BHV-DATA-TABLE-012** `native` A sortable header cycles ascending, descending, none, with one sort at a time.
- **BHV-DATA-TABLE-013** `supply` Sorting on the server, keeping sort and filters in the URL, and paging. The component sorts only the rows it is given. See PATH-TABLE-URL-STATE and Pagination.
- **BHV-DATA-TABLE-014** `native` Shift-click selects or clears a range of rows.
- **BHV-DATA-TABLE-015** `supply` Opening a row's record. Make the first column value a real link or button. See PATH-TABLE-ROW-CLICK.

## Keyboard

- **BHV-DATA-TABLE-016** `native` Tab reaches the scroll area, and arrow keys then scroll it. (DS-TABLE-015)
- **BHV-DATA-TABLE-017** `native` Space toggles a row's checkbox. Shift and Space selects a range.
- **BHV-DATA-TABLE-018** `supply` Up and Down move between rows and Enter opens the row. Not built in. See PATH-TABLE-KEYBOARD if people act on rows all day.

## Focus

- **BHV-DATA-TABLE-019** `native` A focused control scrolls into view clear of the pinned header and columns. (DS-TABLE-013)
- **BHV-DATA-TABLE-020** `native` Clearing the selection from the bulk bar moves focus to the header checkbox.
- **BHV-DATA-TABLE-021** `supply` After a row is deleted, focus goes to a sensible neighbor. You remove the row, so you move focus.

## State

- **BHV-DATA-TABLE-022** `native` The header checkbox shows none, some or all of the visible rows. (DS-A11Y-017)
- **BHV-DATA-TABLE-023** `native` A selected row has a tint and a checked box, never a tint alone. (DS-A11Y-017)
- **BHV-DATA-TABLE-024** `native` Rows that a filter or page change hides are dropped from the selection.
- **BHV-DATA-TABLE-025** `supply` Selecting every row across pages. See PATH-TABLE-SELECT-ALL-PAGES.
- **BHV-DATA-TABLE-026** `supply` Loading shows real headers over skeleton rows. A refetch keeps the old rows. There is no loading prop. See PATH-TABLE-STATE-LOADING and PATH-TABLE-STATE-REFETCH.
- **BHV-DATA-TABLE-027** `supply` An empty table says why: first use, filtered out, or no access. Pass the message and action in empty. See the PATH-TABLE-STATE-EMPTY rules.
- **BHV-DATA-TABLE-028** `supply` A failed load shows a cause and Retry in the table area. A failed row action marks its row. See PATH-TABLE-STATE-LOAD-ERROR and PATH-TABLE-ERROR-ROW-ACTION.
- **BHV-DATA-TABLE-029** `supply` A destructive bulk action confirms with the row count first. Use AlertDialog. See PATH-TABLE-BULK-DESTRUCTIVE.

## Accessibility

- **BHV-DATA-TABLE-030** `native` It is a real table with th and scope, and the sorted header carries aria-sort. (DS-TABLE-015)
- **BHV-DATA-TABLE-031** `native` The scroll area is a labeled region. (DS-TABLE-015)
- **BHV-DATA-TABLE-032** `native` Screen readers get the whole string of a truncated cell.
- **BHV-DATA-TABLE-033** `supply` Sighted keyboard and touch users can read a cut value in full. The title tooltip needs a mouse. Show the full value in the row's record.
- **BHV-DATA-TABLE-034** `native` The selection count is announced, including the first one.
- **BHV-DATA-TABLE-035** `supply` Every row checkbox and icon button has a name that says which row or action. rowLabel names the checkbox. Name the row in each action label and in the More button. (DS-A11Y-007)

## Common mistakes

- **BHV-DATA-TABLE-036** `native` Do not hide row actions until hover.
- **BHV-DATA-TABLE-037** `supply` Do not put another overflow container between the table and its scroll area, or the header stops sticking. (DS-TABLE-001)
- **BHV-DATA-TABLE-038** `supply` Do not lift maxHeight off. Without a bounded height nothing scrolls inside and the header leaves the screen. (DS-TABLE-002, DS-TABLE-005)
- **BHV-DATA-TABLE-039** `supply` Do not truncate numbers, dates or status. Give those columns a minWidth that fits them. (DS-TABLE-009)
- **BHV-DATA-TABLE-040** `supply` Do not use it for a short read-only list. Use Table. (DS-TABLE-003)
