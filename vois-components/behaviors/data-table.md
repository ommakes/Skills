<!-- GENERATED from behaviors/data-table.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# DataTable behavior

A table for working through many records: scroll, sort, select and act on rows without losing the header, the row's name or its actions.

**Use something else when:**

- Table: There are under about 100 rows, with no bulk selection, row actions or paging. Table sorts too.
- List: Items have one or two values and nothing to compare across them.
- Grid of Cards: People browse items and do not compare attributes.

**Basis:** Vois, checked 2026-12-31. Vois's own table on a native table element, with the Vois Checkbox and IconButton. Behavior is checked by registry/scripts/data-table.test.mjs in Chromium. Not tested with a screen reader or on a real touch device.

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
| columns | yes | id, label and cell, with optional compare, minWidth, align, numeric, trailing and sortable. |
| MiddleTruncate | no | For long text inside your own cell markup. |
| actions | no | Two quick IconButtons and a More trigger. |
| bulkActions | no | Adds the checkbox column and the floating bar. |
| empty | no | What to show when there are no rows. |
| onRowOpen or rowHref | no | Makes rows open a record. Pass openId to mark the open one. |
| pagination | no | page, pageSize, total and onPageChange. rows is the current page. |
| sort and onSortChange | no | For sorting on the server, which paging needs. |
| loading and error | no | Skeleton rows, an Updating badge, and a message with Retry. |
| striped | no | Shades every other row. |
| preview | no | On a column: returns the hover card for a cell, or null. Needs vois-hover-card. |
| frame | no | The tinted frame, on by default. A Card turns it off by itself. |
| expanded | no | Returns more about a row, shown under it, or null. Adds the chevron. |

## Interaction

- **BHV-DATA-TABLE-001** `native` The table body scrolls inside its own bounded area, up and down and sideways. (DS-TABLE-001, DS-TABLE-002)
- **BHV-DATA-TABLE-002** `native` One wheel or trackpad gesture scrolls one axis only. At the top or bottom the page takes over. (DS-TABLE-014)
- **BHV-DATA-TABLE-003** `native` A swipe moves one axis only. The browser pans up and down, and the table moves sideways swipes itself. (DS-TABLE-014)
- **BHV-DATA-TABLE-004** `native` The header row stays in place while rows scroll. (DS-TABLE-002, DS-TABLE-007)
- **BHV-DATA-TABLE-005** `native` The checkbox column and the first data column stay in place while the table scrolls sideways. Under 600px there is no checkbox column. (DS-TABLE-006, DS-TABLE-018)
- **BHV-DATA-TABLE-006** `native` A wide table shows row actions on every row, in a pinned column. A narrow one shows them on the selected row, floating at its right edge. They are never hidden behind hover. (DS-RESPONSIVE-016)
- **BHV-DATA-TABLE-007** `native` On a narrow table the selected row shows Open (where the row opens), both quick actions and the More menu.
- **BHV-DATA-TABLE-008** `supply` A label for every row action. On a phone the icon is all a sighted person sees. The component cannot add items to your menu. Add them yourself.
- **BHV-DATA-TABLE-009** `native` Text that does not fit is cut in the middle, keeping the start and the end, and grows back when there is room. (DS-TABLE-009)
- **BHV-DATA-TABLE-010** `supply` Text inside your own cell markup is cut in the middle too. Wrap it in MiddleTruncate, and give each flex parent min-w-0. (DS-TABLE-009)
- **BHV-DATA-TABLE-011** `native` Columns share spare width equally and never go below their minWidth. Past that the table scrolls sideways. (DS-TABLE-009)
- **BHV-DATA-TABLE-012** `native` A sortable header cycles ascending, descending, none, with one sort at a time. Its icon shows that it sorts, and the whole header cell takes the press.
- **BHV-DATA-TABLE-013** `native` Sorting can run on the server, and a paged table shows the range and total, steps between pages and can offer 25, 50 or 100 rows.
- **BHV-DATA-TABLE-014** `native` Shift-click selects or clears a range of rows.
- **BHV-DATA-TABLE-015** `native` The first column is a real button or link that opens the row. A click or tap anywhere else on the row does the same, except on a checkbox, action or menu.
- **BHV-DATA-TABLE-041** `native` Under 600px, a table with 4 or fewer columns stacks into a list: the first column is the title, the rest sit under it, and a column marked trailing sits at the end.
- **BHV-DATA-TABLE-042** `native` Under 600px, stacked or not, a tap on a row selects it and the first column's value opens it, as does the Open button on the selected row. From the second row, the bulk bar holds Select all and Cancel. One selected row shows only its floating buttons: two at most, then the menu.
- **BHV-DATA-TABLE-043** `native` A new page starts at the top, and the selection does not carry over unless allRows still holds the row.
- **BHV-DATA-TABLE-044** `supply` Keeping sort, filters, page and the open row in the URL. Pass them in from your router. See PATH-TABLE-URL-STATE.
- **BHV-DATA-TABLE-045** `supply` The record itself: a side panel, or a full page for a large record, with a back control on a phone. The table only asks you to open it. See PATH-B-ROW-OPEN and PATH-TABLE-NARROW-OPEN.
- **BHV-DATA-TABLE-051** `native` A column can show a hover card on chosen cells, on pointer rest or keyboard focus. Clicking the cell still opens the row.
- **BHV-DATA-TABLE-055** `native` A chevron before the first column's value opens more about a row under it, and carries aria-expanded. Several rows can be open. The arrow keys skip what is open. Pass expanded, and return null for a row with nothing more. For the full record use onRowOpen.

## Keyboard

