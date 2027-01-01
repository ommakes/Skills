"use client"

// Vois DataTable: the complex table of vois-patterns [PATH-B-COMPLEX]. Behavior card: vois-components/behaviors/data-table.md.
// The wrapper owns both scroll axes (DS-TABLE-002): the header, the checkbox and first columns, and on a wide table the
// actions column stay put. Under 600px a tap selects a row and its actions float at its right edge
// [PATH-B-ROW-ACTIONS-REVEAL]. One wheel gesture or swipe moves one axis (DS-TABLE-014). Cell text truncates in the middle. Pass maxHeight to fit the space the
// page leaves for the table.
//
// With 4 or fewer columns and under 600px the rows stack as a list, selected the same way [PATH-B-NARROW].
// The rows share one tab stop: Up, Down, Home and End move, Enter opens, Space selects [PATH-TABLE-KEYBOARD].
// The controls inside a row stay in the Tab order.
//
// The header and cells follow the Figma Table / Column Header and Table / Cell sets, as vois-table does, with 14/20 text,
// a 40 header and rows of 44 or 56 (DS-TABLE-019). With a touch screen no row is under 48. Every line between rows is
// --table-divider. Numbers are in the mono font, 14/20 medium (Figma's Mono Label Small).
//
// The header sits on a tinted, rounded frame and the rows scroll as one card inside it, as in vois-table. Inside a Card
// the frame goes away by itself and the table runs to the Card's edges. frame={false} gives the plain table anywhere.
//
// `expanded` adds a chevron to the first column and opens more about a row under it, for a few extra facts
// [PATH-TABLE-EXPAND-ROWS]. For the full record use onRowOpen with a drawer. A row can have both.
//
// `striped` shades every other row. A column's `preview` puts a hover card on its cells, so people can check a
// detail before they open the record. A hover card does not open on touch, so keep the same detail in the record.
import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { IconButton, type IconButtonProps } from "@/components/ui/icon-button"
import { CellPreview, MiddleTruncate, SortIcon, useAxisLock, useTouchLock } from "@/components/ui/data-table-parts"

// Still exported from here, so existing imports keep working.
export { MiddleTruncate }

export type DataColumn<T> = {
  /** In stacked rows, put this value at the end of the row instead of under the title. */
  trailing?: boolean
  /** A hover card for this column's cells. Return null for a cell that has none. Repeat only what the record shows. */
  preview?: (row: T) => React.ReactNode
  id: string
  label: string
  /** A string is middle-truncated for you. In your own markup, wrap long text in MiddleTruncate. */
  cell: (row: T) => React.ReactNode
  compare?: (a: T, b: T) => number
  /** With `onSortChange`, shows the sort control without a `compare`. */
  sortable?: boolean
  /** Narrowest width in px before the table scrolls sideways. Default 120. */
  minWidth?: number
  /** "end" for numbers. */
  align?: "start" | "end"
  /** Sets the values in the mono font (DS-TYPOGRAPHY-003). On by default with align "end". Set it for an ID at the start, and false for right-aligned words. */
  numeric?: boolean
}

export type DataSort = { id: string, descending: boolean }

export type DataPagination = {
  /** Counts from 1. */
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  /** Offers 25, 50 and 100 rows per page. */
  onPageSizeChange?: (pageSize: number) => void
}

type Action = Pick<IconButtonProps, "icon" | "label" | "onClick" | "disabled" | "aria-pressed">

export type DataTableProps<T> = {
  label: string
  rows: readonly T[]
  rowId: (row: T) => string
  rowLabel: (row: T) => string
  columns: readonly DataColumn<T>[]
  density?: "compact" | "relaxed"
  /** A narrow table shows these on the selected row only, at its right edge. */
  // The `more` menu lists every action, the quick two included: a narrow table shows two buttons before it, and one of
  // them is Open where the row opens a record. For one selected row it is also the only home of the bulk actions.
  actions?: (row: T) => { quick: [Action, Action], more: React.ReactNode }
  /** `hidden` is the part of `selected` that is not shown now. Name them before an action sends or changes anything. */
  bulkActions?: (selected: T[], hidden: T[]) => React.ReactNode
  /** Every row that can still be selected, shown or not. With it, a search, filter or page change keeps the selection. */
  allRows?: readonly T[]
  empty?: React.ReactNode
  /** Any CSS length. The header can only stay put inside a bounded height. */
  maxHeight?: string
  /** Shades every other row. */
  striped?: boolean
  /** The tinted frame around the table. A Card turns it off by itself, because the Card is the frame there. */
  frame?: boolean
  /** More about a row, shown under it when its chevron is pressed. Return null for a row that has nothing more. */
  expanded?: (row: T) => React.ReactNode
  /** One wheel gesture or swipe scrolls one axis. Turn off to keep native scrolling. */
  axisLock?: boolean
  /** Opens a row's record. The first column becomes its button, and a click on the row does the same. */
  onRowOpen?: (row: T) => void
  /** A real link for the first column, so middle-click works. `onRowOpen` still takes a plain click. */
  rowHref?: (row: T) => string
  /** The row whose record is open now. */
  openId?: string
  /** Pass both to sort on the server. `rows` then arrive already in order. */
  sort?: DataSort
  onSortChange?: (sort: DataSort) => void
  /** With no rows it shows skeleton rows. With rows it keeps them and says it is updating. */
  loading?: boolean
  /** A failed load. Takes the place of the rows, and keeps the header. */
  error?: { message: React.ReactNode, onRetry: () => void }
  /** `rows` is the current page. Sort on the server too, or only the page is sorted. */
  pagination?: DataPagination
}

const useLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const CHECK = 48
const MIN = 120
// Room for the sort icon and its gap beside a semibold label, on top of the column's own minimum.
const SORT_ROOM = 8
const STACKED = 600
const OPEN_ICON = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" /></svg>
const SKELETONS = 6
const INTERACTIVE = "a,button,input,select,textarea,label,[role=checkbox],[role^=menuitem]"
const DOTTED = "underline decoration-dotted underline-offset-4 [&_[data-slot=middle-truncate-text]]:underline [&_[data-slot=middle-truncate-text]]:decoration-dotted [&_[data-slot=middle-truncate-text]]:underline-offset-4"
// A row's color is set once, on the row: --row-fill is its base, --row-tint the see-through state laid over it. Each cell
// paints both, so the pinned ones stay solid and always match their row.
const ROW = "group/row [--row-tint:transparent] hover:[--row-tint:var(--bg-hover)] data-[open=true]:[--row-tint:var(--bg-hover)] data-[selected=true]:[--row-tint:var(--bg-info)]"
const PAINT = "bg-[color:var(--row-fill)] bg-[image:linear-gradient(var(--row-tint),var(--row-tint))]"
const PLAIN_ROW = "[--row-fill:var(--bg-card)]"
// Mixed from the text color, because --bg-subtle is the same as the card in the dark theme.
const STRIPED_ROW = "[--row-fill:color-mix(in_srgb,var(--text-primary)_2.5%,var(--bg-card))]"
const BAR = "h-3 animate-pulse rounded-full bg-[color:color-mix(in_srgb,var(--border-default)_30%,transparent)] motion-reduce:animate-none"
const FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--control-focus)]"

const OPEN = "group-data-[open=true]/row:[box-shadow:inset_3px_0_0_var(--control-focus)]"
// How the table looks is a set of variables on the box around the scroller, so every cell below has one class. As in
// vois-table. --card-inset is the Card's padding (vois-card sets it).
const PLAIN = [
  "relative w-[calc(100%_+_var(--card-inset,0px)_*_2)] mx-[calc(var(--card-inset,0px)_*_-1)] [--table-pad:var(--card-inset,var(--space-12))] [--head-h:var(--table-header-h)]",
  "[--table-fill:var(--bg-card)] [--table-corner:0px] [--table-round:var(--shape-rounded)] in-data-[slot=card]:[--table-round:0px]",
  "[--table-head-fill:var(--bg-card)] [--table-head-tint:var(--bg-hover)] [--table-head-line:2px] [--table-end:1px] in-data-[slot=card]:[--table-end:0px]",
].join(" ")
// Everywhere but in a Card. The corners are concentric: the frame's less the 4 around the rows (DS-SURFACE-001).
const FRAMED = [
  "not-in-data-[slot=card]:rounded-[var(--shape-rounded)] not-in-data-[slot=card]:p-[var(--space-4)] not-in-data-[slot=card]:bg-[color:var(--bg-background)] not-in-data-[slot=card]:bg-[image:linear-gradient(var(--table-frame),var(--table-frame))]",
  "not-in-data-[slot=card]:[--table-fill:transparent] not-in-data-[slot=card]:[--table-corner:calc(var(--shape-rounded)_-_var(--space-4))] not-in-data-[slot=card]:[--table-round:var(--table-corner)]",
  "not-in-data-[slot=card]:[--table-head-fill:var(--bg-background)] not-in-data-[slot=card]:[--table-head-tint:var(--table-frame)] not-in-data-[slot=card]:[--table-head-line:0px] not-in-data-[slot=card]:[--table-end:0px]",
].join(" ")
// The card under the rows, as tall as the scroller less the header, so it also holds the scrollbar and the empty state.
const PLATE = "pointer-events-none absolute inset-x-[var(--space-4)] top-[calc(var(--space-4)_+_var(--head-h))] bottom-[var(--space-4)] rounded-[var(--table-corner)] bg-[color:var(--bg-card)] shadow-[var(--shadow-base)] in-data-[slot=card]:hidden"
// The tint is see-through, so it lies on a solid fill and rows do not show under the header.
const HEAD_LINE = "sticky top-0 h-[var(--head-h)] border-b-[length:var(--table-head-line)] border-[color:var(--table-divider)]"
const HEAD = HEAD_LINE + " bg-[color:var(--table-head-fill)] bg-[image:linear-gradient(var(--table-head-tint),var(--table-head-tint))] font-[family-name:var(--font-family-brand)] font-[number:var(--font-weight-semi-bold)] text-[color:var(--text-subtle)]"
// On a touch screen a row is never shorter than a finger needs (DS-A11Y-001).
const HEIGHT = {
  compact: "h-[var(--table-row-h-regular)] [@media(any-pointer:coarse)]:h-[var(--hit-area-coarse)]",
  relaxed: "h-[var(--table-row-h-comfortable)]",
}
const LINE = "border-b border-[color:var(--table-divider)]"
const END_LINE = "border-b-[length:var(--table-end)] border-[color:var(--table-divider)]"
// The room a chevron takes, kept in rows that have none so the first column stays in line.
const CHEVRON = "flex size-[var(--size-action-medium)] shrink-0 [@media(any-pointer:coarse)]:size-[var(--size-action-large)]"
const NUMERIC = "font-[family-name:var(--font-family-mono)] font-[number:var(--font-weight-medium)] tabular-nums"
const EDGE_START = "group-data-[more-start=true]/table:shadow-[var(--shadow-base)]"
const EDGE_END = "group-data-[more-end=true]/table:shadow-[var(--shadow-base)]"

