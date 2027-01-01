<!-- GENERATED from behaviors/chart.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Chart behavior

The frame around a Recharts chart: its text alternative, colors, tooltip, legend, table view, and loading, empty and failed states.

**Use something else when:**

- Card: There is one number to show. Use a stat tile, not a chart.
- Table: People look up exact values, or compare many attributes at once.

**Basis:** Recharts 3.11.3, checked 2026-12-31. Vois source over Recharts, in the shape of shadcn's Chart. Which chart to draw, and its honesty rules, are in vois-dataviz. Checked in Chromium by registry/scripts/table-chart.test.mjs, and with axe in light and dark. Not tested with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| ChartContainer | yes | Needs config and label. Takes refetching. Its one child is the Recharts chart. |
| config | yes | One entry per series: label, color, and optional format and dashed. |
| ChartTooltip | yes | Lists every series at the pointer or the focused point. |
| ChartLegend | no | For two series or more. |
| ChartTable | no | The same data as a table, from the same config. |
| ChartSkeleton and ChartMessage | no | The first load, and the empty or failed chart, at the same height. |

## Interaction

- **BHV-CHART-001** `native` The tooltip shows every series at that point, with the name, format and dash from the config. vois-dataviz DV-INTERACT-001, DV-CONSIST-001.
- **BHV-CHART-002** `supply` A way to switch between the chart and its table. Put a SegmentedControl in the card's header and render ChartTable for the second choice. vois-dataviz DV-A11Y-004.

## Keyboard

- **BHV-CHART-003** `native` Tab reaches the plot, and the arrow keys move from point to point with the tooltip. vois-dataviz DV-A11Y-005.

## Focus

- **BHV-CHART-004** `native` The plot shows a focus ring.

## State

- **BHV-CHART-005** `native` The first load, an empty result and a failure keep the chart's height, so the page does not move. vois-dataviz DV-STATE-001.
- **BHV-CHART-006** `native` New data keeps the old chart on screen, dimmed. vois-dataviz DV-FILTER-008.
- **BHV-CHART-007** `supply` An empty chart says why, and a failed one offers Retry. Pass the words and a Button to ChartMessage, with role="alert" for a failure. vois-dataviz DV-STATE-002, DV-STATE-003.
- **BHV-CHART-008** `native` A missing value reads No data, never zero. vois-dataviz DV-HONEST-008.
- **BHV-CHART-009** `decide` Which series gets which color, and keeping it there. Use --chart-1 to --chart-8 in order, one per series, and --chart-muted for what a series is compared with. Past eight, group the rest as Other. From the fifth series on, label the marks too, because not every pair stays apart for color-blind readers. vois-dataviz DV-COLOR-001, DV-COLOR-003, DV-COLOR-004.

## Accessibility

- **BHV-CHART-010** `supply` The text alternative says what the chart shows. Pass label. Say the finding, not the chart's type. vois-dataviz DV-A11Y-003.
- **BHV-CHART-011** `native` The focused point is read out as it changes. vois-dataviz DV-A11Y-005.
- **BHV-CHART-012** `supply` Two series differ by more than color. Set dashed in the config and strokeDasharray on the line, or label the lines directly. (DS-A11Y-017)

## Common mistakes

- **BHV-CHART-013** `supply` Do not pick the chart here. Walk the vois-dataviz decision tree first.
- **BHV-CHART-014** `supply` Do not put a color value in the config. Use a token, so dark mode follows. vois-dataviz DV-COLOR-001.
- **BHV-CHART-015** `supply` Do not use --chart-1 to --chart-5 from an app whose vois-tokens.css has no chart colors. There they are shadcn's. shadcn init writes the same five names. A vois-tokens.css from January 1, 2027 or later sets the Vois colors over them.