- **BHV-DATA-TABLE-016** `native` Tab reaches the scroll area, and arrow keys then scroll it. (DS-TABLE-015)
- **BHV-DATA-TABLE-017** `native` Space on a focused row or its checkbox toggles it. Shift and Space selects a range.
- **BHV-DATA-TABLE-018** `native` The rows share one tab stop. Up, Down, Home and End move between rows and Enter opens the row.

## Focus

- **BHV-DATA-TABLE-019** `native` A focused control scrolls into view clear of the pinned header and columns. (DS-TABLE-013)
- **BHV-DATA-TABLE-020** `native` Clearing the selection from the bulk bar moves focus to the header checkbox.
- **BHV-DATA-TABLE-021** `native` When the focused row is removed, focus goes to the row that took its place.
- **BHV-DATA-TABLE-046** `native` When the record closes, focus returns to the row that was open.

## State

- **BHV-DATA-TABLE-022** `native` The header checkbox shows none, some or all of the visible rows. (DS-A11Y-017)
- **BHV-DATA-TABLE-023** `native` A selected row has a tint and a checked box, never a tint alone. The box is the 18px Checkbox, with a 44 hit area, and 48 on a coarse pointer. (DS-A11Y-017, DS-COMPONENT-010)
- **BHV-DATA-TABLE-024** `native` Pass allRows and a row that a search, filter or page change hides stays selected. The bulk bar counts the hidden ones and bulkActions gets them as a second argument, so list them before you send. Without allRows, hidden rows are dropped.
- **BHV-DATA-TABLE-025** `supply` Selecting every row across pages. See PATH-TABLE-SELECT-ALL-PAGES.
- **BHV-DATA-TABLE-026** `native` Loading with no rows shows the real header over skeleton rows. Loading with rows keeps them, marks the table busy and says Updating.
- **BHV-DATA-TABLE-027** `supply` An empty table says why: first use, filtered out, or no access. Pass the message and action in empty. See the PATH-TABLE-STATE-EMPTY rules.
- **BHV-DATA-TABLE-028** `native` A failed load keeps the header, shows your message with Retry in the table area, and moves focus to Retry unless focus is elsewhere on the page.
- **BHV-DATA-TABLE-029** `supply` A destructive bulk action confirms with the row count first. Use AlertDialog. See PATH-TABLE-BULK-DESTRUCTIVE.
- **BHV-DATA-TABLE-047** `native` The open row stays marked with a tint and a bar at its leading edge. (DS-A11Y-017)
- **BHV-DATA-TABLE-048** `supply` A failed row action marks its row and offers Retry, and a failed edit rolls back. See PATH-TABLE-ERROR-ROW-ACTION.
- **BHV-DATA-TABLE-050** `native` Striped rows shade every other row, and hover, open and selected still show.
- **BHV-DATA-TABLE-054** `native` Numbers are in the mono font at medium weight, stacked rows included. A column with align "end" counts as numbers. Set numeric on a column of IDs, and numeric: false for right-aligned words. The font is the theme's --font-family-mono: set it to your mono font, such as Geist Mono. (DS-TABLE-009)
- **BHV-DATA-TABLE-056** `native` Rows are 44 or 56, and never under 48 with a touch screen. On its own the table sits on a tinted frame, with the header on the frame and the rows scrolling as one card. In a Card the frame goes away and the table runs to the Card's edges. Nothing to set. frame={false} gives the plain table anywhere. (DS-TABLE-007, DS-TABLE-019)

## Accessibility

- **BHV-DATA-TABLE-030** `native` It is a real table with th and scope, and the sorted header carries aria-sort. (DS-TABLE-015)
- **BHV-DATA-TABLE-031** `native` The scroll area is a labeled region. (DS-TABLE-015)
- **BHV-DATA-TABLE-032** `native` Screen readers get the whole string of a truncated cell.
- **BHV-DATA-TABLE-033** `supply` Sighted keyboard and touch users can read a cut value in full. The title tooltip needs a mouse. Show the full value in the row's record.
- **BHV-DATA-TABLE-034** `native` The selection count is announced, including the first one.
- **BHV-DATA-TABLE-035** `supply` Every row checkbox and icon button has a name that says which row or action. rowLabel names the checkbox. Name the row in each action label and in the More button. (DS-A11Y-007)
- **BHV-DATA-TABLE-052** `supply` Hover cards do not open on touch. Everything in one must also be in the row's record. Put the same detail in your record view.

## Common mistakes

- **BHV-DATA-TABLE-036** `native` Do not hide row actions until hover. (DS-RESPONSIVE-016)
- **BHV-DATA-TABLE-037** `supply` Do not put another overflow container between the table and its scroll area, or the header stops sticking. (DS-TABLE-001)
- **BHV-DATA-TABLE-038** `supply` Do not lift maxHeight off. Without a bounded height nothing scrolls inside and the header leaves the screen. (DS-TABLE-002, DS-TABLE-005)
- **BHV-DATA-TABLE-039** `supply` Do not truncate numbers, dates or status. Give those columns a minWidth that fits them. (DS-TABLE-009)
- **BHV-DATA-TABLE-040** `supply` Do not use it for a short read-only list. Use Table. (DS-TABLE-003)
- **BHV-DATA-TABLE-049** `supply` Do not put a button, link or block element in the first column's cell when rows open. The table already wraps it in one. Use spans, and mark decoration such as avatars aria-hidden.
- **BHV-DATA-TABLE-053** `supply` Do not put actions or the only copy of a detail in a cell's hover card. Keep it read-only.
- **BHV-DATA-TABLE-057** `supply` Do not put the whole record in expanded. Show a few extra facts there, and open the record in a drawer. See PATH-TABLE-EXPAND-ROWS.
