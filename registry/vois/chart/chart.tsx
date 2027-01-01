"use client"

// Vois Chart: a theme-aware frame around Recharts, in the shape of shadcn/ui's components/ui/chart.tsx, which it
// replaces. Pick the form with vois-dataviz first. Then draw it with Recharts' own parts (LineChart, Bar, XAxis) inside a
// ChartContainer. Parts: ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, plus
// ChartTable, ChartSkeleton and ChartMessage. There is no Figma chart component yet, so the look follows
// vois-dataviz/references/implementation.md.
//
//   config: one entry per series key: label, color, format, dashed. The plot, tooltip, legend and table all read it
//     (DV-SUSTAIN-001). Its color is then --color-<key>, so a filter never repaints the others (DV-COLOR-004).
//     A key becomes part of a CSS name, so use letters, digits, - and _ only.
//   label: what the chart shows, in words, for people who can't see it (DV-A11Y-003). Say the finding, not "Line chart".
//     Only a sparkline beside its own number goes without: pass aria-hidden there, and accessibilityLayer={false} on the
//     Recharts chart so Tab skips it.
//   ChartTable: the same data as a table, for a Chart or Table switch in the card's header (DV-A11Y-004).
//   refetching: keeps the chart in view and dims it while new data loads (DV-FILTER-008).
//   ChartSkeleton (first load) and ChartMessage (empty or failed) fill the same 240 frame, so nothing jumps
//     (DV-STATE-001 to 003). For another height, give all of them the same class, such as h-80.
//
// Colors: a series color is a token, never a value (DV-COLOR-001). Use --chart-1 to --chart-8 in order, and --chart-muted for
// what a series is compared with. vois-dataviz/references/implementation.md lists the rest: one amount, two directions, status.
// The grid, axis, labels and surface read --chart-grid, --chart-axis, --chart-label and --chart-surface. Each names the system
// token it points at as a backup, for an app whose vois-tokens.css is older than the chart colors. Series colors have no
// backup: in such an app --chart-1 to --chart-5 are still shadcn's, so take the new token file first.
//
// Unlike shadcn's file: `theme` is gone, because a token already has its dark value; colors are set as a style, not in an
// injected <style>; the plot keeps its focus ring, because the arrow keys move through its points; and ChartTooltip
// and ChartLegend bring their own content.
import * as React from "react"
import * as RechartsPrimitive from "recharts"

import { cn } from "@/lib/utils"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export type ChartConfig = Record<
  string,
  {
    /** The name people read. */
    label: string
    /** A token, such as "var(--chart-1)". */
    color?: string
    /** One format for this metric everywhere it shows (DV-CONSIST-001). Default: the reader's own number format. */
    format?: (value: number) => string
    /** Draws the key as a dashed line. Set it when the line has a strokeDasharray, as a forecast or last period does. */
    dashed?: boolean
  }
>

const ChartContext = React.createContext<ChartConfig | null>(null)

function useChart() {
  const config = React.useContext(ChartContext)
  if (!config) throw new Error("useChart must be used within a <ChartContainer />")
  return config
}

const own = (config: ChartConfig, key: unknown) =>
  typeof key === "string" && Object.hasOwn(config, key) ? config[key] : undefined

function formatValue(value: unknown, format?: (value: number) => string) {
  // A missing value is not a zero (DV-HONEST-008).
  if (value === null || value === undefined || value === "") return "No data"
  if (typeof value !== "number") return String(value)
  return format ? format(value) : value.toLocaleString()
}

const FRAME = "h-60 w-full min-w-0"

function ChartContainer({
  config,
  label,
  refetching = false,
  className,
  style,
  children,
  ...props
}: Omit<React.ComponentProps<"figure">, "children"> & {
  config: ChartConfig
  refetching?: boolean
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"]
} & ({ label: string } | { label?: undefined; "aria-hidden": true })) {
  const colors = Object.fromEntries(
    Object.entries(config).flatMap(([key, { color }]) => (color ? [[`--color-${key}`, color]] : []))
  )
  return (
    <ChartContext.Provider value={config}>
      <figure
        data-slot="chart"
        aria-busy={refetching || undefined}
        style={{ ...colors, ...style } as React.CSSProperties}
        className={cn(
          FRAME,
          "relative text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)]",
          // Each rule replaces one of Recharts' own default grays, so a color you set yourself still wins. Recharts writes a
          // text color as a style, which is why those two are important.
          "[&_.recharts-text[fill='#666']]:fill-[color:var(--chart-label,var(--text-secondary))]! [&_.recharts-text[fill='#808080']]:fill-[color:var(--chart-label,var(--text-secondary))]!",
          "[&_[stroke='#ccc']]:stroke-[color:var(--chart-grid,var(--border-pretty))] [&_.recharts-cartesian-axis_line[stroke='#666']]:stroke-[color:var(--chart-axis,var(--border-subtle))]",
          "[&_.recharts-tooltip-cursor[stroke='#ccc']]:stroke-[color:var(--chart-axis,var(--border-subtle))] [&_.recharts-tooltip-cursor[fill='#ccc']]:fill-[color:var(--bg-hover)]",
          // The ring of a marker and the gap between slices are the color the plot sits on (DV-CLARITY-006).
          "[&_[stroke='#fff']]:stroke-[color:var(--chart-surface,var(--bg-surface))]",
          "[&_.recharts-surface]:rounded-[var(--shape-subtle)] [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-offset-2 [&_.recharts-surface:focus-visible]:outline-[color:var(--control-focus)]",
          "motion-safe:transition-opacity motion-safe:duration-[var(--motion-duration-fast)]",
          refetching && "opacity-60",
          className
        )}
        {...props}
      >
        {label && <figcaption className="sr-only">{label}</figcaption>}
        {/* The size before the first measurement, on the server too. */}
        <RechartsPrimitive.ResponsiveContainer initialDimension={{ width: 320, height: 240 }}>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </figure>
    </ChartContext.Provider>
  )
}

type Item = {
  dataKey?: unknown
  name?: unknown
  value?: unknown
  color?: string
  fill?: unknown
  type?: string
  payload?: Record<string, unknown>
}

/** A series is found by its key. A slice of a pie has one shared key, so it is found by its name. */
function seriesOf(config: ChartConfig, item: Item) {
  return own(config, [item.dataKey, item.name, item.value].find((candidate) => own(config, candidate)))
}

function ChartKey({ color, dashed }: { color?: string; dashed?: boolean }) {
  if (dashed) {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 2" className="h-0.5 w-4 shrink-0">
        <path d="M0 1h16" strokeWidth="2" strokeDasharray="4 2" style={{ stroke: color }} />
      </svg>
    )
  }
  return <span aria-hidden="true" className="size-2 shrink-0 rounded-[2px]" style={{ background: color }} />
}

/** One tooltip that lists every series at the pointer or the focused point (DV-INTERACT-001). */
function ChartTooltip({ content, ...props }: React.ComponentProps<typeof RechartsPrimitive.Tooltip>) {
  return <RechartsPrimitive.Tooltip isAnimationActive={false} content={content ?? <ChartTooltipContent />} {...props} />
}

