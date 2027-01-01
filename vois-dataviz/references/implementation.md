# Implementation in the Vois stack

How to turn a chosen form into code that follows the rules. The stack is Chart (Recharts under the hood), Tailwind v4 or StyleX, and Motion. If the app has no Chart, install the registry's:

```
cd <your app> && yes n | npx shadcn@4.23.0 add https://registry.voisdesign.com/r/vois-chart.json
```

`vois-chart` keeps shadcn's part names (`ChartContainer`, `ChartTooltip`, `ChartLegend`) and adds the text alternative, the table view and the loading, empty and failed states used below. An app with shadcn's own Chart lacks those, so write them there. Check the workspace manifest for real component names before you copy anything. Rule ids are in `data/dataviz-rules.json`.

## Order of work

1. Fill in a chart spec (`data/chart-spec.schema.json`) and run `node scripts/check-spec.mjs spec.json`. Fix FAILs before writing code.
2. Resolve chart tokens from the workspace tokens (`vois_get_tokens` if available; roles below). Never write a color value.
3. Build the chart from one typed config `[DV-SUSTAIN-001]` `[DV-IMPL-002]`.
4. Build the states `[DV-STATE-001]` `[DV-STATE-002]` `[DV-STATE-003]`.
5. Run `node scripts/detect.mjs <files>` and fix findings.
6. Look at the render at 320, 640 and 1280px, in light and dark, with the keyboard.

## Chart token roles

Token values are live, not stored here. Ask for these roles. If the workspace lacks one, report the gap (`vois_report_pattern_gap` if available) and stop short of inventing a value `[DV-IMPL-004]`. The registry's `vois-tokens.css` has all of them, in light and dark, and `vois-chart` reads the furniture ones itself. Look for `--chart-seq-100` in the app's token file first. If it is not there, the file is older than the chart colors, and `--chart-1` to `--chart-5` are the ones `shadcn init` wrote, not Vois ones: say so, and ask before you update the file.

| Role | Used for | Rule |
|---|---|---|
| chart-1 to chart-8 | Categorical series, in this order, never cycled: blue, orange, teal, deep violet, pink, gold, magenta, light purple | `[DV-COLOR-003]` |
| chart-seq-100 to chart-seq-700 | One hue, blue, from least to most: magnitude, heatmap, ordinal stages. 100 is the step nearest the surface, so the ramp runs the other way in dark | `[DV-COLOR-005]` |
| chart-div-a, chart-div-mid, chart-div-b | Blue and orange with a neutral midpoint. Mix each end toward the middle for the steps between, `color-mix(in oklab, var(--chart-div-a) 50%, var(--chart-div-mid))` | `[DV-COLOR-005]` |
| chart-status-good, -warning, -serious, -critical | State only, always with icon, sign or label | `[DV-COLOR-006]` |
| chart-muted | De-emphasis gray, "Other", previous period, sparkline body | `[DV-COLOR-009]` |
| chart-grid, chart-axis, chart-label | Furniture: solid 1px hairlines and text | `[DV-CLARITY-002]` |
| chart-surface | The color the plot sits on, for 2px gaps and marker rings | `[DV-CLARITY-006]` |

**How far the series colors go.** The order is chosen so that neighbors stay apart, for full color vision and for red-green and blue color blindness, in light and dark. In any order, only the first four do for red-green color blindness. So:

- **Up to four series:** any form, including scatter, where any two colors can meet. Give a scatter's points a shape per series too: blue and teal look close with blue color blindness, which is rare.
- **Five to eight:** keep the order, put the series next to each other in it (stacks, lines, grouped bars), and add labels, markers or a pattern `[DV-A11Y-001]`.
- **Every mark is at least 3:1 on `chart-surface`**, and pink, the lowest, is 3.1:1 in light. On the gray page, outside a card, it is 2.8:1, so put charts on a card.
- **No green, yellow or red among the series.** Those are for status. In dark, `chart-status-good` and `chart-status-critical` look almost the same to a red-green color-blind reader, which is why status always has an icon, sign or label.
- **One series** can use `var(--icon-accent)` in place of `chart-1` to take the product's brand color.

**Status roles map to the system roles.** `chart-status-good` is the system `positive` role, `chart-status-warning` is `notice`, and `chart-status-critical` is `negative` (`[DS-COLOR-008]` in `vois-tokens`). `chart-status-serious` is chart-only: a fourth level between notice and negative that the system roles don't have. The token set defines the aliases, so a chart never writes a value `[DV-IMPL-004]`.

Dark mode is its own selection of steps from the same ramps, checked against the dark surface `[DV-COLOR-008]`. If the environment has the `dataviz` skill, run its `validate_palette.js` on the resolved categorical palette once per mode. Contrast targets: marks 3:1, text 4.5:1 `[DV-A11Y-002]`.

## The config is the contract

```tsx
import type { ChartConfig } from "@/components/ui/chart";

// `format` is the one formatter for the metric: tiles, tooltips, tables and exports. DV-CONSIST-001
export const trafficConfig = {
  visitors: { label: "Visitors", color: "var(--chart-1)", format: (v) => v.toLocaleString() },
  signups: { label: "Signups", color: "var(--chart-2)", format: (v) => v.toLocaleString() },
} satisfies ChartConfig;
```

The same config feeds the plot, the tooltip, the legend, the table view and the CSV export. Colors are keyed by series key, so filtering never repaints a survivor `[DV-COLOR-004]`.

## A line chart that passes

```tsx
<ChartContainer config={trafficConfig} label="Visitors and signups, Jun 11 to Jun 17. Visitors peaked on Jun 15.">
  <LineChart data={data} accessibilityLayer margin={{ top: 8, right: 16 }}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="date" tickLine={false} axisLine={false} tickFormatter={formatDay} />
    <YAxis width={44} tickLine={false} axisLine={false} tickFormatter={compact} />
    <ChartTooltip />
    <ChartLegend />
    <Line dataKey="visitors" type="monotone" stroke="var(--color-visitors)" strokeWidth={2} dot={false} animationDuration={300} />
    <Line dataKey="signups" type="monotone" stroke="var(--color-signups)" strokeWidth={2} dot={false} animationDuration={300} />
  </LineChart>
</ChartContainer>
```

`label` becomes the caption of the chart's `figure`. With shadcn's own Chart, write the `<figure>` and `<figcaption className="sr-only">` around it yourself, and pass `content={<ChartTooltipContent />}`. Points that carry rules: `label` `[DV-A11Y-003]`, `accessibilityLayer` `[DV-IMPL-003]`, a responsive container with a fixed height (240, or `h-80` and so on in `className`) `[DV-IMPL-007]`, solid horizontal grid only `[DV-CLARITY-002]`, `monotone` not `natural` `[DV-HONEST-005]`, 2px lines `[DV-CLARITY-006]`, a legend because there are two series `[DV-CLARITY-004]`, 300ms or less `[DV-A11Y-008]`.

## Partial periods and forecasts

```tsx
{/* Hatched fill for the in-progress bucket. DV-HONEST-004 */}
<defs>
  <pattern id="partial" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="6" height="6" fill="var(--color-visitors)" fillOpacity={0.15} />
    <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-visitors)" strokeWidth={2} />
  </pattern>
</defs>
<Bar dataKey="visitors" radius={[4, 4, 0, 0]} maxBarSize={24}>
  {data.map((d) => <Cell key={d.date} fill={d.partial ? "url(#partial)" : "var(--color-visitors)"} />)}
</Bar>

{/* Forecast: split the series. Solid actual, dashed forecast, both labeled in the legend. */}
<Line dataKey="actual" stroke="var(--color-actual)" strokeWidth={2} />
<Line dataKey="forecast" stroke="var(--color-actual)" strokeWidth={2} strokeDasharray="4 4" />
```

Set `dashed: true` on that key in the config, so the legend and the tooltip show a dashed line too.

Dashing the data line is meaningful (it says "not yet real"). Dashing the grid is not `[DV-CLARITY-002]`.

## The card and its states

