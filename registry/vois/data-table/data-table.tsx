"use client"

import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { IconButton, type IconButtonProps } from "@/components/ui/icon-button"

export type DataColumn<T> = {
  id: string
  label: string
  cell: (row: T) => React.ReactNode
  compare?: (a: T, b: T) => number
}

type Action = Pick<IconButtonProps, "icon" | "label" | "onClick" | "disabled" | "aria-pressed">

export type DataTableProps<T> = {
  label: string
  rows: readonly T[]
  rowId: (row: T) => string
  rowLabel: (row: T) => string
  columns: readonly DataColumn<T>[]
  density?: "compact" | "relaxed"
  /** Quick actions hide when the table is narrow, so repeat them inside `more`. */
  actions?: (row: T) => { quick: [Action, Action], more: React.ReactNode }
  bulkActions?: (selected: T[]) => React.ReactNode
  empty?: React.ReactNode
}

export function DataTable<T>({
  label, rows, rowId, rowLabel, columns, density = "compact", actions, bulkActions, empty = "No results",
}: DataTableProps<T>) {
  const [sort, setSort] = React.useState({ id: "", descending: false })
  const [ids, setIds] = React.useState(new Set<string>())
  const anchor = React.useRef<string | null>(null)
  const header = React.useRef<HTMLButtonElement>(null)
  const compare = columns.find(column => column.id === sort.id)?.compare
  const ordered = compare ? [...rows].sort((a, b) => sort.descending ? compare(b, a) : compare(a, b)) : rows
  const selected = ordered.filter(row => ids.has(rowId(row)))
  const all = selected.length > 0 && selected.length === rows.length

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

  return (
    <div className="@container relative min-w-0 w-full text-sm text-[color:var(--text-primary)]">
      <div className="overflow-x-auto rounded-[var(--shape-rounded)]">
        <table aria-label={label} className="w-full border-collapse text-left whitespace-nowrap">
          <thead className="bg-[color:var(--bg-subtle)]">
            <tr>
              {bulkActions && <th className="size-12 text-center">
                <Checkbox ref={header} aria-label="Select all visible rows" disabled={!rows.length}
                  checked={all || (selected.length ? "indeterminate" : false)}
                  onCheckedChange={() => {
                    anchor.current = null
                    setIds(new Set(all ? [] : rows.map(rowId)))
                  }} />
              </th>}
              {columns.map(column => (
                <th key={column.id} scope="col" className="h-11 px-3 font-medium"
                  aria-sort={sort.id === column.id ? sort.descending ? "descending" : "ascending" : undefined}>
                  {column.compare ? (
                    <button type="button" className="min-h-11 cursor-pointer" onClick={() =>
                      setSort({ id: column.id, descending: sort.id === column.id && !sort.descending })}>
                      {column.label}<span aria-hidden className="inline-block w-4">{sort.id === column.id ? sort.descending ? "↓" : "↑" : ""}</span>
                    </button>
                  ) : column.label}
                </th>
              ))}
              {actions && <th scope="col"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {ordered.map((row, index) => {
              const id = rowId(row)
              const active = ids.has(id) && !!bulkActions
              const buttons = actions?.(row)
              return (
                <tr key={id} data-selected={active} className="group/row border-b border-[color:var(--border-default)] hover:bg-[color:var(--bg-hover)] data-[selected=true]:bg-[color:var(--bg-info)]">
                  {bulkActions && <td className="min-w-12 text-center">
                    <Checkbox aria-label={'Select ' + rowLabel(row)} checked={active}
                      onClick={event => toggle(index, event.shiftKey)} />
                  </td>}
                  {columns.map(column => (
                    <td key={column.id} className={density === "compact" ? "h-12 px-3" : "h-16 px-3"}>
                      {column.cell(row)}
                    </td>
                  ))}
                  {/* Tint the whole cell. The tokens are see-through, so they sit as an image over a solid base. */}
                  {buttons && <td className="sticky right-0 w-px bg-[color:var(--bg-card)] group-hover/row:bg-[image:linear-gradient(var(--bg-hover),var(--bg-hover))] group-data-[selected=true]/row:bg-[image:linear-gradient(var(--bg-info),var(--bg-info))]">
                    <div className="group/actions flex items-center justify-end gap-4 px-3">
                      {/* Keep both slots in layout so More never shifts. Touch defaults to visible. Narrow tables show More only. */}
                      <div className="flex gap-4 @max-[30rem]:hidden transition-[opacity,translate] duration-[var(--motion-duration-fast)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:translate-x-1 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 group-hover/row:pointer-events-auto group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-within/row:pointer-events-auto group-focus-within/row:translate-x-0 group-focus-within/row:opacity-100 group-has-[[aria-expanded=true]]/actions:opacity-100 group-has-[[aria-expanded=true]]/actions:translate-x-0">
                        {buttons.quick.map((action, slot) => <IconButton key={slot} size="icon-sm" {...action} />)}
                      </div>
                      {buttons.more}
                    </div>
                  </td>}
                </tr>
              )
            })}
          </tbody>
        </table>
        {!rows.length && <div role="status" className="p-6 text-center">{empty}</div>}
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