function ChartTooltipContent({
  active,
  payload,
  label,
  labelFormatter,
  hideLabel = false,
  className,
}: {
  // Recharts passes these three.
  active?: boolean
  payload?: readonly Item[]
  label?: React.ReactNode
  /** Turns the x value into the heading, such as a full date with its year. */
  labelFormatter?: (label: React.ReactNode) => React.ReactNode
  hideLabel?: boolean
  className?: string
}) {
  const config = useChart()
  const items = (payload ?? []).filter((item) => item.type !== "none")
  if (!active || !items.length) return null
  const heading = labelFormatter ? labelFormatter(label) : label
  return (
    <div
      role="status"
      data-slot="chart-tooltip"
      className={cn(
        "grid min-w-32 gap-[var(--space-4)] rounded-[var(--shape-rounded)] px-[var(--space-12)] py-[var(--space-8)]",
        "bg-[color:var(--elevation-surface-popup)] text-[color:var(--text-secondary)] shadow-[inset_0_0_0_1px_var(--border-pretty),var(--shadow-small)]",
        "text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)]",
        className
      )}
    >
      {!hideLabel && heading !== undefined && heading !== "" && (
        <p className="font-[number:var(--font-weight-medium)] text-[color:var(--text-primary)]">{heading}</p>
      )}
      {items.map((item, index) => {
        const series = seriesOf(config, item)
        const fill = item.payload?.fill
        return (
          <div key={index} className="flex items-center gap-[var(--space-8)]">
            <ChartKey dashed={series?.dashed} color={series?.color ?? (typeof fill === "string" ? fill : item.color)} />
            <span className="mr-auto">{series?.label ?? String(item.name ?? "")}</span>
            <span className="pl-[var(--space-8)] font-[number:var(--font-weight-medium)] text-[color:var(--text-primary)] tabular-nums">
              {/* A slice takes the format of the measure it is a part of. */}
              {formatValue(item.value, own(config, item.dataKey)?.format ?? series?.format)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** Needed for two series or more. One series is named by the title (DV-CLARITY-004). */
function ChartLegend({ content, ...props }: Omit<React.ComponentProps<typeof RechartsPrimitive.Legend>, "ref">) {
  // Recharts sorts the names by letter. null keeps the order the series are drawn in, which is the order of their colors.
  return <RechartsPrimitive.Legend itemSorter={null} content={content ?? <ChartLegendContent />} {...props} />
}

function ChartLegendContent({ payload, className }: { payload?: readonly Item[]; className?: string }) {
  const config = useChart()
  const items = (payload ?? []).filter((item) => item.type !== "none")
  if (!items.length) return null
  return (
    <ul
      data-slot="chart-legend"
      className={cn("flex flex-wrap items-center justify-center gap-x-[var(--space-16)] gap-y-[var(--space-4)] pt-[var(--space-12)] text-[color:var(--chart-label,var(--text-secondary))]", className)}
    >
      {items.map((item, index) => {
        const series = seriesOf(config, item)
        return (
          <li key={index} className="flex items-center gap-[var(--space-8)]">
            <ChartKey dashed={series?.dashed} color={series?.color ?? item.color} />
            {series?.label ?? String(item.value ?? "")}
          </li>
        )
      })}
    </ul>
  )
}

/** The chart's data as a table, one column per series in the config (DV-A11Y-004). */
function ChartTable<Row extends object>({
  config,
  data,
  xKey,
  xLabel,
  xFormat = String,
  label,
  ...props
}: Omit<React.ComponentProps<typeof Table>, "children"> & {
  config: ChartConfig
  data: readonly Row[]
  /** The field the chart has on its x axis, or the category. */
  xKey: keyof Row & string
  /** That column's heading, such as "Day". */
  xLabel: string
  xFormat?: (value: Row[keyof Row & string]) => string
  /** The table's name. Use the chart's title. */
  label: string
}) {
  const keys = Object.keys(config).filter((key) => data.some((row) => key in row))
  return (
    <Table density="compact" narrow="keep" {...props}>
      <TableCaption className="sr-only">{label}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{xLabel}</TableHead>
          {keys.map((key) => <TableHead key={key} align="end">{config[key]!.label}</TableHead>)}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row, index) => (
          <TableRow key={index}>
            <TableCell rowHeader>{xFormat(row[xKey])}</TableCell>
            {keys.map((key) => (
              <TableCell key={key} align="end">{formatValue((row as Record<string, unknown>)[key], config[key]!.format)}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const BARS = ["h-2/5", "h-3/5", "h-1/2", "h-4/5", "h-3/4", "h-full", "h-2/3"]

/** The first load. The same frame as the chart, so the page does not move when the data arrives. */
function ChartSkeleton({ className, label = "Loading chart", ...props }: React.ComponentProps<"div"> & { label?: string }) {
  return (
    <div role="status" data-slot="chart-skeleton" className={cn(FRAME, "flex items-end gap-[var(--space-12)] motion-safe:animate-pulse", className)} {...props}>
      <span className="sr-only">{label}</span>
      {BARS.map((height) => (
        <span key={height} aria-hidden="true" className={cn("flex-1 rounded-t-[var(--radii-4)] bg-[color:var(--bg-recessed-strong)]", height)} />
      ))}
    </div>
  )
}

/** In place of the chart when there is nothing to draw: why, and what to do about it. For a failed load pass role="alert". */
function ChartMessage({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="status"
      data-slot="chart-message"
      className={cn(
        FRAME,
        "flex flex-col items-center justify-center gap-[var(--space-12)] text-center text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] text-[color:var(--text-secondary)]",
        className
      )}
      {...props}
    />
  )
}

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, ChartTable, ChartSkeleton, ChartMessage, useChart }
