// Vois Table: the simple table of vois-patterns [PATH-B-SIMPLE]. Replaces shadcn/ui's components/ui/table.tsx with the
// same parts: Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption. For bulk actions,
// pinned columns, paging or more than about 100 rows, use vois-data-table.
//
// From the Figma sets Table / Cell (Vois Core Design System, node 9920:2073) and Table / Column Header (9921:2063):
//   density: compact (row 32), balanced (44, the default) or spacious (56), set once on Table, with a 40 header in all
//     three (DS-TABLE-019). With a touch screen no row is under 48. Compact is for a mouse, for people who scan a lot.
//   TableCell: 16/24 regular in --text-primary on --bg-surface, 12 at the sides and 8 above and below (2 in compact).
//   TableHead: 16/24 semibold in --text-subtle.
//   frame: on by default. The header and the totals sit on a tinted, rounded frame (--table-frame) and the rows are one
//     card inside it, 4 in, so the header needs no line. Inside a Card the frame goes away by itself: the header is a
//     tinted strip over a 2px line, the lines run to the Card's edges, and the first column starts where the Card's own
//     text does. Nothing to set. frame={false} gives the plain table anywhere.
//   Lines between rows are --table-divider, which is --border-pretty in light and a step stronger in dark.
//   Hover and selected fill the whole row. For selected, set data-state="selected" on the TableRow, as in shadcn/ui.
//   align="end": right-aligned, in the header and the cell. For numbers.
//   numeric: the value in the mono font, 16/24 medium, semibold in a TableFooter (Figma's Mono Label Medium and Mono
//     Heading Small 3X), with tabular figures. On by default where align is "end". Set it on a number that sits at the
//     start, such as an ID, and numeric={false} on right-aligned words. The font is the brand slot --font-family-mono.
//   leading: Figma's Leading Checkbox and Leading Expand. A control before the content, 8 apart from it.
//   sort and onSort: the header becomes a button. Give every sortable column a `sort`, "none" for the ones not sorted.
//     Sorting the rows is yours. The icons are the Figma icons.
// Figma's Resizable and Has Filter are not built in. A filter button can go in the TableHead's children.
//
// Name the table with a TableCaption or an aria-label (DS-A11Y-033), and give each row a <TableCell rowHeader>.
// Columns share the width equally. Set a width on a TableHead (className="w-1/2") to change that (DS-TABLE-009).
//
// It never scrolls sideways and sets no overflow, so <TableHeader sticky> sticks to the page, below --app-header-h
// (DS-TABLE-003). The frame keeps it that way: it has no overflow either, and its fill is solid, so rows do not show
// through a stuck header. In a container under 600px each row stacks: the first cell is the title and the rest sit under it
// [PATH-B-NARROW]. Pass `label` to a TableCell to name its value there. Sortable headers stay, as a row of buttons.
// narrow="keep" keeps the columns, for two or three short ones.
// The roles repeat what the elements already mean, because Safari drops a table's meaning once its display changes.
import * as React from "react"

import { cn } from "@/lib/utils"

