# Grid and Panels `[DS-GRID]` `[DS-PANEL]`

How a page is split into columns, how a grid of cards decides how many it holds, and how side panels behave. It works the same on web (React), Flutter and native iOS and Android.

Token values live in your token source. This skill stores token names and formulas. The default values are in `data/tokens.json` under `grid_and_panels`. The same tokens are Figma variables (the Breakpoints collection, with each token's CSS name as its code syntax), and the registry's `vois-tokens` item ships them as CSS. If a `vois_get_tokens` tool is available, it serves your workspace's real values, and those win. Every size below is a token name. Never write a raw value. The maths is in `scripts/grid-logic.mjs`, and `scripts/grid.test.mjs` runs it with a fixture. If a rule here and that file disagree, fix the file or the rule, never only one.

## Two widths

A page has two widths. People mix them up, so keep them apart.

- **Window width** is the width of the screen or the app window. It picks the navigation and the most columns a collection may have.
- **Region width** is the width left for the page after the side navigation. It picks the grid class.

On the site shell there is no side navigation, so the two are the same.

## Grid classes `[DS-GRID-001]`

Pick the grid class from the region width. Four classes. The names mean nothing on other platforms on purpose, so they never get mixed up with Tailwind's `sm` or Android's `medium`.

| Class | Starts at | Columns |
|---|---|---|
| `narrow` | `--width-viewport-min` | 4 |
| `sm` | `--breakpoint-sm` | 8 |
| `md` | `--breakpoint-md` | 8 |
| `lg` | `--breakpoint-lg` | 12 |

`md` and `lg` start where the tablet and desktop tiers in `vois-patterns` start. `sm` splits the phone tier in two. `--breakpoint-expanded` (840px) sits between `md` and `lg`. It is not a grid class. A native Android layout checks it as well. Columns flex. Margins and gutters do not come from the class, see `[DS-GRID-004]`.

## Navigation shell `[DS-GRID-002]`

Window width picks the navigation, for the app shell:

- Below `--breakpoint-md`: a bottom bar.
- From `--breakpoint-md` up to below `--breakpoint-lg`: a rail, `--nav-rail` wide.
- From `--breakpoint-lg`: a sidebar, `--nav-sidebar` wide.

The site shell has a top bar and no side navigation. Region width is the window width minus the navigation width.

### The bottom bar `[DS-GRID-011]`

The bottom bar holds at most five destinations. Each one is an icon with a short label under it, never an icon alone (`references/iconography.md`). The bar's height grows by `env(safe-area-inset-bottom)`, so the home indicator never sits on it (`[DS-RESPONSIVE-015]`). It holds places to go, never actions. With more than five destinations, or a tree of them, the app bar shows a menu button instead, and the menu opens a drawer from the inline start. The bottom bar hides while the on-screen keyboard is open (`[DS-RESPONSIVE-018]`).

### Room after a shell change `[DS-GRID-012]`

When the rail or the sidebar appears, the region gets narrower in one step. At each of those widths (`--breakpoint-md` with `--nav-rail`, `--breakpoint-lg` with `--nav-sidebar`) the region must still be at least `--breakpoint-sm` plus `--grid-margin-min`. `--breakpoint-sm` is where tables, forms and settings rows stack (`37.5em`). Without that room, they flip to stacked rows and back while the window is dragged past the change, or while the sidebar animates. A team that changes `--nav-rail`, `--nav-sidebar` or a breakpoint keeps this true. `scripts/grid.test.mjs` checks it with `shellHeadroom()` in `scripts/grid-logic.mjs`.

## Content max `[DS-GRID-003]`

Content stops growing at `--grid-content-max` and centers. A page whose template says `"frame": "fill"` is dense (dashboard, data grid, report, split view). It opts out and fills the region.

## Margin and gutter `[DS-GRID-004]`

Margin and gutter come from the tokens `--grid-margin` and `--grid-gutter`. Never a raw value. Each is a line between two anchor points on region width, held flat outside them. The token source stores four plain numbers for each line: `--grid-margin-min`, `--grid-margin-max`, `--grid-margin-min-at` and `--grid-margin-max-at`, and the same four for the gutter with `--grid-gutter` as the prefix. `--grid-margin` and `--grid-gutter` are generated from them and are not stored. On the web the output is one `clamp()`. On native it is the same line computed in code. The two end values sit on the spacing scale. The values between them do not, so `DS-SPACING-001` does not apply to these two tokens. It still applies to everything else.

## Safe areas and direction `[DS-GRID-005]`

The real margin is the larger of `--grid-margin` and the safe-area inset on that side. Use start and end sides (`padding-inline`, `EdgeInsetsDirectional`, leading and trailing), never left and right.

## Measure the parent `[DS-GRID-006]`

A component measures the space it is given, not the screen. On the web, use a container query on the region. On native, use the layout-constraints API: `LayoutBuilder` (Flutter), `BoxWithConstraints` (Compose) or `GeometryReader` (SwiftUI). Never branch on device type, device model or orientation. An iPad in a split window is narrow, a phone in landscape is wide, and neither check can tell.

## Collections `[DS-GRID-007]`

A collection is a grid of equal cards, tiles or logos. Its column count is:

```
count = max(1, min(cap[windowClass], floor((inner + gutter) / (itemMin + gutter))))
```

- `cap` is the most columns for the window class. It comes from the `collections` entry in the page template.
- `inner` is the region width minus both margins, held at `--grid-content-max`. A `fill` page has no hold. For a container narrower than the region (a card area beside a sidebar), `inner` is the container's own width and the page margins do not apply.
- `gutter` is `--grid-gutter` at the region width.
- `itemMin` is the item token named in the template: `--item-min-icon-tile`, `--item-min-logo`, `--item-min-card`, `--item-min-plan` or `--item-min-story`.

The cap sets how the page looks at each class. The fit stops cards from getting too small in a narrow region. A tile never drops below `itemMin` unless the count is already 1.

### In CSS `[DS-GRID-006]` `[DS-GRID-007]`

Make the region a size container. Then the collection and the components inside it measure the region, not the window.

```css
.region { container-type: inline-size; }

.collection {
  display: grid;
  gap: var(--grid-gutter);
  grid-template-columns: repeat(
    auto-fill,
    minmax(
      max(
        min(100%, var(--item-min-card)),
        calc((100% - (var(--cap) - 1) * var(--grid-gutter)) / var(--cap))
      ),
      1fr
    )
  );
}

/* cap per region class, from the page template. A query cannot read a token,
   so these repeat --breakpoint-sm, -md and -lg (600, 768 and 1024) in em (DS-CSS-007). */
.collection { --cap: 1; }
@container (width >= 37.5em) { .collection { --cap: 2; } }
@container (width >= 48em)   { .collection { --cap: 3; } }
@container (width >= 64em)   { .collection { --cap: 4; } }
```

- The fit needs no query. `auto-fill` with `minmax` gives `floor((inner + gutter) / (itemMin + gutter))` columns, and `min(100%, ...)` keeps one tile from overflowing a region narrower than `itemMin`.
- The cap is the second term inside `max()`. It is the width of one column when exactly `cap` columns fill the region, so the count can't go above `cap` and the cards still stretch to fill the row. A `max-width` on the collection also holds the count down, but it leaves the row short.
- A query cannot sit on the element it measures, so the `@container` rules style the collection inside the region, not the region itself.
- The registry item `vois-page-grid` ships this as `PageFrame` (the region, the content max, safe-area aware margins) and `CollectionGrid` (the formula and gap above, with `itemMin` and a `cap` per class). Use it instead of writing the CSS again.
- Checked in Chromium 153 with `--item-min-card` 200px and gutter 16px. The column count matched the formula at region widths from 150 to 1500px, with the cap from the queries and with a cap of 4 set on every width. At 450px with a cap of 4 the count was 2, and at 700px it was 3.

## Text size `[DS-GRID-008]`

Larger text makes items need more room. It raises `itemMin`, so the count drops. It never changes the grid, the margins or the gutters.

## Regions `[DS-GRID-009]`

A region is a track: `fluid`, a fraction such as `2fr`, `auto`, or a token name. Splits must fit the columns of the current class. An 8 column class splits 4 and 4, or 5 and 3, never 6 and 6. A region that is not side by side at a class stacks or folds, as the template's responsive text says.

## Units `[DS-GRID-010]`

One token unit is one CSS pixel, one dp on Android and one point on iOS. Tokens are plain numbers that every platform reads the same way.

## Panels

A panel is a surface that opens at the side of a page.

### Push or overlay `[DS-PANEL-001]`

- **Push** sits inline and moves the main content over. Use it when people need to look at the page and the panel together: a preview, a properties list.
- **Overlay** floats over the page. Use it for a task that ends: an edit form, a filter set, a notification list.

The registry item `vois-panel-layout` ships these rules: `PanelLayout`, `PanelLayoutMain` and `PanelLayoutPanel` place a `vois-panel` as a push panel, a non-modal docked overlay (no scrim, no focus trap, the Large shadow that falls away from its edge, on the modal layer so a menu opened from inside it stacks above it) or a full-screen panel below `--breakpoint-md`. `usePanelLayout` says whether the app shell shows a bottom bar, a rail or a sidebar, including the fold of `DS-PANEL-004`. The numbers are read from the token variables. A missing token gives a full-screen panel, never a push panel.

### Phones `[DS-PANEL-002]`

Below `--breakpoint-md` every panel is full screen. No push, no half-width overlay.

### When a push panel fits `[DS-PANEL-003]`

From `--breakpoint-md`, a panel pushes only if the window width, minus `--nav-rail`, minus the panel width leaves at least `--main-min`. The rail is assumed so the answer never flips back when the window grows. If it does not fit, the panel is an overlay.

### The sidebar gives way first `[DS-PANEL-004]`

While a push panel is open, the app shell keeps the full sidebar only if the window width, minus `--nav-sidebar`, minus the panel width still leaves `--main-min`. If not, the sidebar shows as the rail until the panel closes. Do this before turning the panel into an overlay.

### Push panel width `[DS-PANEL-005]`

A push panel is `--panel-push-default` wide. If people can resize it, keep it between `--panel-push-min` and `--panel-push-max`. The main content never goes below `--main-min`. How the divider, collapse, keyboard and saved sizes behave is in `references/resizable-panels.md` (`[DS-SPLIT-001]` to `[DS-SPLIT-009]`).

### Overlay width `[DS-PANEL-006]`

An overlay has a size tier: `--panel-overlay-sm`, `--panel-overlay-md` or `--panel-overlay-lg`. Its width is the smallest of the tier, half the window width rounded down to a multiple of 4, and never under `--panel-overlay-min`. Part of the page always stays visible behind it.

### Two panes `[DS-PANEL-007]`

A list with a detail pane shows both side by side only if each pane gets at least `--pane-min`. Otherwise it behaves like a phone: the list alone, and the detail opens as its own screen with a back control.

### Tokens only `[DS-PANEL-008]`

Panel and pane widths are token names. Never a raw number in code, in a template or in a design spec.

## Example with the default values

These numbers come from the default token values in `prds/grid-token-request.md`. They are an example, not a source. Your token source holds the real values. If the token source changes, run `scripts/grid.test.mjs` and update this table.

| Rule | Result |
|---|---|
| `[DS-PANEL-003]` with a 320 panel | Pushes from a window of 880 |
| `[DS-PANEL-003]` with a 400 panel | Pushes from a window of 960 |
| `[DS-PANEL-004]` with a 320 panel | Sidebar shows as the rail from 1024 to 1039, full sidebar from 1040 |
| `[DS-PANEL-006]` at a window of 768 | `md` and `lg` overlays are both 384 |
| `[DS-PANEL-006]` | `md` overlay reaches its full width at 960, `lg` at 1280 |
| `[DS-PANEL-007]` | Two panes from a window of 800 |

## On each platform

| Platform | Measure the parent | Safe area |
|---|---|---|
| Web | Container query on the region | `env(safe-area-inset-*)` |
| Flutter | `LayoutBuilder`, or `MediaQuery.sizeOf` for the window | `MediaQuery` padding |
| SwiftUI | `GeometryReader` | Safe area insets |
| Compose | `BoxWithConstraints` | Window insets |

For tokens, generate the CSS, Dart, Swift and Kotlin constants from one source. Do not copy numbers by hand into any of them.
