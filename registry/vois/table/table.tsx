// Vois Table: the simple table of vois-patterns [PATH-B-SIMPLE]. Replaces shadcn/ui's components/ui/table.tsx with the
// same parts: Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption. For bulk actions,
// pinned columns, paging or more than about 100 rows, use vois-data-table.
//
// From the Figma sets Table / Cell (Vois Core Design System, node 9920:2073) and Table / Column Header (9921:2063):
//   density: compact (row 48, header 40), balanced (61 and 54, the default) or spacious (72 and 64), set once on Table.
//     The odd sizes are Figma's: a 60 row plus its 1px line, and a 52 header plus its 2px line.
//   TableCell: 16/24 regular in --text-primary on --bg-surface, 12 at the sides and 8 above and below.
//   TableHead: 16/24 semibold in --text-subtle on a tinted fill, over a 2px --border-pretty line. (Figma's line is
//     --border-subtle, which read too strong at rest. FIGMA-TODO.md has the difference.)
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
// (DS-TABLE-003). In a container under 600px each row stacks: the first cell is the title and the rest sit under it
// [PATH-B-NARROW]. Pass `label` to a TableCell to name its value there. Sortable headers stay, as a row of buttons.
// narrow="keep" keeps the columns, for two or three short ones.
// The roles repeat what the elements already mean, because Safari drops a table's meaning once its display changes.
import * as React from "react"

import { cn } from "@/lib/utils"

function Table({
  className,
  density = "balanced",
  narrow = "stack",
  striped = false,
  ...props
}: React.ComponentProps<"table"> & {
  density?: "compact" | "balanced" | "spacious"
  /** Under 600px of container width: stack each row as a list item, or keep the columns. */
  narrow?: "stack" | "keep"
  /** Shades every other row. */
  striped?: boolean
}) {
  return (
    // The container is outside the table, so the table can read its width (DS-TABLE-008). It has a name only when rows
    // may stack: every @max-[37.5em]/stack class below looks for that name, and without it none of them applies.
    <div data-slot="table-container" className={cn("w-full min-w-0", narrow === "stack" && "@container/stack")}>
      <table
        role="table"
        data-slot="table"
        data-density={density}
        data-striped={striped ? "" : undefined}
        className={cn(
          // Separate borders, so a sticky header keeps its line (DS-TABLE-007).
          "group/table w-full table-fixed border-separate border-spacing-0 bg-[color:var(--bg-surface)] text-left",
          "font-[family-name:var(--font-family-system)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)] text-[color:var(--text-primary)]",
          // Stacked: the sections carry the fill, so the caption stays off it, as it does beside a real table.
          "@max-[37.5em]/stack:block @max-[37.5em]/stack:bg-transparent",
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
      className={cn("group/header @max-[37.5em]/stack:block @max-[37.5em]/stack:bg-[color:var(--bg-surface)]", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      role="rowgroup"
      data-slot="table-body"
      className={cn("@max-[37.5em]/stack:block @max-[37.5em]/stack:bg-[color:var(--bg-surface)]", className)}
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
      className={cn("font-[number:var(--font-weight-semi-bold)] @max-[37.5em]/stack:block @max-[37.5em]/stack:bg-[color:var(--bg-surface)]", className)}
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
        // Mixed from the text color, because --bg-subtle is the same as the card in the dark theme. As in vois-data-table.
        "in-[tbody]:group-data-[striped]/table:even:bg-[color:color-mix(in_srgb,var(--text-primary)_2.5%,var(--bg-surface))]",
        "in-[tbody]:hover:bg-[color:var(--bg-hover)] in-[tbody]:data-[state=selected]:bg-[color:var(--bg-info)]",
        // Stacked: the line moves from the cells to the row.
        "@max-[37.5em]/stack:flex @max-[37.5em]/stack:flex-col",
        "@max-[37.5em]/stack:in-[tbody]:border-b @max-[37.5em]/stack:in-[tbody]:border-[color:var(--border-pretty)] @max-[37.5em]/stack:not-in-[thead]:py-[var(--space-8)]",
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
    // The press area is the whole header cell, and at least 44 tall in the 40 compact header.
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
        "relative h-13.5 border-b-2 border-[color:var(--border-pretty)] px-[var(--space-12)] py-[var(--space-4)] text-left align-middle",
        "group-data-[density=compact]/table:h-10 group-data-[density=spacious]/table:h-16",
        "font-[family-name:var(--font-family-brand)] font-[number:var(--font-weight-semi-bold)] text-[color:var(--text-subtle)]",
        // The tint is see-through, so it lies on the card fill and rows do not show under a sticky header.
        "bg-[color:var(--bg-surface)] bg-[image:linear-gradient(var(--bg-hover),var(--bg-hover))]",
        "group-data-[sticky]/header:sticky group-data-[sticky]/header:top-[var(--app-header-h,0px)] group-data-[sticky]/header:z-1",
        align === "end" && "text-right",
        // Stacked: a header is for screen readers only, unless it sorts.
        sort
          ? "@max-[37.5em]/stack:flex @max-[37.5em]/stack:h-11! @max-[37.5em]/stack:w-auto @max-[37.5em]/stack:items-center @max-[37.5em]/stack:border-b-0 @max-[37.5em]/stack:bg-none"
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
        "h-15.25 border-b border-[color:var(--border-pretty)] px-[var(--space-12)] py-[var(--space-8)] text-left align-middle wrap-anywhere",
        "group-data-[density=compact]/table:h-12 group-data-[density=spacious]/table:h-18",
        rowHeader && "font-[number:var(--font-weight-regular)] in-[tfoot]:font-[number:var(--font-weight-semi-bold)]",
        align === "end" && "text-right",
        numeric && "font-[family-name:var(--font-family-mono)] font-[number:var(--font-weight-medium)] tabular-nums in-[tfoot]:font-[number:var(--font-weight-semi-bold)]",
        // The height is important, to win over the density.
        "@max-[37.5em]/stack:block @max-[37.5em]/stack:empty:hidden @max-[37.5em]/stack:h-auto! @max-[37.5em]/stack:border-b-0 @max-[37.5em]/stack:py-[var(--space-4)] @max-[37.5em]/stack:text-left",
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
        "caption-top pb-[var(--space-8)] text-left text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] text-[color:var(--text-secondary)]",
        "@max-[37.5em]/stack:block",
        className
      )}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption }
