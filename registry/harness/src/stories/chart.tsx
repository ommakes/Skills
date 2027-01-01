import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartMessage, ChartSkeleton, ChartTable, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Story } from "../frame"

const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact" }).format(value)
const whole = (value: number) => value.toLocaleString("en-US")

const visits = {
  current: { label: "This week", color: "var(--chart-1)", format: whole },
  previous: { label: "Last week", color: "var(--chart-muted)", format: whole, dashed: true },
} satisfies ChartConfig

const WEEK = [
  { day: "Mon", current: 1180, previous: 980 },
  { day: "Tue", current: 1320, previous: 1105 },
  { day: "Wed", current: 1275, previous: 1190 },
  { day: "Thu", current: 1490, previous: 1160 },
  { day: "Fri", current: 1610, previous: 1240 },
  { day: "Sat", current: 2140, previous: 1720 },
  { day: "Sun", current: 1870, previous: 1655 },
]

function Visits({ id }: { id: (name: string) => string }) {
  const [view, setView] = React.useState("chart")
  return (
    <Card>
      <CardHeader>
        <CardTitle>Class visits</CardTitle>
        <CardDescription>Dec 21 to 27, 2026, against the week before</CardDescription>
        <CardAction>
          <SegmentedControl aria-label={`View ${id("visits")}`} value={view} onValueChange={setView}>
            <SegmentedControlItem value="chart">Chart</SegmentedControlItem>
            <SegmentedControlItem value="table">Table</SegmentedControlItem>
          </SegmentedControl>
        </CardAction>
      </CardHeader>
      <CardContent>
        {view === "chart" ? (
          <ChartContainer config={visits} label="Class visits by day, this week against last week. Every day is up, and Saturday is highest at 2,140.">
            <LineChart data={WEEK} accessibilityLayer margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis width={40} domain={[0, 2500]} tickCount={6} tickLine={false} axisLine={false} tickFormatter={compact} />
              <ChartTooltip />
              <ChartLegend />
              <Line dataKey="current" type="monotone" stroke="var(--color-current)" strokeWidth={2} dot={false} animationDuration={300} />
              <Line dataKey="previous" type="monotone" stroke="var(--color-previous)" strokeWidth={2} strokeDasharray="4 4" dot={false} animationDuration={300} />
            </LineChart>
          </ChartContainer>
        ) : (
          <ChartTable config={visits} data={WEEK} xKey="day" xLabel="Day" label="Class visits" />
        )}
      </CardContent>
    </Card>
  )
}

const plans = { members: { label: "Members", color: "var(--chart-1)", format: whole } } satisfies ChartConfig
const PLANS = [
  { plan: "Unlimited", members: 412 },
  { plan: "Ten classes", members: 286 },
  { plan: "Drop-in", members: 164 },
  { plan: "Family", members: 73 },
]

const classes = {
  yoga: { label: "Yoga", color: "var(--chart-1)", format: whole },
  strength: { label: "Strength", color: "var(--chart-2)", format: whole },
  cycling: { label: "Cycling", color: "var(--chart-3)", format: whole },
  boxing: { label: "Boxing", color: "var(--chart-4)", format: whole },
  dance: { label: "Dance", color: "var(--chart-5)", format: whole },
} satisfies ChartConfig
const MONTHS = [
  { month: "Jul", yoga: 820, strength: 610, cycling: 540, boxing: 310, dance: 190 },
  { month: "Aug", yoga: 790, strength: 660, cycling: 520, boxing: 340, dance: 210 },
  { month: "Sep", yoga: 910, strength: 720, cycling: 480, boxing: 390, dance: 240 },
  { month: "Oct", yoga: 960, strength: 780, cycling: 450, boxing: 430, dance: 260 },
  { month: "Nov", yoga: 940, strength: 840, cycling: 430, boxing: 470, dance: 250 },
  { month: "Dec", yoga: 870, strength: 800, cycling: 390, boxing: 440, dance: 230 },
]

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="min-w-0">
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export const chart: Story = {
  title: "Chart",
  items: ["vois-chart"],
  render: ({ id }) => (
    <div className="flex min-w-0 flex-col gap-4">
      <Visits id={id} />
      <Panel title="Visits by class type">
        <ChartContainer config={classes} label="Visits by class type, July to December. Strength grew the most, from 610 to 800, while Cycling fell from 540 to 390.">
          <BarChart data={MONTHS} accessibilityLayer margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis width={40} tickLine={false} axisLine={false} tickFormatter={compact} />
            <ChartTooltip />
            <ChartLegend />
            {Object.keys(classes).map((key) => (
              <Bar key={key} dataKey={key} stackId="visits" fill={`var(--color-${key})`} stroke="var(--chart-surface)" strokeWidth={2} maxBarSize={40} animationDuration={300} />
            ))}
          </BarChart>
        </ChartContainer>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Members by plan">
          <ChartContainer config={plans} label="Members by plan. Unlimited leads with 412, then Ten classes with 286.">
            <BarChart data={PLANS} accessibilityLayer layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
              <XAxis type="number" hide domain={[0, "auto"]} />
              <YAxis type="category" dataKey="plan" width={80} tickLine={false} axisLine={false} />
              <ChartTooltip />
              <Bar dataKey="members" fill="var(--color-members)" radius={[0, 4, 4, 0]} maxBarSize={24} animationDuration={300} />
            </BarChart>
          </ChartContainer>
        </Panel>
        <Panel title="Refetching">
          <ChartContainer config={plans} refetching label="Members added by plan, while new data loads.">
            <AreaChart data={PLANS} accessibilityLayer margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="plan" tickLine={false} axisLine={false} />
              <YAxis width={40} tickLine={false} axisLine={false} />
              <ChartTooltip />
              <Area dataKey="members" type="linear" stroke="var(--color-members)" strokeWidth={2} fill="var(--color-members)" fillOpacity={0.1} isAnimationActive={false} />
            </AreaChart>
          </ChartContainer>
        </Panel>
        <Panel title="First load"><ChartSkeleton /></Panel>
        <Panel title="Failed">
          <ChartMessage role="alert"><p>We could not load this chart.</p><Button variant="secondary">Try again</Button></ChartMessage>
        </Panel>
      </div>
    </div>
  ),
}