export function DataTable<T>({
  label, rows, rowId, rowLabel, columns, density = "compact", actions, bulkActions, empty = "No results",
  maxHeight = "min(32rem, calc(100dvh - 12rem))", axisLock = true, striped = false, frame = true, expanded,
  onRowOpen, rowHref, openId, sort: givenSort, onSortChange, loading = false, error, pagination, allRows,
}: DataTableProps<T>) {
  const [ownSort, setOwnSort] = React.useState<DataSort>({ id: "", descending: false })
  const [ids, setIds] = React.useState(new Set<string>())
  const [width, setWidth] = React.useState(0)
  const [inner, setInner] = React.useState(0)
  const [activeId, setActiveId] = React.useState("")
  const [more, setMore] = React.useState(new Set<string>())
  const panelId = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const retry = React.useRef<HTMLButtonElement>(null)
  const lastFocus = React.useRef<{ id: string, index: number } | null>(null)
  const [actionsWidth, setActionsWidth] = React.useState(0)
  const [edges, setEdges] = React.useState({ start: false, end: false })
  const anchor = React.useRef<string | null>(null)
  const header = React.useRef<HTMLButtonElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const firstActions = React.useRef<HTMLDivElement>(null)
  const sort = givenSort ?? ownSort
  const compare = onSortChange ? undefined : columns.find(column => column.id === sort.id)?.compare
  const sorted = compare ? [...rows].sort((a, b) => sort.descending ? compare(b, a) : compare(a, b)) : rows
  // A failed load takes the rows' place.
  const ordered = error ? [] : sorted
  const changeSort = (next: DataSort) => (onSortChange ?? setOwnSort)(next)
  const shown = ordered.filter(row => ids.has(rowId(row)))
  const shownIds = new Set(ordered.map(rowId))
  const hidden = error ? [] : (allRows ?? []).filter(row => ids.has(rowId(row)) && !shownIds.has(rowId(row)))
  const selected = [...shown, ...hidden]
  const all = shown.length > 0 && shown.length === rows.length
  const skeleton = loading && !ordered.length && !error
  const opens = !!(onRowOpen || rowHref)
  const focusable = opens || !!bulkActions
  const tabStop = ordered.some(row => rowId(row) === activeId) ? activeId : ordered[0] === undefined ? "" : rowId(ordered[0])
  const stacked = width > 0 && width < STACKED && columns.length <= 4

  // Column widths. Every column gets its minimum, and spare room is shared equally. A narrow table gives the pinned
  // first column at most 60% of what the checkbox column leaves, so something is always left to scroll.
  const narrow = width > 0 && width < STACKED
  const sorts = (column: DataColumn<T>) => !!column.compare || (!!onSortChange && !!column.sortable)
  // A narrow table has no checkboxes and no actions column. A tap selects the row, and the row's actions float at
  // its right edge [PATH-TABLE-NARROW-SELECT].
  const picks = narrow && (!!bulkActions || !!actions)
  const picking = picks && selected.length > 0
  // The buttons are the row's actions, led by Open where the row has a record to open [PATH-B-ROW-ACTIONS-REVEAL].
  const floats = picks && (!!actions || opens)
  const floatingId = floats && selected.length === 1 && shown.length === 1 ? rowId(shown[0]!) : ""
  const endColumn = !!actions || floats
  const checks = !!bulkActions && !narrow
  const checkWidth = checks ? CHECK : 0
  // The end column is empty space on a narrow table, there so the last column can be scrolled clear of the buttons.
  const endWidth = !endColumn ? 0 : narrow ? floatingId ? actionsWidth || (actions ? 144 : 44) : 0 : actionsWidth || 164
  const minimums = columns.map((column, index) => {
    const minimum = (column.minWidth ?? MIN) + (sorts(column) ? SORT_ROOM : 0)
    return index === 0 && narrow ? Math.min(minimum, Math.floor((inner - checkWidth) * 0.6)) : minimum
  })
  const total = checkWidth + endWidth + minimums.reduce((sum, value) => sum + value, 0)
  // Selecting a row must not move the columns.
  const spare = Math.max(0, inner - total + (narrow ? endWidth : 0)) / (columns.length || 1)
  const widths = minimums.map(value => value + spare)

  useAxisLock(scroller, axisLock && !stacked)
  useTouchLock(scroller, axisLock && !stacked)

  function updateEdges() {
    const element = scroller.current
    if (!element) return
    const start = element.scrollLeft > 0
    const end = element.scrollLeft < element.scrollWidth - element.clientWidth - 1
    setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end })
  }

  // Breakpoints read the whole component. Columns read the scroller, which is narrower by its scrollbar.
  useLayoutEffect(() => {
    function measure() {
      setWidth(root.current!.clientWidth)
      setInner(scroller.current?.clientWidth ?? root.current!.clientWidth)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root.current!)
    if (scroller.current) observer.observe(scroller.current)
    measure()
    return () => observer.disconnect()
  }, [stacked])

  // The actions column is as wide as its buttons, which are bigger on a touch screen. It is measured after every render
  // on purpose. An unchanged width does not render again, so this cannot loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!narrow && firstActions.current) setActionsWidth(firstActions.current.offsetWidth)
    updateEdges()
  })

  // Drop selections that are gone: hidden ones too, unless `allRows` still has them. Sorting preserves IDs.
  React.useEffect(() => {
    // Nothing to compare with while the first rows are on their way, or after a failed load.
    if ((loading && !rows.length) || error) return
    const visible = new Set(rows.map(rowId))
    if (anchor.current !== null && !visible.has(anchor.current)) anchor.current = null
    const kept = allRows ? new Set(allRows.map(rowId)) : visible
    setIds(previous => {
      const next = new Set([...previous].filter(id => kept.has(id)))
      return next.size === previous.size ? previous : next
    })
  }, [rows, allRows, rowId, loading, error])

  // A new page starts at the top.
  React.useEffect(() => {
    lastFocus.current = null
    if (scroller.current) scroller.current.scrollTop = 0
  }, [pagination?.page, pagination?.pageSize])

  // Deleting the last row of the last page would leave an empty page.
  React.useEffect(() => {
    if (!pagination || loading || error || !pagination.total) return
    const last = Math.ceil(pagination.total / pagination.pageSize)
    if (pagination.page > last) pagination.onPageChange(last)
  })

  // When the focused row is deleted, focus goes to the row that took its place. The wait lets a menu or dialog
  // that did the deleting close and try to give focus back first.
  const keys = ordered.map(rowId).join("\n")
  React.useEffect(() => {
    const last = lastFocus.current
    if (!last || loading || error || keys.split("\n").includes(last.id)) return
    const timer = window.setTimeout(() => {
      const current = document.activeElement
      if (current && current !== document.body) return
      const items = root.current!.querySelectorAll<HTMLElement>("[data-row]")
      const next = items[Math.min(last.index, items.length - 1)]
      lastFocus.current = null
      ;(next ?? header.current ?? root.current)?.focus()
    }, 300)
    return () => window.clearTimeout(timer)
  }, [keys, loading, error])

  // When the record closes, focus goes back to its row, in case the panel did not return it. The panel may take a
  // while to animate out, so this looks a few times.
  const wasOpen = React.useRef(openId)
  React.useEffect(() => {
    const id = wasOpen.current
    wasOpen.current = openId
    if (id === undefined || openId !== undefined) return
    let tries = 0
    const timer = window.setInterval(() => {
      const current = document.activeElement
      const lost = !current || current === document.body
      if (lost) Array.from(root.current!.querySelectorAll<HTMLElement>("[data-row]")).find(item => item.dataset.rowId === id)?.focus()
      if (++tries === 10 || (!lost && !current.closest("[role=dialog]"))) window.clearInterval(timer)
    }, 100)
    return () => window.clearInterval(timer)
  }, [openId])

  // Once someone presses elsewhere on the page, a later change to the rows must not pull focus back.
  React.useEffect(() => {
    function press(event: PointerEvent) {
      const target = event.target as Element
      if (!root.current?.contains(target) && !target.closest("[role=menu],[role=dialog],[role=alertdialog]")) lastFocus.current = null
    }
    document.addEventListener("pointerdown", press)
    return () => document.removeEventListener("pointerdown", press)
  }, [])

  // Focus goes to Retry [PATH-TABLE-ERROR-FOCUS], unless the person is busy elsewhere, such as in the search box.
  const failed = !!error
  React.useEffect(() => {
    const current = document.activeElement
    if (failed && (!current || current === document.body || root.current?.contains(current))) retry.current?.focus()
  }, [failed])

  function toggle(index: number, range: boolean) {
    const key = rowId(ordered[index]!)
    const start = range ? ordered.findIndex(row => rowId(row) === anchor.current) : -1
    if (start < 0) anchor.current = key
    const from = start < 0 ? index : Math.min(start, index)
    const to = Math.max(start, index)
    // Without bulk actions there is nothing to do with two rows, so a tap moves the selection.
    const next = new Set(bulkActions ? ids : ids.has(key) ? ids : [])
    for (const row of ordered.slice(from, to + 1)) {
      if (ids.has(key)) next.delete(rowId(row))
      else next.add(rowId(row))
    }
    setIds(next)
  }

  const isNumber = (column: DataColumn<T>) => column.numeric ?? column.align === "end"
  const content = (value: React.ReactNode) => typeof value === "string" ? <MiddleTruncate text={value} /> : value

  const open = (row: T) => {
    if (onRowOpen) onRowOpen(row)
    else if (rowHref) window.location.assign(rowHref(row))
  }

  /** The first column is the real link or button [PATH-TABLE-ROW-CLICK]. */
  function title(row: T) {
    const value = content(columns[0]?.cell(row))
    // While rows are selected, a tap anywhere on the row selects it.
    if (picking) return value
    // Where a tap on the row selects, only the words open the record, with a taller target than they look.
    const width = picks ? "relative block w-fit max-w-full before:absolute before:inset-x-0 before:-inset-y-3 " : "block w-full "
    const shared = { "data-row-open": true, className: width + "min-w-0 cursor-pointer rounded-[var(--shape-subtle)] text-left " + FOCUS }
    if (rowHref) return (
      <a {...shared} href={rowHref(row)} onClick={event => {
        if (!onRowOpen || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onRowOpen(row)
      }}>{value}</a>
    )
    return onRowOpen ? <button type="button" {...shared} onClick={() => onRowOpen(row)}>{value}</button> : value
  }

  /** Wraps a cell that has a preview. It takes focus, so the card also opens from the keyboard. */
  function previewed(row: T, column: DataColumn<T>, value: React.ReactNode, trigger?: React.ReactElement) {
    // While selecting, a tap or click only selects.
    const card = picking ? null : column.preview?.(row)
    if (card === null || card === undefined || card === false) return trigger ?? value
    const Tag = opens ? "button" : "span"
    return (
      <CellPreview card={card} blocked={openId !== undefined}>
        {trigger ?? (
            <Tag data-preview type={opens ? "button" : undefined} tabIndex={0}
              className={"block max-w-full min-w-0 rounded-[var(--shape-subtle)] text-inherit " + (column.align === "end" ? "ml-auto " : "text-left ") + (opens ? "cursor-pointer " : "") + DOTTED + " " + FOCUS}
              onClick={opens ? (event: React.MouseEvent<HTMLElement>) => event.currentTarget.closest("[data-row]")!.querySelector<HTMLElement>("[data-row-open]")?.click() : undefined}>
              {value}
            </Tag>
          )}
      </CellPreview>
    )
  }

  /** The first column: the row's link or button, with its preview if it has one. */
  function lead(row: T) {
    const column = columns[0]
    if (!column) return null
    const element = title(row)
    return previewed(row, column, element, React.isValidElement(element) && (element.props as { "data-row-open"?: boolean })["data-row-open"] ? element : undefined)
  }

  function clear() {
    setIds(new Set())
    anchor.current = null
  }

  function rowProps(row: T, index: number) {
    const id = rowId(row)
    return {
      "data-row": true,
      "data-row-id": id,
      "data-selected": ids.has(id) && (!!bulkActions || picks),
      "data-open": openId === id,
      "aria-current": openId === id ? true : undefined,
      tabIndex: focusable ? tabStop === id ? 0 : -1 : undefined,
      onFocus: () => {
        setActiveId(id)
        lastFocus.current = { id, index }
      },
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        const target = event.target as Element
        // A menu in a portal bubbles its clicks here through React, so check the real DOM too.
        if (!event.currentTarget.contains(target) || target.closest(INTERACTIVE) || window.getSelection()?.toString()) return
        if (picks) return toggle(index, event.shiftKey)
        if (rowHref && (event.metaKey || event.ctrlKey)) return void window.open(rowHref(row), "_blank", "noopener")
        event.currentTarget.querySelector<HTMLElement>("[data-row-open]")?.click()
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (!focusable || event.metaKey || event.ctrlKey || event.altKey) return
        const item = event.currentTarget
        const target = event.target as Element
        const onRow = target === item
        // Menus and buttons keep their own keys.
        if (!onRow && !target.matches("[role=checkbox],[data-row-open],[data-preview]")) return
        const items = Array.from(item.parentElement!.querySelectorAll<HTMLElement>(":scope > [data-row]"))
        const to = event.key === "ArrowDown" ? items[index + 1] : event.key === "ArrowUp" ? items[index - 1]
          : event.key === "Home" ? items[0] : event.key === "End" ? items[items.length - 1] : undefined
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
          event.preventDefault()
          to?.focus()
        } else if (onRow && event.key === "Enter") {
          event.preventDefault()
          item.querySelector<HTMLElement>("[data-row-open]")?.click()
        } else if (onRow && event.key === " " && (bulkActions || picks)) {
          event.preventDefault()
          toggle(index, event.shiftKey)
        }
      },
    }
  }

  /** What a row's chevron shows, or nothing for a row without one. */
  const details = (row: T) => {
    const value = expanded?.(row)
    return value === undefined || value === null || value === false ? null : value
  }

  /** The chevron before the first column's value [PATH-TABLE-EXPAND-ROWS]. */
  function chevron(row: T, detail: React.ReactNode, index: number) {
    const id = rowId(row)
    const on = more.has(id)
    return (
      <span className={CHEVRON}>
        {detail !== null && <IconButton size="icon-sm" label={"Details for " + rowLabel(row)} aria-expanded={on} aria-controls={on ? panelId + index : undefined}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className={"transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none" + (on ? " rotate-90" : " rtl:rotate-180")}><path d="m9 6 6 6-6 6" /></svg>}
          onClick={() => setMore(previous => {
            const next = new Set(previous)
            if (!next.delete(id)) next.add(id)
            return next
          })} />}
      </span>
    )
  }

  /** The first column: the chevron, if rows expand, and then its value. */
  const leading = (row: T, detail: React.ReactNode, index: number) => expanded
    ? <div className="flex min-w-0 items-center gap-[var(--space-8)]">{chevron(row, detail, index)}<div className="min-w-0 flex-1">{lead(row)}</div></div>
    : lead(row)

  const checkbox = (row: T, index: number) => (
    <Checkbox size="compact" className="mx-auto flex" aria-label={'Select ' + rowLabel(row)} checked={ids.has(rowId(row))}
      // Shift-click selects a range of rows, not the text between them.
      onMouseDown={event => { if (event.shiftKey) event.preventDefault() }}
      onClick={event => toggle(index, event.shiftKey)} />
  )

  /** Narrow rows show selection with a tint and a bar. Screen readers get a checkbox. */
  const pickBox = (row: T, index: number) => picks && (
    <span className="sr-only"><Checkbox tabIndex={-1} aria-label={'Select ' + rowLabel(row)} checked={ids.has(rowId(row))} onClick={event => toggle(index, event.shiftKey)} /></span>
  )

  const failure = error && (
    <div className="flex flex-wrap items-center justify-center gap-3 p-6 text-center whitespace-normal">
      <span>{error.message}</span>
      <button ref={retry} type="button" className="min-h-11 px-3 underline" onClick={error.onRetry}>Retry</button>
    </div>
  )

  /** The selected row's own buttons, floating over its right edge. */
  const floatingActions = (row: T) => {
    const buttons = actions?.(row)
    return (
      <div ref={node => { if (node && node.offsetWidth + 8 !== actionsWidth) setActionsWidth(node.offsetWidth + 8) }} data-floating-actions
        className="pointer-events-auto absolute top-1/2 right-1 z-2 flex w-max -translate-y-1/2 cursor-default items-center gap-4 rounded-[var(--shape-rounded)] bg-[color:var(--bg-card)] px-1 shadow-[var(--shadow-base)]">
        {opens && <IconButton size="icon-sm" label={"Open " + rowLabel(row)} icon={OPEN_ICON} onClick={() => open(row)} />}
        {/* Two buttons, then the menu. With Open, the second quick action is only in the menu. */}
        {buttons?.quick.slice(0, opens ? 1 : 2).map((action, slot) => <IconButton key={slot} size="icon-sm" {...action} />)}
        {buttons?.more}
      </div>
    )
  }

  const first = pagination ? (pagination.page - 1) * pagination.pageSize + 1 : 0
  const atStart = !pagination || pagination.page <= 1 || loading
  const atEnd = !pagination || pagination.page * pagination.pageSize >= pagination.total || loading

  return (
    <div ref={root} tabIndex={-1} className="group/table relative min-w-0 w-full font-[family-name:var(--font-family-system)] text-sm text-[color:var(--text-primary)]" data-more-start={edges.start} data-more-end={edges.end}>
      {loading && ordered.length > 0 && <span aria-hidden className="pointer-events-none absolute top-2 right-2 z-10 rounded-full bg-[color:var(--bg-card)] px-2 py-0.5 text-xs shadow-[var(--shadow-base)]">Updating…</span>}
      {stacked ? (
        <div className={PLAIN}>
          <div className="flex flex-wrap items-center gap-3 px-[var(--card-inset,0px)] pb-2">
            {columns.filter(column => column.compare || (onSortChange && column.sortable)).length > 0 && (
              <label className="ml-auto flex min-h-11 items-center gap-2">Sort
                <select value={sort.id ? sort.id + (sort.descending ? ":descending" : ":ascending") : ""} onChange={event => {
                  const [id = "", direction] = event.target.value.split(":")
                  changeSort({ id, descending: direction === "descending" })
                }}>
                  <option value="">None</option>
                  {columns.filter(column => column.compare || (onSortChange && column.sortable)).flatMap(column => ["ascending", "descending"].map(direction =>
                    <option key={column.id + direction} value={column.id + ":" + direction}>{column.label}, {direction}</option>))}
                </select>
              </label>
            )}
          </div>
          {failure}
          {skeleton && <div aria-hidden>{Array.from({ length: SKELETONS }, (_, row) => (
            <div key={row} data-skeleton className={"space-y-2 p-3 " + LINE}><div className={BAR + " w-1/2"} /><div className={BAR + " w-3/4"} /></div>
          ))}</div>}
          <ul role="list" aria-label={label} aria-busy={loading} className="rounded-[var(--table-round)] bg-[color:var(--bg-card)]">
            {ordered.map((row, index) => {
              const detail = details(row)
              const on = detail !== null && more.has(rowId(row))
              return (
              <li key={rowId(row)} {...rowProps(row, index)} className={[ROW, PAINT, striped && index % 2 ? STRIPED_ROW : PLAIN_ROW, LINE, "relative flex min-h-14 flex-wrap items-center gap-3 px-[var(--table-pad)] py-2 data-[selected=true]:[box-shadow:inset_3px_0_0_var(--control-focus)]", OPEN, opens || picks ? "cursor-pointer" : "", FOCUS].join(" ")}>
                <div className="min-w-0 flex-1">
                  {pickBox(row, index)}
                  {leading(row, detail, index)}
                  {columns.slice(1).filter(column => !column.trailing).map(column => (
                    <div key={column.id} className={"min-w-0 text-[color:var(--text-secondary)]" + (isNumber(column) ? " " + NUMERIC : "")}><span className="sr-only">{column.label}: </span>{previewed(row, column, content(column.cell(row)))}</div>
                  ))}
                </div>
                {columns.slice(1).filter(column => column.trailing).map(column => (
                  <div key={column.id} className={"shrink-0 text-right" + (isNumber(column) ? " " + NUMERIC : " tabular-nums")}><span className="sr-only">{column.label}: </span>{previewed(row, column, column.cell(row))}</div>
                ))}
                {floatingId === rowId(row) && floatingActions(row)}
                {on && <div id={panelId + index} data-row-detail className="w-full cursor-auto pb-1">{detail}</div>}
              </li>
              )
            })}
          </ul>
          {!ordered.length && !loading && !error && <div role="status" className="p-6 text-center">{empty}</div>}
        </div>
      ) : (
      <div data-slot="data-table-frame" className={[PLAIN, frame ? FRAMED : "", checks ? "[@media(any-pointer:coarse)]:[--head-h:var(--hit-area-coarse)]" : ""].join(" ")}>
      {frame && <div aria-hidden className={PLATE} />}
      <div ref={scroller} role="region" aria-label={label} tabIndex={0} onScroll={updateEdges}
        className="relative isolate overflow-auto bg-[color:var(--table-fill)] overscroll-x-contain rounded-[var(--table-round)] [scrollbar-gutter:stable] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-[color:var(--control-focus)]"
        // Scroll padding keeps a focused control out from under the pinned header and columns.
        style={{ maxHeight, scrollPaddingTop: "var(--head-h)", scrollPaddingLeft: checkWidth + (widths[0] ?? 0), scrollPaddingRight: narrow ? 0 : endWidth }}>
        <table aria-label={label} aria-busy={loading} className="table-fixed border-separate border-spacing-0 text-left whitespace-nowrap [--card-inset:initial]"
          // The scroller's inside width. The outer one is wider by the scrollbar, and the table would then always
          // scroll by that much and keep the edge of its pinned column showing.
          style={{ width: Math.max(inner || width, total) }}>
          <colgroup>
            {checks && <col style={{ width: checkWidth }} />}
            {columns.map((column, index) => <col key={column.id} style={{ width: widths[index] }} />)}
            {endColumn && <col style={{ width: endWidth }} />}
          </colgroup>
          <thead>
            <tr>
              {checks && <th className={HEAD + " left-0 z-3 overflow-clip"}>
                {/* Clipped to the 40 header, so its hit area does not cover part of the first row's. On touch both are 48. */}
                <Checkbox ref={header} size="compact" className="mx-auto flex" aria-label="Select all visible rows" disabled={!ordered.length}
                  checked={all || (shown.length ? "indeterminate" : false)}
                  onCheckedChange={() => {
                    anchor.current = null
                    // Only the rows on show change. Hidden selections stay.
                    const next = new Set(ids)
                    for (const row of rows) {
                      if (all) next.delete(rowId(row))
                      else next.add(rowId(row))
                    }
                    setIds(next)
                  }} />
              </th>}
              {columns.map((column, index) => (
                <th key={column.id} scope="col"
                  className={[HEAD, "px-3", index === 0 && !checks ? "pl-[var(--table-pad)]" : "", index === columns.length - 1 && !endColumn ? "pr-[var(--table-pad)]" : "", index === 0 ? "z-3 " + EDGE_START : "z-2", column.align === "end" ? "text-right" : ""].join(" ")}
                  style={index === 0 ? { left: checkWidth } : undefined}
                  aria-sort={sort.id === column.id ? sort.descending ? "descending" : "ascending" : undefined}>
                  {sorts(column) ? (
                    // Ascending, descending, none [PATH-TABLE-SORT]. The press area is the whole header cell.
                    <button type="button" className="inline-flex max-w-full cursor-pointer items-center gap-[var(--space-4)] align-middle before:absolute before:inset-0" onClick={() =>
                      changeSort(sort.id !== column.id ? { id: column.id, descending: false }
                        : sort.descending ? { id: "", descending: false } : { id: column.id, descending: true })}>
                      <span className="min-w-0 truncate">{column.label}</span>
                      <SortIcon direction={sort.id !== column.id ? "none" : sort.descending ? "descending" : "ascending"} />
                    </button>
                  ) : <div className="truncate">{column.label}</div>}
                </th>
              ))}
              {endColumn && <th scope="col" className={narrow ? HEAD_LINE + " pointer-events-none right-0 z-3" : HEAD + " right-0 z-3 " + EDGE_END}><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {failure && <tr><td colSpan={columns.length + (checks ? 1 : 0) + (endColumn ? 1 : 0)}>
              {/* Stays in view however far the table has scrolled sideways. */}
              <div className="sticky left-0" style={{ width: inner || undefined }}>{failure}</div>
            </td></tr>}
            {skeleton && Array.from({ length: SKELETONS }, (_, row) => (
              <tr key={row} aria-hidden data-skeleton>
                {Array.from({ length: columns.length + (checks ? 1 : 0) + (endColumn ? 1 : 0) }, (_, column) => (
                  <td key={column} className={[HEIGHT[density], row === SKELETONS - 1 ? END_LINE : LINE, "px-3"].join(" ")}><div className={BAR} /></td>
                ))}
              </tr>
            ))}
            {ordered.map((row, index) => {
              const id = rowId(row)
              const buttons = actions?.(row)
              const detail = details(row)
              const on = detail !== null && more.has(id)
              const last = index === ordered.length - 1
              const cell = [HEIGHT[density], PAINT, on ? "" : last ? END_LINE : LINE].join(" ")
              // The first row's outer cells round with the card under them. The scroller rounds the last row.
              const start = index === 0 ? " rounded-tl-[var(--table-corner)]" : ""
              const end = index === 0 ? " rounded-tr-[var(--table-corner)]" : ""
              const fill = striped && index % 2 ? STRIPED_ROW : PLAIN_ROW
              return (
                <React.Fragment key={id}>
                <tr {...rowProps(row, index)} className={[ROW, fill, opens || picks ? "cursor-pointer" : "", narrow ? PAINT : "", FOCUS].join(" ")}>
                  {checks && <td className={[cell, "sticky left-0 z-1 overflow-clip", OPEN + start].join(" ")}>{checkbox(row, index)}</td>}
                  {columns.map((column, position) => (
                    <td key={column.id}
                      className={[cell, "overflow-hidden px-3", position === 0 ? "sticky z-1 " + EDGE_START + (checks ? "" : " pl-[var(--table-pad)] " + OPEN + start + (picks ? " group-data-[selected=true]/row:[box-shadow:inset_3px_0_0_var(--control-focus)]" : "")) : "", position === columns.length - 1 && !endColumn ? "pr-[var(--table-pad)]" + end : "", column.align === "end" ? "text-right" : "", isNumber(column) ? NUMERIC : ""].join(" ")}
                      style={position === 0 ? { left: checkWidth } : undefined}>
                      {position === 0 && pickBox(row, index)}
                      {position === 0 ? leading(row, detail, index) : previewed(row, column, content(column.cell(row)))}
                    </td>
                  ))}
                  {endColumn && (narrow ? (
                    <td className={["pointer-events-none sticky right-0 z-2 p-0", on ? "" : last ? END_LINE : LINE].join(" ")}>{floatingId === id && floatingActions(row)}</td>
                  ) : buttons && (
                    <td className={[cell, "sticky right-0 z-1 cursor-default", EDGE_END + end].join(" ")}>
                      <div ref={index === 0 ? firstActions : undefined} className="ml-auto flex w-max items-center justify-end gap-4 px-3">
                        {buttons.quick.map((action, slot) => <IconButton key={slot} size="icon-sm" {...action} />)}
                        {buttons.more}
                      </div>
                    </td>
                  ))}
                </tr>
                {on && (
                  <tr id={panelId + index} data-row-detail className={fill}>
                    <td colSpan={columns.length + (checks ? 1 : 0) + (endColumn ? 1 : 0)} className={"bg-[color:var(--row-fill)] p-0 whitespace-normal " + (last ? END_LINE : LINE)}>
                      {/* It starts under the first column's value, and stays in view however far the table has scrolled sideways. */}
                      <div className="sticky left-0 flex pt-1 pr-[var(--table-pad)] pb-4" style={{ width: inner || undefined, paddingLeft: checkWidth || undefined }}>
                        <div className={checks ? "pl-3" : "pl-[var(--table-pad)]"}><span className={CHEVRON + " mr-[var(--space-8)] h-0! "} /></div>
                        <div className="min-w-0 flex-1">{detail}</div>
                      </div>
                    </td>
                  </tr>
                )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
        {!ordered.length && !loading && !error && <div role="status" className="sticky left-0 p-6 text-center">{empty}</div>}
      </div>
      </div>
      )}
      {pagination && pagination.total > 0 && !error && (
        <div className="flex flex-wrap items-center justify-end gap-3 py-2">
          <span>{first}-{Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total}</span>
          {pagination.onPageSizeChange && <label className="flex items-center gap-2">Rows per page
            <select value={pagination.pageSize} onChange={event => pagination.onPageSizeChange!(Number(event.target.value))}>
              <option>25</option><option>50</option><option>100</option>
            </select>
          </label>}
          {/* aria-disabled, so focus is not lost when the last page turns the button off. */}
          <IconButton label="Previous page" size="icon-sm" icon={<svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>} aria-disabled={atStart} className="aria-disabled:opacity-40"
            onClick={() => { if (!atStart) pagination.onPageChange(pagination.page - 1) }} />
          <IconButton label="Next page" size="icon-sm" icon={<svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>} aria-disabled={atEnd} className="aria-disabled:opacity-40"
            onClick={() => { if (!atEnd) pagination.onPageChange(pagination.page + 1) }} />
        </div>
      )}
      <span role="status" data-live="load" className="sr-only">{error ? "Could not load the rows" : loading ? ordered.length ? "Updating" : "Loading" : ""}</span>
      {/* Always mounted: screen readers can miss a live region that arrives with its text already in it. */}
      {bulkActions && <span role="status" data-live="selection" className="sr-only">{selected.length > 0 ? selected.length + " selected" + (hidden.length ? ", " + hidden.length + " not shown" : "") : ""}</span>}
      {/* One selected row with its actions floating on it needs no second bar. Bulk actions start at two. */}
      {bulkActions && selected.length > 0 && !(actions && floatingId) && !error && (
        <div role="group" aria-label="Selection actions" className="sticky bottom-4 z-10 mx-auto mt-2 flex w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-[var(--shape-rounded)] bg-[color:var(--bg-always-dark)] px-4 py-2 text-[color:var(--text-on-dark)] shadow-[var(--shadow-large)]">
          <span>{selected.length} selected{hidden.length > 0 && `, ${hidden.length} not shown`}</span>
          {bulkActions(selected, hidden)}
          {narrow && <button type="button" className="min-h-11 underline" onClick={() => setIds(new Set([...ids, ...rows.map(rowId)]))}>Select all</button>}
          <button type="button" className="min-h-11 underline" onClick={() => {
            clear()
            ;(narrow ? root.current : header.current)?.focus()
          }}>{narrow ? "Cancel" : "Clear selection"}</button>
        </div>
      )}
    </div>
  )
}
