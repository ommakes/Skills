"use client"

// Vois Filters: one button that holds every filter of a list, and chips for the ones in use
// [PATH-TABLE-FILTER-SIMPLE]. Use it when a button per filter does not fit, and always on a phone.
// Below sm the button is an icon button named Filters with the count as a badge. It opens a right drawer,
// which is the whole screen on a phone [PATH-PAGE-SORT-FILTER]. A choice applies at once, so the footer button
// only closes, and says how many rows are behind it.
import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from "@/components/ui/drawer"
import { IconButton } from "@/components/ui/icon-button"

export type AppliedFilter = {
  id: string
  /** The field and its value, such as "Status: Active". */
  label: string
  onRemove: () => void
}

export type FiltersProps = {
  /** The filters in use. Its length is the count on the button. */
  applied: readonly AppliedFilter[]
  onClear: () => void
  /** How many rows match now. Leave it out when it is not known, and the footer says Done. */
  results?: number
  /** The controls, one group per field. Apply each choice as it is made. */
  children: React.ReactNode
}

const FUNNEL = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>

function Filters({ applied, onClear, results, children }: FiltersProps) {
  const [open, setOpen] = React.useState(false)
  // There are two buttons, one per width, so focus goes back to the one that was used.
  const opener = React.useRef<HTMLButtonElement | null>(null)
  const count = applied.length
  const name = count ? `Filters, ${count} applied` : "Filters"
  const show = (event: React.MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget
    setOpen(true)
  }
  return (
    <>
      <IconButton data-slot="filters-trigger" className="relative sm:hidden" variant="outline" tooltip={false} label={name}
        aria-haspopup="dialog" aria-expanded={open} onClick={show}
        icon={<span className="contents">
          {FUNNEL}
          {count > 0 && <Badge className="absolute -top-2 -right-2">{count}</Badge>}
        </span>} />
      <Button data-slot="filters-trigger" className="max-sm:hidden" variant="secondary" aria-label={name}
        aria-haspopup="dialog" aria-expanded={open} onClick={show}>
        {FUNNEL}
        Filters
        {count > 0 && <Badge>{count}</Badge>}
      </Button>
      <Drawer direction="right" open={open} onOpenChange={setOpen}>
        <DrawerContent onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus() }}>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Each choice applies at once.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>{children}</DrawerBody>
          <DrawerFooter>
            <Button variant="ghost" disabled={!count} onClick={onClear}>Clear filters</Button>
            <Button onClick={() => setOpen(false)}>
              {results === undefined ? "Done" : results === 1 ? "Show 1 result" : `Show ${results} results`}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

/** The filters in use, as dismissible chips. Put it under the toolbar. */
function FilterChips({ applied, onClear }: Pick<FiltersProps, "applied" | "onClear">) {
  const list = React.useRef<HTMLDivElement>(null)
  const next = React.useRef<number | null>(null)
  // The chip that was pressed is gone, so focus moves to its neighbor, or to the group when none is left.
  React.useLayoutEffect(() => {
    if (next.current === null) return
    const chips = list.current?.querySelectorAll<HTMLButtonElement>("[data-filter-chip]")
    const target = chips?.[Math.min(next.current, chips.length - 1)] ?? list.current
    next.current = null
    target?.focus()
  })
  return (
    <div ref={list} role="group" aria-label="Applied filters" tabIndex={-1} data-slot="filter-chips"
      className="flex flex-wrap items-center gap-4 focus-visible:outline-2 focus-visible:outline-[color:var(--control-focus)] empty:hidden">
      {applied.map((filter, index) => (
        <Button key={filter.id} data-filter-chip variant="secondary" size="sm" aria-label={"Remove filter " + filter.label}
          onClick={() => { next.current = index; filter.onRemove() }}>
          {filter.label}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </Button>
      ))}
      {applied.length > 0 && <Button variant="ghost" size="sm" onClick={() => { next.current = 0; onClear() }}>Clear filters</Button>}
    </div>
  )
}

export { Filters, FilterChips }
