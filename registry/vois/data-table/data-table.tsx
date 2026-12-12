"use client"

// Vois DataTable: the complex table of vois-patterns [PATH-B-COMPLEX]. Behavior card: vois-components/behaviors/data-table.md.
// The wrapper owns both scroll axes (DS-TABLE-002): the header, the checkbox and first columns, and the actions column stay
// put, and one wheel gesture moves one axis (DS-TABLE-014). Cell text truncates in the middle. Pass maxHeight to fit the space the
// page leaves for the table.
import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { IconButton, type IconButtonProps } from "@/components/ui/icon-button"

export type DataColumn<T> = {
  id: string
  label: string
  /** A string is middle-truncated for you. In your own markup, wrap long text in MiddleTruncate. */
  cell: (row: T) => React.ReactNode
  compare?: (a: T, b: T) => number
  /** Narrowest width in px before the table scrolls sideways. Default 120. */
  minWidth?: number
  /** "end" for numbers. */
  align?: "start" | "end"
}

type Action = Pick<IconButtonProps, "icon" | "label" | "onClick" | "disabled" | "aria-pressed">

export type DataTableProps<T> = {
  label: string
  rows: readonly T[]
  rowId: (row: T) => string
  rowLabel: (row: T) => string
  columns: readonly DataColumn<T>[]
  density?: "compact" | "relaxed"
  /** Narrow tables show `more` only, so repeat the quick actions inside it. */
  actions?: (row: T) => { quick: [Action, Action], more: React.ReactNode }
  bulkActions?: (selected: T[]) => React.ReactNode
  empty?: React.ReactNode
  /** Any CSS length. The header can only stay put inside a bounded height. */
  maxHeight?: string
  /** One wheel gesture scrolls one axis. Turn off to keep native wheel scrolling. */
  axisLock?: boolean
}

const useLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** Keeps the start and the end of a string and cuts the middle. Screen readers get the whole string. */
export function MiddleTruncate({ text }: { text: string }) {
  const box = React.useRef<HTMLSpanElement>(null)
  const [shown, show] = React.useState(text)

  useLayoutEffect(() => {
    const element = box.current!
    const context = document.createElement("canvas").getContext("2d")!
    const graphemes = typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter().segment(text), part => part.segment)
      : Array.from(text)
    const cut = (keep: number) =>
      graphemes.slice(0, Math.ceil(keep / 2)).join("") + "…" + graphemes.slice(graphemes.length - Math.floor(keep / 2)).join("")
    function fit() {
      const style = getComputedStyle(element)
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing
      const room = element.getBoundingClientRect().width
      const fits = (value: string) => context.measureText(value).width <= room + 0.5
      if (!room || fits(text)) return show(text)
      let low = 0
      let high = graphemes.length - 1
      while (low < high) {
        const middle = Math.ceil((low + high) / 2)
        if (fits(cut(middle))) low = middle
        else high = middle - 1
      }
      show(cut(low))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    document.fonts.addEventListener("loadingdone", fit)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener("loadingdone", fit)
    }
  }, [text])

  return (
    <span ref={box} data-slot="middle-truncate" title={shown === text ? undefined : text}
      className="relative block min-w-0 overflow-hidden whitespace-nowrap">
      <span className="sr-only">{text}</span>
      {/* The full string, unseen, keeps the box as wide as the text wants, so it can grow back. */}
      <span aria-hidden className="invisible">{text}</span>
      <span aria-hidden data-slot="middle-truncate-text" className="absolute inset-0">{shown}</span>
    </span>
  )
}

/** One wheel gesture, one axis (DS-TABLE-014). Touch is left alone: browsers already lock a pan. */
function useAxisLock(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.defaultPrevented) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element!.clientHeight : 1
      let x = event.deltaX * unit
      let y = event.deltaY * unit
      if (event.shiftKey && !x) [x, y] = [y, 0]
      if (Math.abs(x) > Math.abs(y)) {
        if (element!.scrollWidth <= element!.clientWidth) return
        event.preventDefault()
        element!.scrollLeft += x
        return
      }
      const room = element!.scrollHeight - element!.clientHeight
      const canMove = y < 0 ? element!.scrollTop > 0 : element!.scrollTop < room - 1
      // At the top or bottom the page takes over, so the table never traps the wheel.
      if (canMove) element!.scrollTop += y
      else if (!x) return
      else window.scrollBy(0, y)
      event.preventDefault()
    }
    element.addEventListener("wheel", wheel, { passive: false })
    return () => element.removeEventListener("wheel", wheel)
  }, [ref, enabled])
}

const CHECK = 48
const MIN = 120
const NARROW = 480