// How the table looks is a set of variables on its container, so the parts below have one class each and a table inside
// another table never takes the outer one's look. --card-inset is the Card's padding (vois-card sets it).
const PLAIN = [
  "w-[calc(100%_+_var(--card-inset,0px)_*_2)] mx-[calc(var(--card-inset,0px)_*_-1)] [--table-pad:var(--card-inset,var(--space-12))]",
  "[--table-section:var(--bg-surface)] [--table-corner:0px] [--table-shadow:0_0_0_0_transparent] [--table-caption:0_var(--card-inset,0px)_var(--space-8)]",
  "[--table-head-fill:var(--bg-surface)] [--table-head-tint:var(--bg-hover)] [--table-head-line:2px] [--table-body-end:1px] [--table-end:1px] in-data-[slot=card]:[--table-end:0px]",
  "[--table-clip-first:none] [--table-clip-last:none] [--table-clip-only:none]",
].join(" ")
// Everywhere but in a Card. The corners are concentric: the frame's less the 4 around the rows (DS-SURFACE-001). Rows are
// clipped to them. The fill is solid, the tint over the page color, so the same paint covers what scrolls under the header.
const FRAMED = [
  "not-in-data-[slot=card]:rounded-[var(--shape-rounded)] not-in-data-[slot=card]:p-[var(--space-4)] not-in-data-[slot=card]:bg-[color:var(--bg-background)] not-in-data-[slot=card]:bg-[image:linear-gradient(var(--table-frame),var(--table-frame))]",
  "not-in-data-[slot=card]:[--table-section:transparent] not-in-data-[slot=card]:[--table-corner:calc(var(--shape-rounded)_-_var(--space-4))] not-in-data-[slot=card]:[--table-shadow:var(--shadow-base)] not-in-data-[slot=card]:[--table-caption:var(--space-8)_var(--space-12)_0]",
  "not-in-data-[slot=card]:[--table-head-fill:var(--bg-background)] not-in-data-[slot=card]:[--table-head-tint:var(--table-frame)] not-in-data-[slot=card]:[--table-head-line:0px] not-in-data-[slot=card]:[--table-body-end:0px] not-in-data-[slot=card]:[--table-end:0px]",
  "not-in-data-[slot=card]:[--table-clip-first:inset(0_round_var(--table-corner)_var(--table-corner)_0_0)] not-in-data-[slot=card]:[--table-clip-last:inset(0_round_0_0_var(--table-corner)_var(--table-corner))] not-in-data-[slot=card]:[--table-clip-only:inset(0_round_var(--table-corner))]",
].join(" ")
// A compact cell clips a control's hit area to its row, so it does not cover the row above or below.
const DENSITY = {
  compact: "[--row-h:var(--table-row-h-dense)] [--row-py:2px] [--cell-overflow:clip] [@media(any-pointer:coarse)]:[--row-h:var(--hit-area-coarse)]",
  balanced: "[--row-h:var(--table-row-h-regular)] [--row-py:var(--space-8)] [--cell-overflow:visible] [@media(any-pointer:coarse)]:[--row-h:var(--hit-area-coarse)]",
  spacious: "[--row-h:var(--table-row-h-comfortable)] [--row-py:var(--space-8)] [--cell-overflow:visible]",
}