```tsx
type CardState = "loading" | "ready" | "empty-not-set-up" | "empty-collecting" | "empty-filtered" | "error";

export function ChartCard({ title, scope, state, isRefetching, onRetry, onClearFilters, children }: Props) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{scope /* "Jun 11 to Jun 17, 2026 (UTC)" */}</CardDescription>
        </div>
        <ChartCardMenu /> {/* expand, view as table, export CSV, edit. One place, every card. DV-INTERACT-006 */}
      </CardHeader>
      <CardContent>
        {/* ChartSkeleton and ChartMessage are in the Chart file, and fill the same 240 height as ChartContainer. */}
        {state === "loading" && <ChartSkeleton />}                       {/* final geometry. DV-STATE-001 */}
        {state === "empty-not-set-up" && <EmptyNotSetUp />}               {/* explain + connect action */}
        {state === "empty-collecting" && <EmptyCollecting />}             {/* threshold + when to check back */}
        {state === "empty-filtered" && <EmptyFiltered onClear={onClearFilters} />}
        {state === "error" && <CardError onRetry={onRetry} />}            {/* stays inside the card. DV-STATE-003 */}
        {state === "ready" && children(isRefetching)}                    {/* pass it to ChartContainer's refetching: holds the frame, dimmed. DV-FILTER-008 */}
      </CardContent>
      <CardFooter>{/* scope disclosure and a See all link. DV-CONTEXT-007, DV-PURPOSE-004 */}</CardFooter>
    </Card>
  );
}
```

Each empty and error part is a `ChartMessage` with the words and one Button, and `role="alert"` for the error: `<ChartMessage role="alert"><p>We could not load this chart.</p><Button variant="secondary" onClick={onRetry}>Try again</Button></ChartMessage>`.

Copy for each state goes through `righter`. Empty and error copy examples are in `references/dashboard-patterns.md` under `DASH-STATE-MATRIX`.

## Table view twin

`ChartTable` is in the same file as `ChartContainer`, and reads the same config:

```tsx
<ChartTable config={trafficConfig} data={data} xKey="date" xLabel="Date" xFormat={formatDay} label="Visitors and signups" />
```

Put a Chart or Table `SegmentedControl` in the card header `[DV-A11Y-004]`. The table right-aligns its numbers, in the mono font at medium weight with tabular figures `[DS-TYPOGRAPHY-003]`, and says "No data" for a missing one `[DV-HONEST-008]`. Tiles use proportional figures `[DV-CLARITY-009]`. In an app whose Chart has no `ChartTable`, build one from Table and the config.

## Stat tile and delta

```tsx
function Delta({ value, baseline, goodDirection = "up" }: { value: number | null; baseline: string; goodDirection?: "up" | "down" }) {
  if (value === null) return <span className="text-muted-foreground">New</span>;          // zero base. DV-HONEST-010
  const up = value > 0, flat = value === 0;
  const good = flat ? null : (up && goodDirection === "up") || (!up && goodDirection === "down");
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", good === true && "text-[var(--chart-status-good)]", good === false && "text-[var(--chart-status-critical)]")}>
      {flat ? <MinusIcon aria-hidden /> : up ? <ArrowUpIcon aria-hidden /> : <ArrowDownIcon aria-hidden />}
      <span>{value > 0 ? "+" : ""}{value.toFixed(1)}%</span>
      <span className="text-muted-foreground">vs {baseline}</span>
    </span>
  );
}
```

Arrow, sign, number and baseline are all text or icon, so color is a second channel `[DV-A11Y-001]` `[DV-CONTEXT-002]`. A flat zero gets a neutral dash, not a green arrow.

## Sparkline

```tsx
<ChartContainer config={cfg} aria-hidden className="h-8 w-24">
  <LineChart data={points} accessibilityLayer={false} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
    <Line dataKey="v" dot={false} strokeWidth={2} stroke="var(--chart-muted)" isAnimationActive={false} />
  </LineChart>
</ChartContainer>
```

No axes, no grid, a numeric value beside it, `aria-hidden` when that value and delta carry the meaning `[DV-FORM-008]`.

## Heatmap, which Recharts does not have

```tsx
<div role="img" aria-label="Sessions by hour and weekday, busiest Tuesday 14:00" className="grid gap-0.5"
     style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
  {cells.map((c) => (
    <div key={c.id} title={`${c.label}: ${c.value}`}
         style={{ background: `color-mix(in oklab, var(--chart-seq-700) ${c.pct}%, var(--chart-surface))` }}
         className="aspect-square rounded-[2px]" />
  ))}
</div>
{/* Add a scale legend: min, mid, max. DV-COLOR-011. Make cells focusable if they are interactive. */}
```

## Motion

Animate on first mount and when the user changes the range, filter or series. Keep it to 300ms or less, a crossfade instead of a morph under `prefers-reduced-motion` (`DS-ANIMATION-004`), and never on a refetch, a poll or a live update `[DV-A11Y-008]` `[DV-IMPL-005]`:

```tsx
// motionDuration is in seconds, from motion-tokens.ts (vois-tokens/references/animation.md).
const reduce = useReducedMotion();
const { data, isFetching } = useSeries(range); // keyed by range, so each range has its own data
const [pick, setPick] = useState(0); // counts the user's own picks; mounting is the first
const [animate, setAnimate] = useState(!reduce); // on at first mount; under reduced motion the line never morphs
const pickRange = (r: Range) => { setPick((n) => n + 1); setAnimate(!reduce); setRange(r); }; // only the user's pick opens the window

// The window closes on a timer once the request has settled, one animation plus one more beat for a chart
// that starts late. No chart event has to fire, so cached data, a pick that returns the same points and a
// pick on the range that is already selected all close the same way. `pick` is a dependency so a repeat pick
// restarts the timer even when nothing else changed.
useEffect(() => {
  if (isFetching || !animate) return;
  const id = window.setTimeout(() => setAnimate(false), (motionDuration.fast + motionDuration.instant) * 1000);
  return () => window.clearTimeout(id);
}, [isFetching, animate, pick]);

<Line
  data={data}
  isAnimationActive={!reduce && animate}
  animationDuration={motionDuration.fast * 1000} // Recharts takes milliseconds
/>
```

The animation window opens in two places: the first mount, and the user's own pick. It closes a short time after the request settles, so a slow response still gets its morph. A refetch or a poll never opens it (it changes the data but never calls `pickRange`), so once the window is closed nothing moves. Under reduced motion the window never opens, so the line never morphs. A range the user picks still needs a visible change: crossfade the plot and the header figures over `--motion-duration-fast`, as `vois-components/references/motion-context.md` (Chart range change, Reduced motion) describes. A refetch or a poll does not fade. Each range has its own query key, so a background refetch of the old range cannot draw into the new one. A poll that lands inside the short window after a pick can still animate once. This example is not run against a live chart in this repo, so check it in your own app: mount with cached data, pick the range that is already selected, change to a range with identical data, then poll, and confirm nothing moves once the short window has closed. For a range change, the line morphs and the header figures roll. The behavior, and a helper that interpolates between real points, are in `vois-components/references/motion-context.md` (Chart range change). Check how your chart library handles a different number of points. If the morph looks wrong, crossfade the plot instead.

## Responsive

Use container queries on the card so it adapts to its slot, not just the viewport. Below 640px: one column, KPI tiles two up, tooltips become tap to pin, wide tables become cards or scroll with a sticky first column, plot at least 200px tall including the axis band `[DV-LAYOUT-006]` `[DV-STATE-007]`.

## Optional MCP calls

Every call below is optional. If the tool isn't available in your environment, skip it and carry on.

| When | Call |
|---|---|
| Form chosen | `vois_record_component_choice` with `job` (the viewer's question), `componentName` (for example `ChartContainer + LineChart`), `alternativesConsidered` (the other forms from the tree), `reasoning` (the tree result id, such as `CHART-R-LINE-MULTI`) |
| Need chart colors | `vois_get_tokens` for the chart roles above |
| No form, token or pattern fits | `vois_report_pattern_gap` with the closest tree result as `attemptedFallback` |
| Done | `vois_record_rule_usage` with the `DV-*` ids applied, and `violated` or `ambiguous` for any you couldn't satisfy |