// Pinned cells need a solid base, and the see-through row tints laid over it.
const PINNED = "sticky bg-[color:var(--bg-card)] group-hover/row:bg-[image:linear-gradient(var(--bg-hover),var(--bg-hover))] group-data-[selected=true]/row:bg-[image:linear-gradient(var(--bg-info),var(--bg-info))]"
const HEAD = "sticky top-0 h-10 border-b border-[color:var(--border-default)] bg-[color:var(--bg-subtle)] font-medium"
const EDGE_START = "group-data-[more-start=true]/table:shadow-[var(--shadow-base)]"
const EDGE_END = "group-data-[more-end=true]/table:shadow-[var(--shadow-base)]"

export function DataTable<T>({
  label, rows, rowId, rowLabel, columns, density = "compact", actions, bulkActions, empty = "No results",
  maxHeight = "min(32rem, calc(100dvh - 12rem))", axisLock = true,
}: DataTableProps<T>) {
  const [sort, setSort] = React.useState({ id: "", descending: false })
  const [ids, setIds] = React.useState(new Set<string>())
  const [width, setWidth] = React.useState(0)
  const [actionsWidth, setActionsWidth] = React.useState(0)
  const [edges, setEdges] = React.useState({ start: false, end: false })
  const anchor = React.useRef<string | null>(null)
  const header = React.useRef<HTMLButtonElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const firstActions = React.useRef<HTMLDivElement>(null)
  const compare = columns.find(column => column.id === sort.id)?.compare
  const ordered = compare ? [...rows].sort((a, b) => sort.descending ? compare(b, a) : compare(a, b)) : rows
  const selected = ordered.filter(row => ids.has(rowId(row)))
  const all = selected.length > 0 && selected.length === rows.length

  // Column widths. Every column gets its minimum, and spare room is shared equally. A narrow table gives the pinned
  // first column at most 60% of what the other pinned columns leave, so something is always left to scroll.
  const narrow = width > 0 && width < NARROW
  const checkWidth = bulkActions ? CHECK : 0
  const endWidth = actions ? actionsWidth || (narrow ? 60 : 164) : 0
  const minimums = columns.map((column, index) => {
    const minimum = column.minWidth ?? MIN
    return index === 0 && narrow ? Math.min(minimum, Math.floor((width - checkWidth - endWidth) * 0.6)) : minimum
  })
  const total = checkWidth + endWidth + minimums.reduce((sum, value) => sum + value, 0)
  const spare = Math.max(0, width - total) / (columns.length || 1)
  const widths = minimums.map(value => value + spare)

  useAxisLock(scroller, axisLock)

  function updateEdges() {
    const element = scroller.current!
    const start = element.scrollLeft > 0
    const end = element.scrollLeft < element.scrollWidth - element.clientWidth - 1
    setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end })
  }

  useLayoutEffect(() => {
    const element = scroller.current!
    const observer = new ResizeObserver(() => setWidth(element.clientWidth))
    observer.observe(element)
    setWidth(element.clientWidth)
    return () => observer.disconnect()
  }, [])

  // The actions column is as wide as its buttons, which are bigger on a touch screen.
  useLayoutEffect(() => {
    if (firstActions.current) setActionsWidth(firstActions.current.offsetWidth)
    updateEdges()
  })

  // Drop hidden selections when a filter or page changes. Sorting preserves IDs.
  React.useEffect(() => {
    const visible = new Set(rows.map(rowId))
    if (anchor.current !== null && !visible.has(anchor.current)) anchor.current = null
    setIds(previous => {
      const next = new Set([...previous].filter(id => visible.has(id)))
      return next.size === previous.size ? previous : next
    })
  }, [rows, rowId])

  function toggle(index: number, range: boolean) {
    const key = rowId(ordered[index]!)
    const start = range ? ordered.findIndex(row => rowId(row) === anchor.current) : -1
    if (start < 0) anchor.current = key
    const from = start < 0 ? index : Math.min(start, index)
    const to = Math.max(start, index)
    const next = new Set(ids)
    for (const row of ordered.slice(from, to + 1)) {
      if (ids.has(key)) next.delete(rowId(row))
      else next.add(rowId(row))
    }
    setIds(next)
  }

  const content = (value: React.ReactNode) => typeof value === "string" ? <MiddleTruncate text={value} /> : value

  return (
    <div className="group/table relative min-w-0 w-full text-sm text-[color:var(--text-primary)]" data-more-start={edges.start} data-more-end={edges.end}>
      <div ref={scroller} role="region" aria-label={label} tabIndex={0} onScroll={updateEdges}
        className="isolate overflow-auto bg-[color:var(--bg-card)] overscroll-x-contain rounded-[var(--shape-rounded)] [scrollbar-gutter:stable] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-[color:var(--control-focus)]"
        // Scroll padding keeps a focused control out from under the pinned header and columns.
        style={{ maxHeight, scrollPaddingTop: "2.5rem", scrollPaddingLeft: checkWidth + (widths[0] ?? 0), scrollPaddingRight: endWidth }}>
        <table aria-label={label} className="table-fixed border-separate border-spacing-0 text-left whitespace-nowrap"
          style={{ width: Math.max(width, total) }}>
          <colgroup>
            {bulkActions && <col style={{ width: checkWidth }} />}
            {columns.map((column, index) => <col key={column.id} style={{ width: widths[index] }} />)}
            {actions && <col style={{ width: endWidth }} />}
          </colgroup>
          <thead>
            <tr>
              {bulkActions && <th className={HEAD + " left-0 z-3 text-center"}>
                <Checkbox ref={header} aria-label="Select all visible rows" disabled={!rows.length}
                  checked={all || (selected.length ? "indeterminate" : false)}
                  onCheckedChange={() => {
                    anchor.current = null
                    setIds(new Set(all ? [] : rows.map(rowId)))
                  }} />
              </th>}
              {columns.map((column, index) => (
                <th key={column.id} scope="col"
                  className={[HEAD, "px-3", index === 0 ? "z-3 " + EDGE_START : "z-2", column.align === "end" ? "text-right" : ""].join(" ")}
                  style={index === 0 ? { left: checkWidth } : undefined}
                  aria-sort={sort.id === column.id ? sort.descending ? "descending" : "ascending" : undefined}>
                  {column.compare ? (
                    // Ascending, descending, none [PATH-TABLE-SORT].
                    <button type="button" className="min-h-10 max-w-full cursor-pointer truncate" onClick={() =>
                      setSort(sort.id !== column.id ? { id: column.id, descending: false }
                        : sort.descending ? { id: "", descending: false } : { id: column.id, descending: true })}>
                      {column.label}<span aria-hidden className="inline-block w-4">{sort.id === column.id ? sort.descending ? "↓" : "↑" : ""}</span>
                    </button>
                  ) : <div className="truncate">{column.label}</div>}
                </th>
              ))}
              {actions && <th scope="col" className={HEAD + " right-0 z-3 " + EDGE_END}><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {ordered.map((row, index) => {
              const id = rowId(row)
              const active = ids.has(id) && !!bulkActions
              const buttons = actions?.(row)
              const cell = [density === "compact" ? "h-12" : "h-16", "border-b border-[color:var(--border-default)]"].join(" ")
              return (
                <tr key={id} data-selected={active} className="group/row hover:bg-[color:var(--bg-hover)] data-[selected=true]:bg-[color:var(--bg-info)]">
                  {bulkActions && <td className={[cell, PINNED, "left-0 z-1 text-center"].join(" ")}>
                    <Checkbox aria-label={'Select ' + rowLabel(row)} checked={active}
                      // Shift-click selects a range of rows, not the text between them.
                      onMouseDown={event => { if (event.shiftKey) event.preventDefault() }}
                      onClick={event => toggle(index, event.shiftKey)} />
                  </td>}
                  {columns.map((column, position) => (
                    <td key={column.id}
                      className={[cell, "overflow-hidden px-3", position === 0 ? PINNED + " z-1 " + EDGE_START : "", column.align === "end" ? "text-right tabular-nums" : ""].join(" ")}
                      style={position === 0 ? { left: checkWidth } : undefined}>
                      {content(column.cell(row))}
                    </td>
                  ))}
                  {buttons && <td className={[cell, PINNED, "right-0 z-1", EDGE_END].join(" ")}>
                    <div ref={index === 0 ? firstActions : undefined} className="ml-auto flex w-max items-center justify-end gap-4 px-3">
                      {!narrow && buttons.quick.map((action, slot) => <IconButton key={slot} size="icon-sm" {...action} />)}
                      {buttons.more}
                    </div>
                  </td>}
                </tr>
              )
            })}
          </tbody>
        </table>
        {!rows.length && <div role="status" className="sticky left-0 p-6 text-center">{empty}</div>}
      </div>
      {/* Always mounted: screen readers can miss a live region that arrives with its text already in it. */}
      {bulkActions && <span role="status" className="sr-only">{selected.length > 0 ? selected.length + " selected" : ""}</span>}
      {bulkActions && selected.length > 0 && (
        <div role="group" aria-label="Selection actions" className="sticky bottom-4 z-10 mx-auto mt-2 flex w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-[var(--shape-rounded)] bg-[color:var(--bg-always-dark)] px-4 py-2 text-[color:var(--text-on-dark)] shadow-[var(--shadow-large)]">
          <span>{selected.length} selected</span>
          {bulkActions(selected)}
          <button type="button" className="min-h-11 underline" onClick={() => {
            setIds(new Set())
            anchor.current = null
            header.current?.focus()
          }}>Clear selection</button>
        </div>
      )}
    </div>
  )
}