function Table({
  className,
  density = "balanced",
  frame = true,
  narrow = "stack",
  striped = false,
  ...props
}: React.ComponentProps<"table"> & {
  density?: "compact" | "balanced" | "spacious"
  /** The tinted frame around the table. A Card turns it off by itself, because the Card is the frame there. */
  frame?: boolean
  /** Under 600px of container width: stack each row as a list item, or keep the columns. */
  narrow?: "stack" | "keep"
  /** Shades every other row. */
  striped?: boolean
}) {
  return (
    // The container is outside the table, so the table can read its width (DS-TABLE-008). It has a name only when rows
    // may stack: every @max-[37.5em]/stack class below looks for that name, and without it none of them applies.
    <div data-slot="table-container" className={cn("min-w-0", PLAIN, frame && FRAMED, narrow === "stack" && "@container/stack")}>
      <table
        role="table"
        data-slot="table"
        data-density={density}
        data-striped={striped ? "" : undefined}
        className={cn(
          // Separate borders, so a sticky header keeps its line (DS-TABLE-007).
          // The Card's padding stops here, so a table inside this one does not reach for the Card's edges too.
          "group/table w-full table-fixed border-separate border-spacing-0 text-left [--card-inset:initial]",
          DENSITY[density],
          "font-[family-name:var(--font-family-system)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)] text-[color:var(--text-primary)]",
          "@max-[37.5em]/stack:block",
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, sticky = false, ...props }: React.ComponentProps<"thead"> & { sticky?: boolean }) {
  return (
    <thead
      role="rowgroup"
      data-slot="table-header"
      data-sticky={sticky ? "" : undefined}
      className={cn("group/header @max-[37.5em]/stack:block @max-[37.5em]/stack:bg-[color:var(--table-section)]", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      role="rowgroup"
      data-slot="table-body"
      className={cn(
        // The rows' card: its shadow lies under them, in a layer of its own.
        "relative isolate before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[var(--table-corner)] before:shadow-[var(--table-shadow)] before:content-['']",
        "@max-[37.5em]/stack:block",
        className
      )}
      {...props}
    />
  )
}

/** Totals. The same cells as the body, in semibold. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      role="rowgroup"
      data-slot="table-footer"
      className={cn("font-[number:var(--font-weight-semi-bold)] @max-[37.5em]/stack:block @max-[37.5em]/stack:bg-[color:var(--table-section)]", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      role="row"
      data-slot="table-row"
      className={cn(
        // A row's color is set once: --row-fill is its base and --row-tint the see-through state laid over it. To shade a
        // row yourself, give it a background class. The hover and selected tints still show on it.
        "bg-[color:var(--row-fill)] bg-[image:linear-gradient(var(--row-tint),var(--row-tint))] [--row-fill:var(--table-section)] [--row-tint:transparent] in-[tbody]:[--row-fill:var(--bg-surface)]",
        // Mixed from the text color, because --bg-subtle is the same as the card in the dark theme. As in vois-data-table.
        "in-[tbody]:group-data-[striped]/table:even:[--row-fill:color-mix(in_srgb,var(--text-primary)_2.5%,var(--bg-surface))]",
        "in-[tbody]:hover:[--row-tint:var(--bg-hover)] in-[tbody]:data-[state=selected]:[--row-tint:var(--bg-info)]",
        // The line under the row. The last one goes where the frame or a Card draws the edge.
        "[--row-line:1px] [tbody:not(:last-child)>&:last-child]:[--row-line:var(--table-body-end)] [:is(tbody,tfoot):last-child>&:last-child]:[--row-line:var(--table-end)]",
        "[tbody>&:first-child:not(:last-child)]:[clip-path:var(--table-clip-first)] [tbody>&:last-child:not(:first-child)]:[clip-path:var(--table-clip-last)] [tbody>&:only-child]:[clip-path:var(--table-clip-only)]",
        // Stacked: the line moves from the cells to the row.
        "@max-[37.5em]/stack:flex @max-[37.5em]/stack:flex-col",
        "@max-[37.5em]/stack:in-[tbody]:border-b-[length:var(--row-line)] @max-[37.5em]/stack:in-[tbody]:border-[color:var(--table-divider)] @max-[37.5em]/stack:not-in-[thead]:py-[var(--space-8)]",
        "@max-[37.5em]/stack:in-[thead]:flex-row @max-[37.5em]/stack:in-[thead]:flex-wrap",
        className
      )}
      {...props}
    />
  )
}

type Sort = "ascending" | "descending" | "none"

const SORT_ICONS: Record<Sort, string> = {
  none: "M17.0306 15.9695C17.1003 16.0391 17.1556 16.1218 17.1933 16.2129C17.2311 16.3039 17.2505 16.4015 17.2505 16.5001C17.2505 16.5987 17.2311 16.6963 17.1933 16.7873C17.1556 16.8784 17.1003 16.9611 17.0306 17.0307L12.5306 21.5307C12.4609 21.6005 12.3782 21.6558 12.2871 21.6935C12.1961 21.7313 12.0985 21.7507 11.9999 21.7507C11.9014 21.7507 11.8038 21.7313 11.7127 21.6935C11.6217 21.6558 11.539 21.6005 11.4693 21.5307L6.9693 17.0307C6.82857 16.89 6.74951 16.6991 6.74951 16.5001C6.74951 16.3011 6.82857 16.1102 6.9693 15.9695C7.11003 15.8287 7.30091 15.7497 7.49993 15.7497C7.69895 15.7497 7.88982 15.8287 8.03055 15.9695L11.9999 19.9398L15.9693 15.9695C16.039 15.8997 16.1217 15.8444 16.2127 15.8067C16.3038 15.7689 16.4014 15.7495 16.4999 15.7495C16.5985 15.7495 16.6961 15.7689 16.7871 15.8067C16.8782 15.8444 16.9609 15.8997 17.0306 15.9695ZM8.03055 8.03073L11.9999 4.06041L15.9693 8.03073C16.11 8.17146 16.3009 8.25052 16.4999 8.25052C16.699 8.25052 16.8898 8.17146 17.0306 8.03073C17.1713 7.89 17.2503 7.69912 17.2503 7.5001C17.2503 7.30108 17.1713 7.11021 17.0306 6.96948L12.5306 2.46948C12.4609 2.39974 12.3782 2.34442 12.2871 2.30668C12.1961 2.26894 12.0985 2.24951 11.9999 2.24951C11.9014 2.24951 11.8038 2.26894 11.7127 2.30668C11.6217 2.34442 11.539 2.39974 11.4693 2.46948L6.9693 6.96948C6.82857 7.11021 6.74951 7.30108 6.74951 7.5001C6.74951 7.69912 6.82857 7.89 6.9693 8.03073C7.11003 8.17146 7.30091 8.25052 7.49993 8.25052C7.69895 8.25052 7.88982 8.17146 8.03055 8.03073Z",
  ascending: "M5.29289 10.2929C4.90237 10.6834 4.90237 11.3166 5.29289 11.7071C5.68342 12.0976 6.31658 12.0976 6.70711 11.7071L11 7.41421L11 19.05C11 19.5747 11.4477 20 12 20C12.5523 20 13 19.5747 13 19.05L13 7.41421L17.2929 11.7071C17.6834 12.0976 18.3166 12.0976 18.7071 11.7071C19.0976 11.3166 19.0976 10.6834 18.7071 10.2929L12.7071 4.29289C12.3166 3.90237 11.6834 3.90237 11.2929 4.29289L5.29289 10.2929Z",
  descending: "M18.7071 13.7071C19.0976 13.3166 19.0976 12.6834 18.7071 12.2929C18.3166 11.9024 17.6834 11.9024 17.2929 12.2929L13 16.5858L13 4.95C13 4.42533 12.5523 4 12 4C11.4477 4 11 4.42533 11 4.95L11 16.5858L6.70711 12.2929C6.31658 11.9024 5.68342 11.9024 5.29289 12.2929C4.90237 12.6834 4.90237 13.3166 5.29289 13.7071L11.2929 19.7071C11.6834 20.0976 12.3166 20.0976 12.7071 19.7071L18.7071 13.7071Z",
}

type CellProps = {
  /** "end" for numbers. */
  align?: "start" | "end"
  /** A control before the content, such as a Checkbox or a button that expands the row. */
  leading?: React.ReactNode
}

/** A control and the content beside it, 8 apart. Without a control the content is left as it is. */
function withLeading(leading: React.ReactNode, children: React.ReactNode, align: CellProps["align"]) {
  if (!leading) return children
  return (
    <div className={cn("flex min-w-0 items-center gap-[var(--space-8)]", align === "end" && "justify-end")}>
      {leading}
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function TableHead({
  className,
  align = "start",
  leading,
  sort,
  onSort,
  children,
  ...props
}: Omit<React.ComponentProps<"th">, "align"> & CellProps & {
  /** Makes the column sortable. "none" when the rows are sorted by another column. */
  sort?: Sort
  onSort?: () => void
}) {
  const content = sort ? (
    // The press area is the whole header cell, and at least 44 tall in the 40 header.
    <button
      type="button"
      data-slot="table-sort"
      onClick={onSort}
      className={cn(
        "inline-flex max-w-full cursor-pointer items-center gap-[var(--space-4)] rounded-[var(--shape-subtle)] text-left before:absolute before:inset-x-0 before:-inset-y-0.5",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--control-focus)]",
        align === "end" && "text-right"
      )}
    >
      <span className="min-w-0">{children}</span>
      <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" clipRule="evenodd" aria-hidden="true" className="size-4 shrink-0">
        <path d={SORT_ICONS[sort]} />
      </svg>
    </button>
  ) : children
  return (
    <th
      scope="col"
      role="columnheader"
      data-slot="table-head"
      data-sortable={sort ? "" : undefined}
      // Only the sorted column says so (DS-TABLE-015).
      aria-sort={sort && sort !== "none" ? sort : undefined}
      className={cn(
        "relative h-[var(--table-header-h)] border-b-[length:var(--table-head-line)] border-[color:var(--table-divider)] px-[var(--space-12)] py-[var(--space-4)] text-left align-middle first:pl-[var(--table-pad)] last:pr-[var(--table-pad)]",
        "font-[family-name:var(--font-family-brand)] font-[number:var(--font-weight-semi-bold)] text-[color:var(--text-subtle)]",
        // The tint is see-through, so it lies on a solid fill and rows do not show under a sticky header.
        "bg-[color:var(--table-head-fill)] bg-[image:linear-gradient(var(--table-head-tint),var(--table-head-tint))]",
        "group-data-[sticky]/header:sticky group-data-[sticky]/header:top-[var(--app-header-h,0px)] group-data-[sticky]/header:z-1",
        align === "end" && "text-right",
        // Stacked: a header is for screen readers only, unless it sorts.
        sort
          ? "@max-[37.5em]/stack:flex @max-[37.5em]/stack:h-11! @max-[37.5em]/stack:w-auto @max-[37.5em]/stack:items-center @max-[37.5em]/stack:border-b-0 @max-[37.5em]/stack:bg-transparent @max-[37.5em]/stack:bg-none @max-[37.5em]/stack:px-[var(--table-pad)]"
          : "@max-[37.5em]/stack:sr-only",
        className
      )}
      {...props}
    >
      {withLeading(leading, content, align)}
    </th>
  )
}

function TableCell({
  className,
  align = "start",
  numeric = align === "end",
  leading,
  rowHeader = false,
  label,
  children,
  ...props
}: Omit<React.ComponentProps<"td">, "align"> & CellProps & {
  /** The cell that names its row, usually the first. It becomes a <th scope="row"> and looks the same. */
  rowHeader?: boolean
  /** Sets the value in the mono font (DS-TYPOGRAPHY-003). On by default with align="end". */
  numeric?: boolean
  /** The column's name, shown before the value when the row is stacked. Leave it out where the value explains itself. */
  label?: string
}) {
  const Cell = rowHeader ? "th" : "td"
  return (
    <Cell
      scope={rowHeader ? "row" : undefined}
      role={rowHeader ? "rowheader" : "cell"}
      data-slot="table-cell"
      data-label={label}
      data-numeric={numeric ? "" : undefined}
      className={cn(
        // A long word breaks instead of widening the table.
        "h-[var(--row-h)] border-b-[length:var(--row-line)] border-[color:var(--table-divider)] px-[var(--space-12)] py-[var(--row-py)] text-left align-middle wrap-anywhere first:pl-[var(--table-pad)] last:pr-[var(--table-pad)] [overflow:var(--cell-overflow)]",
        rowHeader && "font-[number:var(--font-weight-regular)] in-[tfoot]:font-[number:var(--font-weight-semi-bold)]",
        align === "end" && "text-right",
        numeric && "font-[family-name:var(--font-family-mono)] font-[number:var(--font-weight-medium)] tabular-nums in-[tfoot]:font-[number:var(--font-weight-semi-bold)]",
        "@max-[37.5em]/stack:block @max-[37.5em]/stack:empty:hidden @max-[37.5em]/stack:h-auto @max-[37.5em]/stack:border-b-0 @max-[37.5em]/stack:px-[var(--table-pad)] @max-[37.5em]/stack:py-[var(--space-4)] @max-[37.5em]/stack:text-left",
        "@max-[37.5em]/stack:first:font-[number:var(--font-weight-medium)] @max-[37.5em]/stack:not-first:text-[color:var(--text-secondary)]",
        // The empty text after the slash keeps screen readers from reading the name twice: the header gives it to them.
        "@max-[37.5em]/stack:data-label:before:mr-[var(--space-8)] @max-[37.5em]/stack:data-label:before:font-[family-name:var(--font-family-system)] @max-[37.5em]/stack:data-label:before:font-[number:var(--font-weight-regular)] @max-[37.5em]/stack:data-label:before:content-[attr(data-label)_/_'']",
        className
      )}
      {...props}
    >
      {withLeading(leading, children, align)}
    </Cell>
  )
}

/** The table's name, above it. Add className="sr-only" when a heading next to the table already shows it. */
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "caption-top p-[var(--table-caption)] text-left text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] text-[color:var(--text-secondary)]",
        "@max-[37.5em]/stack:block",
        className
      )}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption }
