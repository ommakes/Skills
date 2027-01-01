---
name: vois-tokens
description: Rules and values for building UI against the Vois design tokens. Use when building components, pages or any UI that should follow the workspace design system. Covers spacing, typography, color, elevation, shape, icons, layout, grids and panels, tables, dates, motion and page transitions, accessibility, overlays and generic AI-looking defaults.
version: 1.59.0
---

# Vois Tokens Skill (Rules & Values Edition)

> Figma edition of vois-tokens 1.59.0. Full version: https://github.com/ommakes/Skills/blob/main/vois-tokens/SKILL.md. The full version adds code checkers and code recipes. Vois's Figma plugin syncs the tokens into your file as real variables.

You are building UI for a design system that uses **shadcn/ui**, **Tailwind v4 or StyleX**, and **Motion**. On the canvas, bind the Figma variable that a rule names. In code, use its CSS name. The Tailwind and StyleX rules matter only when you write code; everything else applies either way.

## Taste dials

If the workspace defines **VARIANCE** (layout asymmetry), **MOTION** (animation richness) and **DENSITY** (information per screen) as 1 to 10 dials, use them to tune default choices. DENSITY makes spacing tighter or looser. MOTION sets how much animation to add; at 1 to 3 nothing travels, and every change is a crossfade or an instant swap. VARIANCE sets layout symmetry and gates `DS-SLOP-001`. **Dials never override hard rules**: animation caps, reduced motion, contrast, touch targets and the spacing scale hold at any value. With no dials, use 5 for VARIANCE and DENSITY. For MOTION go by the product: 7 for a consumer app, 4 for a marketplace or B2B software, 2 for an internal tool or an API platform, and 4 if you can't tell which it is.

## Before You Write Anything

1. Check what exists: the file's components and the workspace manifest. If a component exists, use it and build on it `[DS-COMPONENT-008]`.
2. Check the token tables below. If a token exists, use it.
3. If neither exists, flag it. Don't invent values or components.
4. Before you call the work done, check it against every section below that it touches. Each `[DS-...]` id is one rule to check.

## Tokens `[DS-TOKEN]`

Four layers: Global palettes, Base, System, Component. Use the most specific layer that fits, and never name a Global palette step in component code `[DS-TOKEN-001]`. A token's CSS name is its Web code syntax in Figma. Don't derive one by hand; if a variable has none, flag it `[DS-TOKEN-002]`. In code, define tokens in `:root` (light) and `.dark`, not in `@theme`, because Tailwind v4 reads `--text-*` in `@theme` as font sizes. Expose the names a utility or component library needs through `@theme inline` aliases `[DS-TOKEN-003]`.

The Base layer sets the brand: `--base-brand`, `--base-accent-solid`, `--base-accent-soft`. Because the primary action states and the accent System tokens point at palette steps, 13 color tokens carry the brand (those three, `--action-primary-resting|hover|focus|pressed|disabled|text`, `--bg-accent`, `--text-accent`, `--icon-accent`, `--border-accent`), plus four font families (`--font-family-brand|system|written|mono`). A brand theme overrides these 17 and nothing else `[DS-TOKEN-004]`.

**shadcn/ui mapping** `[DS-TOKEN-005]`: `background` is `--bg-background`. `foreground`, `card-foreground`, `popover-foreground`, `secondary-foreground` and `accent-foreground` are `--text-primary`. `card` is `--bg-surface`. `popover` is `--elevation-surface-popup`, the popup fill, so a stock Popover matches the Vois menus (it needs the project's `@theme inline { --color-popover: var(--popover) }` alias). `primary` is `--action-primary-resting`, `primary-foreground` is `--action-primary-text`, `secondary` is `--action-secondary-resting`. `muted` is `--bg-subtle`, `muted-foreground` is `--text-secondary`, `accent` is `--bg-hover`. `destructive` is `--base-negative`. `border` is `--border-pretty`, `input` is `--input-border`, `ring` is `--border-state-focus`. `radius` is `--radii-8`, so shadcn's derived steps land on 6 (`md`), 8 (`lg`) and 12 (`xl`).

## Spacing `[DS-SPACING]`

All spacing is divisible by **4 or 8**. The one exception is `--grid-margin` and `--grid-gutter` between their end values (see Grid and Panels) `[DS-SPACING-001]`.

**Scale** (`--space-{px}`): 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 88, 120, 128px. Use `gap` for layout spacing, padding for internal spacing, and avoid margin for layout `[DS-SPACING-002]`. Tailwind v4 accepts any spacing value without arbitrary syntax. Stay on the scale anyway `[DS-SPACING-003]`. Check spacing at every responsive breakpoint `[DS-SPACING-004]`.

## Typography `[DS-TYPOGRAPHY]`

- No more than 3 text styles per component/section `[DS-TYPOGRAPHY-001]`. Never skip heading levels (h1→h2→h3, never h1→h3) `[DS-TYPOGRAPHY-002]`.
- Monospace for all numeric data (prices, counts, timestamps), with `tabular-nums` where numbers align. A large display figure, such as the hero number on a KPI tile, uses the body sans with proportional figures `[DS-TYPOGRAPHY-003]`.
- Font size communicates hierarchy: if two things feel equally important, deprioritize one `[DS-TYPOGRAPHY-004]`.

**Type scale:**

| Level | Class | Size | Line height | Weight | Use |
|---|---|---|---|---|---|
| Page Heading | H0 | 52px desktop / 40px mobile | 64px / 56px | bold | Page title, once per screen |
| Section Heading | H1 | 36px desktop / 32px mobile | 44px / 40px | semibold | Page sections |
| Feature Heading | H2 | 24px | 32px | semibold | Named items, modal titles, core actions |
| Item Heading | H3 | 18px | 26px | semibold | Key data points, nav labels |
| Body Heading | H4 | 16px | 24px | semibold | Highlighted inline text, button labels |
| Label Heading | H5 | 14px | 20px | medium | Input labels, short descriptions (max 2 lines) |
| Caption | H6 | 12px | 16px | medium | Fine print, secondary metadata |
| Body | Body | 16px | 24px | normal | Long-form content, input field content |
| Description | Description | 14px | 20px | normal | Toasts, alerts, dialogs, popovers |

Fonts are workspace-specific via `--font-heading`, `--font-body`, `--font-mono`. Reference the token, never a font name directly `[DS-TYPOGRAPHY-005]`.

**Fluid type** `[DS-TYPOGRAPHY-015]`: only page titles, hero and display headings and marketing copy scale with the window, as `clamp(1rem, 0.5rem + 2vw, 2rem)`: minimum and maximum in `rem`, a `rem` part in the middle, the maximum at most 2.5 times the minimum, so zoom still works. Text in buttons, fields, menus, tables and tabs keeps its fixed size at every width, and so do icons, borders, radii and row heights.

**Text wrapping:** `text-wrap: balance` on all headings H0–H3 `[DS-TYPOGRAPHY-006]`; `text-wrap: pretty` on body copy `[DS-TYPOGRAPHY-007]`; cap text containers at `max-width: 65ch` (not a fixed px width) `[DS-TYPOGRAPHY-008]`.

**Copy details:** ellipsis is `…` not `...` `[DS-TYPOGRAPHY-009]`; curly quotes not straight `[DS-TYPOGRAPHY-010]`; non-breaking spaces for units/brand names (`10&nbsp;MB`); "Loading…" not "Loading..." `[DS-TYPOGRAPHY-011]`; active voice, "Save changes" not "Changes will be saved" `[DS-TYPOGRAPHY-012]`; specific button labels, "Delete project" not "Confirm"/"OK" `[DS-TYPOGRAPHY-013]`; errors tell the user what to do next `[DS-TYPOGRAPHY-014]`.

## Color `[DS-COLOR]`

- Never hardcode hex values `[DS-COLOR-001]`. Never use Tailwind's built-in palette where a token exists `[DS-COLOR-002]`.
- Color is never the only signal. Pair error, success and notice states with an icon or label `[DS-COLOR-003]`.
- **60/30/10:** about 60% neutral, 30% secondary, 10% accent or brand `[DS-COLOR-004]`. Decorative icons get `aria-hidden="true"` `[DS-COLOR-005]`.

**Status colors** are four semantic roles: `info`, `positive`, `negative` and `notice`. Each has five tokens, named after the Figma variables: `--base-{role}`, `--bg-{role}`, `--text-{role}`, `--border-{role}`, `--icon-{role}`. Alert, Badge, Toast, inline validation and banners read these tokens, never a palette class, a literal color or a one-off token `[DS-COLOR-008]`. The role is `notice`, not `warning`. Pick the role by meaning: `info` is neutral context, `positive` is success or completion, `negative` is an error, a failure or a destructive action, `notice` is caution before it becomes an error. There is no `destructive` token. A destructive Button reads `--base-negative`, and `destructive` is only the shadcn variant name `[DS-COLOR-009]`. Older kits' `--color-destructive`, `--color-success` and `--color-warning` become `negative`, `positive` and `notice`. Every token has a light and a dark value. Text on `--bg-{role}` needs 4.5:1. The base color and border against the page need 3:1.

Tailwind v4 uses **OKLCH**, for example `--color-primary: oklch(0.637 0.237 259.4)`. Palette values are per project.

**Dark mode:** every color token has a dark value `[DS-COLOR-006]`, set with `@custom-variant dark (&:is(.dark *))`. Use `light-dark()` for simple two-value swaps, with `color-scheme: light dark` on `html`. Use the `dark:` modifier for complex variants. Check both modes before shipping `[DS-COLOR-007]`.

**Gradients:** between saturated or brand colors, write the interpolation space and prefer OKLCH: `linear-gradient(to right in oklch, var(--a), var(--b))`, or `bg-linear-to-r/oklch` in Tailwind v4. The default is sRGB for hex, `rgb()`, `hsl()` and named colors, and Oklab for `oklch()`, `lab()` and `color()`, so the same gradient changes with the token's syntax. Check the hue path, the 25%, 50% and 75% points for out-of-gamut color, and contrast under any text `[DS-COLOR-010]`. For a non-linear transition take the shape from an easing curve, not stops placed by eye: a color hint for a simple skew, or 5 to 7 even stops of `color-mix(in oklch, var(--b) <ease(t)>%, var(--a))`, keeping `in oklch` on the gradient `[DS-COLOR-011]`.

## Components `[DS-COMPONENT]`

- Check the manifest first. If Button, AlertBanner or DataTable exists, use it `[DS-COMPONENT-001]`. Build on top of it: use its props, variants and tokens, then wrap or combine it, then add the missing feature to the component itself. Do not copy or detach it to rewrite it. Build a new one only when none fits, and say why `[DS-COMPONENT-008]`.
- Use **cva** for variants, no className ternaries `[DS-COMPONENT-002]`. Style internals with `data-slot`, not arbitrary child selectors `[DS-COMPONENT-003]`.
- **New-York style** is the shadcn default `[DS-COMPONENT-004]`. Radix for structure and behavior, Tailwind for style. Don't collapse them `[DS-COMPONENT-005]`.
- Pick the most semantic variant (`destructive`, `ghost`, `outline`) over `default` `[DS-COMPONENT-006]`.
- **Control heights** come from size tokens. Button: 28 `--size-action-medium`, 36 `--size-action-large` (web default), 48 `--size-action-x-large` (native default). The circular action is 56 `--size-action-circular`, and no other control is 56. Input and Select are `--size-field-web` (36) or `--size-field-native` (48). `--size-field-compact` (32) is only for an inline field in a table or dense row. A Button next to a field matches its height `[DS-COMPONENT-007]`.

**Modals and dialogs:** use `inert` on background content (Radix Dialog does this) `[DS-MODAL-001]`, `overscroll-behavior: contain` on the scrollable container `[DS-MODAL-002]`, and `scrollbar-gutter: stable` on `html` `[DS-MODAL-003]`. The dialog body scrolls while the header and footer stay in view `[DS-MODAL-004]`. A footer has a primary action and a Cancel, both right-aligned. A third action is a ghost or link button on the left, and only when the dialog is wider than 400px `[DS-MODAL-005]`. Never nest modals: a second step replaces the content of the same dialog (a pushed view with Back) or becomes a page, and a destructive confirmation from inside a dialog does the same `[DS-MODAL-006]`. Never use a modal for navigation. A list of places is a menu or a page `[DS-MODAL-007]`. Dialog accessibility: every dialog has an accessible name (visually hidden if needed), and an AlertDialog also says what will happen `[DS-A11Y-019]`. First focus in a destructive dialog goes to the close button if it has one, otherwise to Cancel, never to the destructive button. In a form dialog it goes to the first field, and in a non-destructive confirmation to the primary action `[DS-A11Y-020]`. Closing returns focus to the opener `[DS-A11Y-021]`. Escape closes a dialog, and a scrim click closes a Dialog but not an AlertDialog. Block them only while closing would lose money, data or a legal step, and keep a visible Cancel `[DS-A11Y-022]`. Anything done by dragging also works with a tap or the arrow keys `[DS-A11Y-023]`.

**Accordions:** `interpolate-size: allow-keywords` animates height `0` to `auto` without JS measuring.

## Surfaces `[DS-SURFACE]`

**Nested corners:** for closely nested fixed-radius corners, inner radius = max(0, outer radius − outer border width − padding), so the gap stays even `[DS-SURFACE-001]`. A 12px popover with a 1px border and 4px padding gives its nested control 7px. At about 16px of total separation a nested control keeps its own radius, and other nested surfaces pick theirs independently past 24px of padding `[DS-SURFACE-002]`.

**Optical alignment:** when geometric centering looks wrong, align by eye `[DS-SURFACE-003]`. In a button with text and an icon, the label sits in its own frame and the icon sits outside it. The label inset is 4px (`--space-padding-2x-small`) at small and 8px (`--space-padding-x-small`) at default and large. The container padding is 8px at every size, so the text side is 12, 16 and 16, the icon side is 8, and the gap between them is the inset `[DS-SURFACE-004]`. Shift a play triangle right about 2px `[DS-SURFACE-005]`. Fix asymmetric icons (stars, arrows) in the vector itself `[DS-SURFACE-006]`.

**Shadow or border:** depth comes from a layered shadow, not a solid border, because a shadow adapts to any background: cards with depth, bordered buttons, menus, dialogs, elements over images `[DS-SURFACE-007]`. Dividers, table cell edges and input outlines stay borders `[DS-SURFACE-008]`.

**Image outlines:** a subtle 1px outline `[DS-SURFACE-009]`, pure black at 10% in light mode and pure white at 10% in dark, never a tinted near-black or near-white, which reads as dirt on the edge `[DS-SURFACE-010]`. In code use `outline` with a -1px offset, not `border`.

**Enter and exit:** split an entrance into meaningful chunks (title, description, actions) about 100ms apart, not one large container, and combine opacity, blur and a small rise `[DS-SURFACE-011]`. Skip the entrance on first load for elements already in their default state (`initial={false}`), but not for a staged hero `[DS-SURFACE-012]`. Exits are softer and shorter than enters: a small fixed move such as -12px and about 150ms. A full slide-out only when the place it goes matters `[DS-SURFACE-013]`.

**Icon swap** (play to pause, like to liked, icons that appear on hover): scale 0.25 to 1, opacity 0 to 1 and blur 4px to 0 together, over the base duration with no bounce. Never toggle visibility, and never use 0.5 or 0.6 as the start. Under reduced motion keep only the opacity fade, at the fast duration `[DS-SURFACE-014]`. Navigation and decorative icons do not animate.

## Elevation `[DS-ELEVATION]`

Five tiers plus "no shadow". Don't invent a sixth, and don't hand-write a shadow. Each tier is a token, a stack of low-alpha black layers made in Figma.

| Tier | Token | Used by |
|---|---|---|
| none | | Pressed cards, disabled elements, static sections that only group content |
| Base | `--shadow-base` | Card, Choice Card and the segmented indicator at rest |
| Small | `--shadow-small` | Card and Choice Card on hover, Switch knob, Hover Card |
| Medium | `--shadow-medium` | Dropdown menus and select lists |
| Large | `--shadow-large` | Dialog, Tooltip |
| XLarge | `--shadow-xlarge` | Only a dragged item or a full-screen surface |

- **Layers** `[DS-ELEVATION-002]`: page (none to Medium), dropdown `--z-dropdown` (Medium), overlay `--z-overlay` (Small to Large), modal `--z-modal` (Large, XLarge). Z-index order is modal 1300, dropdown 1400, overlay 1500, so a popup opened from a dialog shows above it and keeps its own lighter tier. Otherwise don't put a heavier shadow on a lower layer.
- **Scrim** `[DS-ELEVATION-001]`: the backdrop is `--bg-overlay-dark` (20%), never a darker shadow or a literal color.
- **State** `[DS-ELEVATION-003]`: hover goes up at most one tier, pressed goes down one tier or to none, a dragged item goes high, a disabled element is flat. Focus never changes elevation. The focus ring is the indicator.
- **Resting cards** keep Base or Small. A section that only groups content stays flat `[DS-ELEVATION-004]`.
- **Dark mode** `[DS-ELEVATION-005]`: never shadow alone, because a 4 to 5% black shadow is invisible on a dark surface. Base and Small carry no shadow. A lighter fill and a 1px hairline carry them. Fill follows the layer: page Base `--bg-surface`, Small `--elevation-surface-small`, a modal layer `--elevation-surface-raised`, a dropdown or overlay layer (menu, select, hover card) `--elevation-surface-popup`, one step above a Dialog. `--elevation-hairline` is transparent in light. `.dark` redefines `--shadow-base` to `--shadow-xlarge`, so a component that reads a tier token gets the dark shadow. Set the fill and edge from the tokens, never hand-written values.
- **Docked panels** `[DS-ELEVATION-006]`: a panel docked to an edge casts its shadow away from it (right-docked negative x, left positive x, bottom negative y, top positive y, centered x is 0) with a negative spread. Use `--shadow-large-right|left|bottom|top`.
- **Raw shadows** `[DS-ELEVATION-007]`: no `box-shadow` literal with blur, no `shadow-[...]`, no Tailwind `shadow-md`. A zero-blur ring (spread only) is not a tier and is allowed. A glass surface uses its own `--glass-shadow-*` token instead of a tier `[DS-GLASS-009]`.
- At most two shadow tiers at rest in one view `[DS-ELEVATION-008]`. Large and XLarge only on overlays, hover and a dragged item `[DS-ELEVATION-009]`. Inset shadow only for recessed or pressed elements. A zero-blur inset ring used as an edge or focus ring is fine `[DS-ELEVATION-010]`. Between Medium or heavier tiers, cross-fade a pre-drawn layer instead of animating `box-shadow`. A 1 to 2px ring may animate `[DS-ELEVATION-011]`. Check text (4.5:1) and control edge (3:1) contrast on every elevated fill, not only the page `[DS-ELEVATION-012]`.

## Frosted Glass `[DS-GLASS]`

Glass is a translucent surface that blurs what sits behind it. It is **opt-in**: an opaque surface is the default. Tints, edges and highlights are a first pass, so check them on real screens.

- **Where** `[DS-GLASS-001]`: only chrome and floating layers: a sticky nav, tab bar or toolbar; a menu, popover or dropdown; a dialog, sheet or command palette; an icon button floating over an image, video or map. Never the content layer (body text, a data table, a form, a card in a list). At most 3 glass surfaces in one viewport.
- **Three tiers, no more** `[DS-GLASS-002]`:

| Tier | Use | Blur | Saturate | Tint, light / dark | Shadow |
|---|---|---|---|---|---|
| Subtle | Chips, badges, hover, the glass icon button | `--glass-blur-subtle` (8) | 150% | white 60% / 8% | `--glass-shadow-subtle` (0 2 8) |
| Standard | Sticky nav or toolbar, menus | `--glass-blur-standard` (16) | 160% | white 70% / 12% | `--glass-shadow-standard` (0 8 32) |
| Strong | Dialog, sheet, command palette, always over the scrim | `--glass-blur-strong` (24) | 180% | white 80% / 20% | `--glass-shadow-strong` (0 16 48) |

  Edge and top highlight come from `--glass-stroke-*` and `--glass-highlight-*` (white at an alpha, lighter in light mode and subtler in dark). **Dark tint is white at low alpha, never black.** Corners come from the shape roles.
- **The `-webkit-` twin** `[DS-GLASS-003]`: every `backdrop-filter` has a `-webkit-backdrop-filter` with the same value.
- **Blur from tokens** `[DS-GLASS-004]`: `var(--glass-blur-*)`, never a literal (`blur(12px)`, `backdrop-blur-md`), never above 24 on a panel.
- **Never animate the blur** `[DS-GLASS-005]`: no `backdrop-filter` in a transition, keyframes or motion prop. Fade opacity instead.
- **No glass inside glass** `[DS-GLASS-006]`: a backdrop filter blurs only up to the nearest backdrop root (an ancestor with opacity under 1, a filter, mask, clip-path, mix-blend-mode or its own backdrop-filter).
- **Fallback first** `[DS-GLASS-007]`: the base style is the opaque elevation fill of the layer with a plain edge: `--border-interactive` on a control, `--border-pretty` on a menu or dialog. `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` switches to the tint and edge and adds the blur. Under `prefers-reduced-transparency: reduce` the opaque fill comes back and `backdrop-filter` is `none`.
- **Contrast at the worst case** `[DS-GLASS-008]`: check text against the lightest and the darkest patch that can sit behind it, in both themes and at more than one scroll position (4.5:1 text, 3:1 large text and controls). If it fails, use a stronger tier or a 35% black dimming layer over bright media. No accent-colored text or links on glass.
- **Shadows and scrim** `[DS-GLASS-009]`: the float shadow is the tier's `--glass-shadow-*`, the top highlight a zero-blur `inset 0 1px 0 var(--glass-highlight-*)`. The strong tier sits over the one modal scrim, `--bg-overlay-dark`. No second scrim for glass.
- **Edge fade** (a blur that tapers off): only at the edge of a scroll area under sticky chrome (below a top bar, above a bottom bar, tab bar or dock), as tall as the chrome plus a short run-out. It counts as one glass surface, never sits mid-content, and is not a scrim for text on a photo `[DS-GLASS-011]`. One element holds both `backdrop-filter` and `mask-image` (each with its `-webkit-` twin) plus `pointer-events: none`. The mask is the eased stop list `--glass-fade-mask`, never a two-stop gradient, and never goes on a parent or with `opacity` under 1, which removes the blur `[DS-GLASS-012]`. A layered fade is optional: up to 4 sibling layers with the same mask at 100%, 75%, 50% and 25% of the height. Stacked blurs add in quadrature (4, 8, 12 and 18 give 23.4), and the total must not exceed `--glass-blur-strong`. Paint cost is not measured: test on a real phone `[DS-GLASS-013]`. The base style is a gradient from `var(--bg-background)` to transparent over the same height. `@supports` for `backdrop-filter` swaps in the blur and mask, and under `prefers-reduced-transparency: reduce` the gradient returns `[DS-GLASS-014]`. Text on a fade follows `DS-GLASS-008`. Content under it may blur, but never hide what a person must read behind it `[DS-GLASS-015]`.
- **In Figma** `[DS-GLASS-010]`: fill the layer with `Component/Glass/Tint-*` at under 100% alpha (or the background blur does not show), stroke it 1px inside with `Stroke-*`, and apply the `Glass/<Tier>` effect style (`Glass/Dark/<Tier>` in a Dark frame, because effect styles do not follow the variable mode). Do not combine Figma's Glass effect with Background blur on one layer. Use the same blur numbers in Figma and CSS, then compare a browser screenshot with the canvas before changing either.

## Shape `[DS-SHAPE]`

Choose a shape role before a number: `--shape-sharp`, `--shape-subtle` (6), `--shape-rounded`, `--shape-soft`, `--shape-pill`, `--shape-circle`, `--shape-responsive-soft`, `--shape-responsive-elliptical`. Decide from size, aspect ratio, prominence and content. Prefer the project's existing component, then a role, then a `--radius-*` token `[DS-SHAPE-001]`.

- Inputs and selects keep the fixed control radius `--shape-subtle`. Tags, chips, pill tabs, segmented controls and status indicators are `--shape-pill`. Avatars and round icon buttons are `--shape-circle`. Don't pill a button or input unless the project's component already is one `[DS-SHAPE-002]`.
- **Button radius scales with visible height** `[DS-SHAPE-008]`: radius = `--shape-button-base` × visible height ÷ default Button height (36). The base is 6 unless the project sets it. A 12px base gives about 9.33 at 28px, 12 at 36 and 16 at 48. Icon buttons that are not round use the same ratio, with their larger touch height on touch. Leave out invisible hit areas. Circular buttons stay round, and joined ButtonGroup seams stay square. The focus ring follows the button's corners.
- **Tabs attached to the panel below** `[DS-SHAPE-009]`: the selected tab has one radius for its rounded top corners and for the mirrored concave quarter circles at its base, scaled by tab height the same way and capped at half the tab's width and at its height. Its bottom is square, and its fill and edge join the panel with no line across. Keep room for the curves outside the hit area. Flush with a panel edge, drop that side's curve and square the panel corner. Pill and underline tabs keep their own shapes.
- Large visual surfaces that change size with the layout (hero media, image-led cards, promo tiles) use `--shape-responsive-soft`. Dialogs, menus and standard cards keep fixed radii `[DS-SHAPE-003]`. `--shape-responsive-elliptical` is for distinctive media only, and is round only on a 3:2 box `[DS-SHAPE-004]`.
- Never write a one-off radius. Use a role or a `--radius-*` token, or name the missing role `[DS-SHAPE-005]`. The nested corner rule applies to closely nested fixed corners only. Inside a proportional, elliptical or capsule parent, pick the child's role on its own `[DS-SHAPE-006]`. Squircle corners are an enhancement on soft and responsive roles only, behind `@supports (corner-shape: squircle)`; tune with `superellipse(n)`, `n` from 1 to 4. Never on controls, pills or circles `[DS-SHAPE-007]`.

## Iconography `[DS-ICON]`

| Size | Class | Use |
|---|---|---|
| 16px | `size-4` | Inline with body/label text, inside inputs |
| 20px | `size-5` | Inline with H4/H5 text, default button icon, the default icon button |
| 24px | `size-6` | The large icon button, nav items |
| 32px | `size-8` | Empty states, feature callouts, large standalone icons |

Tie icon size to the text beside it. One stroke width across the icon set, 1.5px by default (Lucide, Radix Icons); don't mix weights on a screen `[DS-ICON-001]`. If the surrounding text size doesn't map cleanly to a size above, round to the nearest one. The Button sets one more glyph size on its own, 28px for `icon-lg` on a coarse pointer. Never set 28 by hand `[DS-ICON-002]`.

**Icon buttons** have three sizes: the visual (the box you draw), the target (the area you can tap or click) and the glyph (the icon inside). The visual can be smaller than the target. The extra area is invisible `[DS-A11Y-001]`.

| Size | Visual / glyph, fine pointer | Visual / glyph, coarse pointer | Target, fine / coarse | Use for |
|---|---|---|---|---|
| `icon-sm` | 28 / 16 | 36 / 20 | 44 / 48 | Dense toolbars, table rows, a button inside a field |
| `icon` (default) | 36 / 20 | 48 / 24 | 44 / 48 | App bar actions, card actions, close |
| `icon-lg` | 48 / 24 | 56 / 28 | 48 / 56 | A primary on-screen action, media controls, a bottom nav item on touch |

- **Sizes** `[DS-ICON-003]`: follow the Button heights (28, 36, 48), so an icon button next to a field or text button has the same height. The pointer picks the column (`@media (any-pointer: coarse)`), never the screen width. There is no tablet column. Never smaller than `icon-sm`, except a button inside a field and a chip's remove control. One size and one glyph size per row. In Figma the set is Icon Button (Sm 28, Reg 36, Lg 48).
- **Gap** `[DS-ICON-004]`: targets touch but never overlap. The gap between two visuals is at least the larger of 8px and the target minus the visual: 16 between `icon-sm` buttons on a fine pointer, 12 on a coarse pointer, 8 for `icon` and `icon-lg`. If the row can't fit it, move actions into a menu.
- **Name the action** `[DS-ICON-005]`: `aria-label="Add to favorites"`, not "Heart". A Tooltip with the same text supplements it and never replaces it. Icon-only only for actions everyone knows (search, close, add, delete, more, favorite, play).
- **Placement** `[DS-ICON-006]`: app bar `icon`, at most 4 actions plus a "More actions" menu. Dense toolbar `icon-sm`. Table row `icon-sm`, at most 3 visible. Close a dialog, sheet or panel: `icon` in the top end corner, `aria-label="Close"`. Inside a field: an `icon-sm` (28) or `icon-xs` (24) button, never taller than the field. Bottom nav on touch: `icon-lg` with a label, navigation only. Primary on-screen action: `icon-lg`, with emphasis from the variant. AI chat message actions (copy, rate, retry): `icon-sm` with no background, at most 4 in the row. There is no 20px or 24px icon button. A chip's remove control may be smaller only in a chip under 28px tall, with a 24px target and spacing around it, and never as the only way to do a destructive action.
- **Styles by background** `[DS-ICON-007]`, one style per row:

| Style | Button `variant` | Resting fill | Use for | Figma set |
|---|---|---|---|---|
| No background | `ghost` | none | Toolbars, app bars, table rows, chat message actions. The default | Icon Button |
| Soft | `soft` | `--action-icon-soft-resting` (black 8% / white 8%) | A button that must read as a button at rest on a plain surface | Icon Button Soft |
| Glass | `glass` | the glass subtle tier | An icon button floating over an image, video or map, and nowhere else `[DS-GLASS-001]` | Icon Button Glass |

  Soft's hover and pressed fills (12% and 20%) are one step above the ghost's, so a resting Soft never looks like a hovered ghost.

## Layout & Responsive `[DS-LAYOUT]` `[DS-RESPONSIVE]`

**Fitting the screen**

- Never `vh` `[DS-LAYOUT-001]`. `svh` by default (heroes, modals, anything that must fit), `lvh` for full-screen backgrounds, `dvh` when the layout must follow the browser bars or the keyboard: an app shell with a bottom bar, a chat, a checkout, a bottom sheet, a full-screen form.
- Skip rendering sections far below the fold with `content-visibility: auto` and `contain-intrinsic-size` `[DS-LAYOUT-002]`.
- Mobile first `[DS-RESPONSIVE-001]`. Check each design at the start of every grid class: 360, 600, 768 and 1024px `[DS-RESPONSIVE-002]`. Components respond to their container, layouts to the window, and both are written in `em` `[DS-RESPONSIVE-003]`. Touch targets, type size and contrast hold at every width `[DS-RESPONSIVE-004]`. Don't design desktop first and assume the phone will work `[DS-RESPONSIVE-005]`.
- **When it doesn't fit:** keep the primary content at a comfortable size and let secondary content (metadata, supporting stats, decoration) absorb the squeeze `[DS-RESPONSIVE-006]`. First reflow (grid to one column), then collapse (a filter bar into a Filters button and a panel), then hide what only helps at a glance. Shrinking text or spacing is the last resort `[DS-RESPONSIVE-007]`.

**Dialogs on a phone** (below 768px): a dialog that holds a choice (confirm, select, quantity, slider) is a bottom sheet, at most 90dvh, with a stacked footer, the primary button on top, and a visible Close or Cancel `[DS-RESPONSIVE-008]`. A dialog that takes text is a full-screen form: a 56px header, and the footer at the bottom of the scroll area so the keyboard cannot cover it `[DS-RESPONSIVE-009]`. Both pad their edges by the safe area `[DS-RESPONSIVE-010]`.

**Phone rules for every screen**

- People can always zoom: the viewport tag never sets `maximum-scale`, `minimum-scale` or `user-scalable=no`. Field text is 16px or more on touch, so iOS does not zoom in by itself `[DS-RESPONSIVE-014]`.
- Backgrounds reach the edge of the screen. Content and controls stay inside the safe area. Every fixed bar and edge-to-edge screen pads by the larger of its token padding and `env(safe-area-inset-*)`, with `viewport-fit=cover` in the tag `[DS-RESPONSIVE-015]`.
- Hover is an extra, never the only way. Anything shown on hover (row actions, a card's overlay, a More button) is visible at rest on touch, and shows on keyboard focus too. Menus open on click and tap. Width never tells you the input: an iPad is wide and has a finger `[DS-RESPONSIVE-016]`.
- A bar pinned to the bottom (Pay, a chat composer, form actions) stays above the on-screen keyboard. The bottom nav hides while the keyboard is open, and the focused field scrolls into view with its label and error `[DS-RESPONSIVE-018]`.

**Building the layout**

- Space siblings with `gap` (auto layout spacing), not margins `[DS-LAYOUT-COMP-001]`. No wrapper with no job `[DS-LAYOUT-COMP-002]`. In code: `min-width: 0` on flex children that hold text `[DS-LAYOUT-COMP-003]`, `aspect-ratio` for ratio boxes `[DS-LAYOUT-COMP-005]`, `object-fit` on images with set dimensions `[DS-LAYOUT-COMP-006]`, and `overflow-wrap: anywhere` plus `minmax(0, 1fr)` tracks for URLs, emails, file names and ids `[DS-LAYOUT-COMP-007]`.
- A container query styles what is inside the container, never the container itself. A container in a shrink-to-fit parent collapses to zero, so give it a width. `container-type: size` only where the height is set `[DS-RESPONSIVE-017]`.

**Widths:** form, field and dialog widths are tokens. Forms use `--width-form-max` `[DS-LAYOUT-WIDTH-001]`. Single-line fields use `--width-field-max`, short fixed-format values `--width-field-narrow`, and only textareas reach the form width `[DS-LAYOUT-WIDTH-002]`. Layouts hold at `--width-viewport-min` with no sideways scroll `[DS-LAYOUT-WIDTH-003]`. Desktop dialogs use `--width-dialog-sm` or `--width-dialog-lg` (chosen by `PATH-D-SIZE` in `vois-patterns`), never wider than the window minus 16px each side `[DS-LAYOUT-WIDTH-004]`.

| Token | px | Use |
|---|---|---|
| `--width-form-max` | 768 | Form container, and the ceiling for textareas |
| `--width-field-max` | 400 | A single-line field |
| `--width-field-narrow` | 240 | Postal code, state, expiry, security code |
| `--width-viewport-min` | 360 | Narrowest supported window |
| `--width-dialog-sm` | 344 | The standard dialog: confirmations, one or a few fields |
| `--width-dialog-lg` | 560 | A textarea or content that needs the width. Always one column |
| `--hit-area-min` / `--hit-area-coarse` | 44 / 48 | Minimum tap area with a mouse / on touch. Never the visual size |

In code these are in `rem`, so they follow the browser font size.

**Textareas that grow:** `field-sizing: content`, never JavaScript `[DS-LAYOUT-FIELD-001]`, with an explicit width `[DS-LAYOUT-FIELD-002]`, a minimum and maximum in lines (`lh`) plus padding, scrolling inside at the maximum `[DS-LAYOUT-FIELD-003]`, and `rows` with `resize: vertical` as the fallback behind `@supports` `[DS-LAYOUT-FIELD-004]`. Textareas start at 3 lines and stop at 12 (`--textarea-min-lines`, `--textarea-max-lines`). Chat inputs run from 1 to 8 (`--chat-input-min-lines`, `--chat-input-max-lines`).

## Grid and Panels `[DS-GRID]` `[DS-PANEL]`

How a page splits into columns, how a card grid picks its count, and how side panels behave. Sizes are token names. Default values are in the table below; if your token source differs, use yours.

**Two widths.** Window width picks the navigation. Region width (window minus side navigation) picks the grid class.

- **Grid classes** `[DS-GRID-001]`: `narrow` from 360px with 4 columns, `sm` from 600 with 8, `md` from 768 with 8, `lg` from 1024 with 12.
- **Navigation shell** `[DS-GRID-002]`: below 768px a bottom bar, from 768 a rail, from 1024 a labeled sidebar. A site shell has a top bar only.
- **Bottom bar** `[DS-GRID-011]`: at most five destinations, each an icon with a short label. Places to go, never actions. It grows by the bottom safe area and hides while the keyboard is open. With more than five, or a tree, the app bar shows a menu button that opens a drawer from the start side.
- **Room after a shell change** `[DS-GRID-012]`: where the rail or sidebar appears, the region left is at least 600px plus the smallest margin, so tables and forms don't flip to stacked rows and back.
- **Content max** `[DS-GRID-003]`: content stops at `--grid-content-max` and centers. A dense page may fill the region instead.
- **Margin and gutter** `[DS-GRID-004]`: the margin grows evenly from 16 (at 360px) to 32 (at 1024), the gutter from 16 (at 600) to 24 (at 768), flat outside those points. In code each is one `clamp()`. The values in between are exempt from the 4 and 8 scale.
- **Safe areas and direction** `[DS-GRID-005]`: the real margin is the larger of the margin and the safe-area inset. Use start and end, never left and right.
- **Measure the parent** `[DS-GRID-006]`: a component measures the space it is given, never the device, model or orientation.
- **Card grids** `[DS-GRID-007]`: columns = max(1, min(cap, floor((inner + gutter) / (item minimum + gutter)))). The cap comes from the page template, `inner` is the region minus both margins, and the item minimum is an `--item-min-*` token. Never a fixed three columns at every width. In code, use a container and `auto-fill`.
- Larger text raises the item minimum, so the count drops `[DS-GRID-008]`. A region is fluid, a fraction, auto or a token, and fits the class's columns: 8 split 4/4 or 5/3. A region that doesn't fit stacks or folds `[DS-GRID-009]`. One token unit is one CSS pixel, dp or point `[DS-GRID-010]`.

**Panels** (a surface that opens at the side of a page)

- Push moves the content over, for looking at page and panel together. Overlay floats, for a task that ends `[DS-PANEL-001]`. Below 768px every panel is full screen `[DS-PANEL-002]`. From 768px a panel pushes only if the window minus the rail minus the panel leaves `--main-min`; otherwise it overlays `[DS-PANEL-003]`. The sidebar folds to the rail before a panel turns into an overlay `[DS-PANEL-004]`.
- Push width is `--panel-push-default`, resizable between its minimum and maximum `[DS-PANEL-005]`. Overlay width is the smaller of its tier and half the window (rounded down to a multiple of 4), never under `--panel-overlay-min` `[DS-PANEL-006]`.
- A list and its detail sit side by side only if each pane gets `--pane-min`. Otherwise the detail is its own screen with Back `[DS-PANEL-007]`. Widths are token names, never raw numbers `[DS-PANEL-008]`.

| Tokens | Default px |
|---|---|
| `--grid-content-max`, `--nav-rail`, `--nav-sidebar` | 1200, 80, 240 |
| `--panel-push-min`, `--panel-push-default`, `--panel-push-max`; `--main-min` | 280, 320, 400; 480 |
| `--panel-overlay-min`, `--panel-overlay-sm`, `--panel-overlay-md`, `--panel-overlay-lg`; `--pane-min` | 320, 360, 480, 640; 360 |
| `--item-min-icon-tile`, `--item-min-logo`, `--item-min-card`, `--item-min-plan`, `--item-min-story` | 64, 96, 152, 216, 264 |
| `--region-subnav`, `--region-contents`, `--region-filters`, `--region-right-rail`, `--region-company-facts`, `--region-buy-box` | 200, 240, 280, 320, 320, 380 |
| `--measure-onboarding`, `--measure-feed`, `--measure-settings`, `--measure-article` | 560, 600, 640, 680 |

## Resizable Panels `[DS-SPLIT]`

For panes that share one box and a divider people drag.

- **Divider** `[DS-SPLIT-001]`: a 1px `--border-interactive` line, never thicker to make it easier to grab. An invisible grab area sits on it, at least 10px across with a mouse and 20px on touch, along its full length. The line takes its active color after the pointer rests on it for 100ms, and at once on press and drag. Keyboard focus shows the focus ring.
- **Sizes** `[DS-SPLIT-002]`: every pane has a minimum, and every pane but one a maximum. That one, the main content, fills the rest. Chrome (sidebar, inspector, terminal) is sized in pixels from the panel tokens, a content split (editor and preview) in percentages.
- **Collapse** `[DS-SPLIT-003]`: to a rail or to zero, only after the drag goes past the minimum by a threshold. The content keeps its minimum width and is clipped, so nothing rewraps and rail icons don't move. Rail icons get tooltips. A pane reopens at the size it had, and a pane at zero has a toggle outside it.
- **Reset and cancel** `[DS-SPLIT-004]`: a double click restores the default sizes. Escape during a drag puts the panes back.
- **Keyboard and names** `[DS-SPLIT-005]`: the divider is a focusable `separator` named for what it moves ("Resize sidebar"). Arrows step it, Home and End go to the ends, Enter collapses or opens, F6 goes to the next divider. If a focused pane collapses, focus moves to its divider or toggle.
- **Memory** `[DS-SPLIT-006]`: sizes are saved per layout and restored before the first paint.
- **Motion** `[DS-SPLIT-007]`: a drag follows the pointer and a key step lands at once, with no transition. A collapse, open or reset from a button may take the base duration.
- **Narrow** `[DS-SPLIT-008]`: below 768px, or when the panes don't fit, show one pane and make the others overlays or screens. No divider remains. **Right to left** `[DS-SPLIT-009]`: the divider moves the way the person sees it.

## Data Tables `[DS-TABLE]`

- **One scroll owner, chosen on purpose** `[DS-TABLE-001]`: a sticky header sticks to its nearest scroll container, and any `overflow` other than `visible` or `clip` makes one.
- **Complex table:** the wrapper owns both axes (`overflow: auto`, bounded height, sticky header inside, `scrollbar-gutter: stable`, `overscroll-behavior-x: contain`, `scroll-padding-block-start` equal to the header height) `[DS-TABLE-002]`. **Simple table:** no overflow on the wrapper, the header sticks to the page, no sideways scroll `[DS-TABLE-003]`.
- Don't use `overflow: auto clip` to keep a header sticky: `clip` computes to `hidden` beside `auto` `[DS-TABLE-004]`. Every flex or grid ancestor up to the app shell has `min-inline-size: 0` and `min-block-size: 0` `[DS-TABLE-005]`.
- **Pinned first column:** `position: sticky`, `inset-inline-start: 0`, opaque background, local z-index (column 1, header 2, corner 3) inside `isolation: isolate`, plus `scroll-padding-inline-start` `[DS-TABLE-006]`. Sticky cells need `border-collapse: separate` and `border-spacing: 0` `[DS-TABLE-007]`.
- Layout keys off the container: `container-type: inline-size` outside the wrapper, `@container (width < 37.5em)` for narrow `[DS-TABLE-008]`. Use `table-layout: fixed`, explicit widths, left-aligned text, right-aligned `tabular-nums` numbers, and long text cut in the middle so its start and end both show `[DS-TABLE-009]`.
- **Scrollbars:** `scrollbar-width: thin`, a neutral `scrollbar-color`, no `::-webkit-scrollbar`, never hidden on a table that scrolls sideways `[DS-TABLE-010]`; `scrollbar-gutter: stable` `[DS-TABLE-011]`; `overscroll-behavior-x: contain` only `[DS-TABLE-012]`; `scroll-padding-block-start` so focused rows aren't hidden `[DS-TABLE-013]`.
- **Wheel lock:** a complex table scrolls one axis per gesture (a non-passive wheel handler, `ctrlKey` passes through, one shared hook with an opt-out). Simple tables skip it. Leave touch alone `[DS-TABLE-014]`.
- **Accessibility:** the scroll owner has `tabindex="0"`, `role="region"` and an `aria-label`. Keep real table elements, a button in a sortable `th`, `aria-sort`. `role="grid"` only with arrow-key navigation `[DS-TABLE-015]`.
- Paginate by default. Virtualize only for thousands of rows `[DS-TABLE-016]`. Row highlights and scroll shadows respect reduced motion `[DS-TABLE-017]`. A sideways-scrolling table shows a cue `[DS-TABLE-018]`.
- **Sizes** `[DS-TABLE-019]`: `--table-header-h` 2.5rem (40), `--table-row-h-dense` 2rem (32, pointer devices only), `--table-row-h-regular` 2.75rem (44), `--table-row-h-comfortable` 3.5rem (56). If a size is missing, propose it.

## Dates and Times `[DS-DATE]`

- **Write the month as a word** in the reader's locale: `Mar 4, 2026`, or `4 Mar 2026`. Never `03/04/2026`. ISO dates are for data only `[DS-DATE-001]`.
- **Leave the year out in the current year**, and show it otherwise. Keep it where any date in the list needs it, and on records people return to much later (contracts, invoices) `[DS-DATE-002]`.
- **Ranges** show each shared part once: `Mar 4–9`, `Mar 28 – Apr 3`, `Dec 28, 2026 – Jan 3, 2027`. A stated length counts both ends `[DS-DATE-003]`.
- A plain day (due date, birthday, all-day event) never shows `12:00 AM` and never moves with a time zone `[DS-DATE-004]`. Today, yesterday and "Last 7 days" are counted in the reader's own zone `[DS-DATE-005]`. A time that people elsewhere may read shows its zone, and marks `+1 day` or `−1 day` when the day changes `[DS-DATE-006]`.
- **Relative labels:** `now` under a minute, then minutes, then hours on the same day, then calendar days (`yesterday`, `in 3 days`) under a week, then the date. The full date, time and zone are one step away in the detail view or a Tooltip, never only in the Tooltip `[DS-DATE-010]`. They all update from one timer, without animation `[DS-DATE-011]`.
- **One format per table column.** If any row needs the year, every row shows it. Don't mix relative and absolute. Sort by the stored value `[DS-DATE-012]`.
- A field for a typed date shows an example of the format in visible hint text, not only in the placeholder `[DS-DATE-013]`.
- **In code:** keep a day as `YYYY-MM-DD` text and never pass it to `new Date()` `[DS-DATE-007]`. Store instants in UTC, with the place's zone for an event tied to a place `[DS-DATE-008]`. Add days and months by the calendar, not in milliseconds, and stop at the end of a shorter month `[DS-DATE-009]`.

## Marketing Type & Spacing `[DS-MKT]`

Marketing surfaces only (landing pages, product marketing, public site pages). Product UI keeps the Typography and Spacing rules as written `[DS-MKT-001]`.

- The display face (`--font-heading`) carries display and h2 only and is never used below 28px; the text face (`--font-body`) carries everything else. Both roles can be one family at different weights `[DS-MKT-002]`. One display headline per page and one h2 per section `[DS-MKT-003]`.
- **Scale (a starting point; values are estimates, keep the ratios):** display 40/44 mobile and 72/76 desktop; h2 28/34 and 44/50; h3 20/26 and 24/30; lead 18/26 and 20/30; body 16/24 and 17/26; small 14/20 and 15/22 `[DS-MKT-004]`.
- Cap marketing body text at `56ch`, replacing the 65ch cap on marketing surfaces. Headings may run narrower `[DS-MKT-005]`.
- The gap between sections is about 4x the gap between a section heading and its content, and 12 to 15x the gap between a heading and its body text. If the page feels cramped, widen the section gap first, then cut content; don't add dividers to compensate `[DS-MKT-006]`. Keep the gap inside a block smaller than the gap between blocks, or the page reads as one pile `[DS-MKT-007]`.
- Section-to-section gaps may exceed 128px, up to 240px, in steps of 8, using a spacing token. This is an exception to the allowed-values list; divisible by 4 or 8 still holds `[DS-MKT-008]`.
- **Feature media:** screenshots and product media may span the full content width, with copy beside or above them still at 56ch, and never scaled past their capture size `[DS-MKT-009]`. Browser, app and phone frames have a 12px radius on a phone and 16px on desktop, unless a frame token says otherwise `[DS-MKT-010]`. A frame has at most one shadow step, the same as a marketing card on that page `[DS-MKT-011]`.

## Motion `[DS-ANIMATION]` `[DS-MOTION]`

`vois-patterns` decides what should move and why. `vois-components` has the build spec for each move. This section has the values and the limits.

**Tokens.** Timing and easing come from motion tokens, never a literal in a component `[DS-MOTION-001]`. Starting values, to tune in your product:

| Token | Value | Use |
|---|---|---|
| `--motion-duration-instant` | 100ms | Micro feedback, the exit half of a page change |
| `--motion-duration-fast` | 150ms | Icon morphs, rolling digits, tab moves, small crossfades, every reduced-motion fade |
| `--motion-duration-base` | 250ms | Label morphs, trays opening and resizing, a tray growing out of its button, list reorder |
| `--motion-duration-slow` | 400ms | Large elements only: a tray expanding to a full page, a card becoming a header |
| `--motion-duration-spin` | 800ms | One turn of a spinner |
| `--motion-duration-shake`, `--motion-distance-shake` | 280ms, 6px | The error shake |
| `--motion-ease-standard` | cubic-bezier(.165, .84, .44, 1) | The default for every move |
| `--motion-ease-emphasized` | cubic-bezier(.23, 1, .32, 1) | A stronger ease-out |
| `--motion-distance-short` | 12px | How far a label or a page slides. One value per project, 8 to 16 |

Named easings: `ease-out` for taps, `ease-in-out` for changes that stay on screen (progress, toggles), `linear` only for constant loops, `ease` for quiet ambient motion such as a toast.

**Limits**

- UI animation stays under 300ms `[DS-ANIMATION-001]`. Large elements entering may take up to 500ms `[DS-ANIMATION-002]`, and only they use the slow token `[DS-MOTION-002]`.
- A morph runs inside one duration token. Old leaves while new arrives, never out and then in `[DS-MOTION-003]`.
- Don't animate what the keyboard repeats, such as arrow-key moves. Enter on a link is one action and moves as a click does `[DS-ANIMATION-003]`.
- Never grow from scale 0. Start at 0.9 or more; the icon swap in `DS-SURFACE-014` is the one exception `[DS-ANIMATION-005]`. Grow from the control that opened it, not from the center `[DS-ANIMATION-006]`.
- Hover effects only where there is a real pointer `[DS-ANIMATION-007]`. A pressed button scales to 0.96, never below 0.95, and can turn it off `[DS-ANIMATION-008]`. In code, add `will-change` only after you see a stutter `[DS-ANIMATION-009]`.
- Springs only with no bounce and a token duration. A move that is interrupted continues from where it is, at its current speed `[DS-MOTION-006]`.
- **Error shake** `[DS-ANIMATION-010]`: only after a rejected submit, never while typing or on blur. Shake only the first invalid field, once, and give it focus. The message stays until the value is fixed; the red edge shows when focus leaves. No shake under reduced motion.

**Trays, travel and delight**

- A tray is one container that stays mounted while its steps swap, and its height follows the step `[DS-MOTION-004]`.
- When an element travels between views, what it leaves behind may dim and blur, up to 4px. The traveller itself is never blurred `[DS-MOTION-005]`.
- Delight (confetti, a shimmer, an easter egg) never blocks the task or carries meaning alone. Loops pause under reduced motion and while the page is hidden. Nothing flashes more than three times a second. One-off effects play once and can be skipped. Humor never appears in an error `[DS-MOTION-007]`.

**Page transitions**

- Only the content area moves. The header, sidebar, tab bar and other chrome stay still `[DS-MOTION-008]`.
- **Direction comes from the destination** `[DS-MOTION-009]`. Forward enters from the end side (the right in a left-to-right language), and back mirrors it. Peers such as route tabs move by their order. A view that opens over its parent enters the way its container does, while the parent stays still. An unrelated destination crossfades. The page slides 12px and fades in over 250ms while the old one fades out in 100ms; a route tab takes 150ms. A page never scales or blurs.
- Slide only to a page that is ready within about 100ms. Otherwise fade, and show its loading state at once. Never hold the old page while the network answers `[DS-MOTION-010]`.
- One shared element travels per page change, two if they are a pair, and at most three named elements change. Every name is unique on the page `[DS-MOTION-011]`.
- Every page change resets the scroll (back restores it), moves focus to the new page's heading, except after a route tab, and updates the title `[DS-MOTION-012]`.

**Reduced motion** `[DS-ANIMATION-004]`: nothing moves and nothing cuts. No slide, travel, scale, rotation, parallax or blur ramp. What would have moved crossfades in place, opacity only, over 150ms. Opacity and color changes keep their timing. Drags, keyboard moves, values that update faster than the fade, a switch thumb and a disclosure chevron change at once. Loops stop, and a loading indicator stays visible and still with its label. Never a global switch that sets every duration to 0.01ms, because that turns the fade into a cut.

## Accessibility `[DS-A11Y]`

These are not optional.

- Every interactive element has a hit area of at least 44px both ways (`--hit-area-min`), and 48px on touch (`--hit-area-coarse`). The visible element can be smaller; the extra area is invisible. The divider between resizable panes is the one exception (`DS-SPLIT-001`) `[DS-A11Y-001]`.
- **Focus:** `:focus-visible` for rings (keyboard and assistive tech, not mouse) `[DS-A11Y-002]`. Never remove `outline` without a `:focus-visible` replacement `[DS-A11Y-003]`.
- **Focus ring geometry** `[DS-A11Y-018]`: the ring is an external outline, `outline: var(--focus-ring-width) solid var(--border-state-focus)` with `outline-offset: var(--focus-ring-offset)` (2px and 2px). Keep the control's own 1px border and its size. A text field's edge takes the active color (`--border-state-active`) while it is in use, but never swap the border for a thicker one, and never set `border-radius` on focus, because the browser draws the outline at the control's radius plus the offset. Where a ring would be clipped (an item in a scrolling or `overflow` container), draw it inside with a negative offset in the same color. Error or focus, never both: while a control in error has focus, or its list is open, show the normal focus look with no red. The red comes back when focus leaves, and the message stays. `--border-state-focus` is Blue-10 in light and Blue-8 in dark, and meets 3:1 on every surface in both themes.
- **Contrast:** normal text 4.5:1, large text (18px+ regular or 14px+ bold) 3:1, UI components and graphics 3:1 `[DS-A11Y-004]`. One exception: the resting edge of a text field, textarea or select trigger (`--input-border`, Gray-4 in light) may be lighter when the field has a visible label that stays visible, because the label shows where the field is (WCAG 1.4.11). A placeholder is not a label. A field with no visible label needs a 3:1 edge (`--control-border`). In code, `prefers-contrast: more` brings the 3:1 edge back. The placeholder, the focus ring, the active and error edges, and the outline of a Checkbox, Radio or Switch keep their minimums.
- **Field states show in the fill and the edge:** empty is soft gray (`--input-resting`) with the light edge, in use is white with `--border-state-active` inside the focus ring, and filled is white with the light edge.
- **Semantics:** `<button>` for actions, `<a>` for navigation `[DS-A11Y-005]`. Labeled inputs, not placeholder-only `[DS-A11Y-006]`. `aria-label` on icon-only buttons `[DS-A11Y-007]`. `aria-hidden` on decorative icons `[DS-A11Y-008]`. `aria-live="polite"` or `role="alert"` on errors `[DS-A11Y-009]`. `alt` on all images, `alt=""` if decorative `[DS-A11Y-010]`. `ul`/`ol` for lists `[DS-A11Y-011]`. `<br>` only for in-content breaks `[DS-A11Y-012]`. `loading="lazy"` below the fold only `[DS-A11Y-013]`. `<time datetime>` for dates `[DS-A11Y-014]`. Heading elements for structure, not size `[DS-A11Y-015]`. `fieldset`/`legend` for radio and checkbox groups `[DS-A11Y-016]`. Color is never the only state signal `[DS-A11Y-017]`.
- **Page changes:** after navigation inside an app, move focus to the new page's main heading and update the title. Not on the first load, and not after a route tab, where focus stays on the tab `[DS-A11Y-038]`.
- **Dialogs** follow `DS-A11Y-019` to `DS-A11Y-023` under Components.
- **What the caller must supply** (Radix and native elements handle roles and keys, not names): a tooltip trigger can take focus, the tooltip opens on focus and hover, never holds the only copy of information, and is not put on a disabled control `[DS-A11Y-029]`. A Select, Combobox or Command input is named by its visible label (`aria-label` only if there is none) `[DS-A11Y-030]`. Helper and error text is linked with `aria-describedby`, and a failed input has `aria-invalid` `[DS-A11Y-031]`. Every tab has a text name, and each tab list its own `aria-label` when there is more than one `[DS-A11Y-032]`. A data table has a name (`caption`, `aria-label`) and `th` cells with `scope` `[DS-A11Y-033]`. A toast is announced politely (assertive only for an urgent error), stays while hovered or focused, and never holds the only copy of a result or action `[DS-A11Y-034]`. A Switch, Checkbox or Radio has a visible label tied to the control, and a Switch label names the setting and does not change with state `[DS-A11Y-035]`. A menu or popover closes on Escape and returns focus to its trigger, and is built from Radix, not a positioned `div` `[DS-A11Y-036]`. A loading Spinner or Skeleton has a text name in a polite live region, or `aria-busy` on the region `[DS-A11Y-037]`.

**Questionnaires** (one-question-per-screen flows, polls, quizzes; the pattern is `PATH-H` in `vois-patterns`):

- Mark every question Required or Optional in words, not an asterisk alone. Set `aria-required`. After a failed check set `aria-invalid`, put a specific error under the question and move focus to the first error `[DS-A11Y-024]`. Moving between questions moves focus to the new title and announces it, for Next and for Back `[DS-A11Y-025]`.
- Honour `prefers-reduced-motion` and also offer a visible Reduce motion control, which starts from the device setting and never starts on by itself. Between questions use no slide or scale: fade the old question out and the new one in over 150ms `[DS-A11Y-026]`.
- Poll and quiz results never rely on color alone. The correct option has a check icon and the words "Correct answer". The respondent's pick has "Your answer". Each row reads as text (label, percent, count). Bars are `aria-hidden` and the fill has 3:1 against its track `[DS-A11Y-027]`. Announce one short summary in a polite live region and move focus to the results heading. Bars that grow stay under 300ms, and crossfade under reduced motion `[DS-A11Y-028]`.
- Primary action in a sticky bar inside the scrolling container, never `position: fixed`, because the keyboard covers it. Add `padding-bottom: calc(12px + env(safe-area-inset-bottom))`. Errors go above the input `[DS-RESPONSIVE-011]`. Below 360px a 5-point Likert goes vertical if a point is under 44px, rank keeps 44px drag handles and arrow buttons, text stays 16px, and nothing scrolls sideways at 320px `[DS-RESPONSIVE-012]`. Option rows (radio, checkbox, poll results) are 56px minimum at every width, an accepted exception to compact density that applies inside `PATH-H` only `[DS-RESPONSIVE-013]`.

## Code Rules `[DS-CSS]` `[DS-TAILWIND]` `[DS-STYLEX]`

Only when you write code. Check which styling engine the project uses. A workspace uses one, not both.

- **CSS:** no inline styles where a token exists `[DS-CSS-001]`. Never `#id` for styling `[DS-CSS-002]`, at most 2 levels of nesting `[DS-CSS-003]`, `:is()` to group `[DS-CSS-004]`, `:where()` for zero-specificity base styles `[DS-CSS-005]`, and layout properties kept apart from visual ones `[DS-CSS-006]`. Breakpoints in `em`, in media and container queries `[DS-CSS-007]`: `sm` 37.5 (600px), `md` 48 (768), `expanded` 52.5 (840, Android only), `lg` 64 (1024), `xl` 80 (1280).
- **Tailwind v4:** tokens live in `:root` and `.dark`, with `@theme inline` aliases for the names utilities need, such as `--color-popover: var(--popover)` `[DS-TAILWIND-001]`. `@import "tailwindcss"`, not separate layers `[DS-TAILWIND-002]`. An arbitrary value (`w-[237px]`) means round to the scale or flag a missing token `[DS-TAILWIND-003]`. No undocumented `!important` `[DS-TAILWIND-004]`. Never `transition: all` `[DS-TAILWIND-005]`. Write `duration-[var(--motion-duration-fast)]`, because `duration-fast` silently does nothing.
- **StyleX:** confirm the build plugin first `[DS-STYLEX-001]`. Tokens from `stylex.defineVars()`, never literals `[DS-STYLEX-002]`. Themes with `createTheme()` `[DS-STYLEX-003]`. Variants are `create()` keys merged in `stylex.props()`, most specific last `[DS-STYLEX-004]`. No inline `style` for a value a key covers `[DS-STYLEX-005]`. Breakpoints in `defineConsts()`, in `em` `[DS-STYLEX-006]`.

## Anti-Slop `[DS-SLOP]`

The rest of this skill checks whether UI is *correct*. This section checks whether it is *generic*: the defaults that make AI-made work easy to spot even when every token is right. Most are judgment calls. Read VARIANCE first: a deliberately symmetric product screen is fine, a marketing page that *defaults* to centered everything is not.

- **Centered everything** `[DS-SLOP-001]`: above VARIANCE 4, a centered headline, subtext and one button is the most common AI layout. Use a split, asymmetric or offset structure, and center only on purpose.
- **The AI gradient** `[DS-SLOP-002]`: purple or indigo to blue or cyan, in backgrounds or text. Use the workspace's accent tokens.
- **Three equal feature cards** `[DS-SLOP-003]`: vary the sizes, promote the primary one, or use a bento grid. On marketing pages three blocks is the ceiling, not the target.
- **Eyebrow overuse** `[DS-SLOP-004]`: about one uppercase label per three sections.
- **Emoji as icons** `[DS-SLOP-005]`: use the icon set. Emoji in content people write is fine.
- **Zigzag repetition** `[DS-SLOP-006]`: at most two alternating image and text rows, then break the pattern.
- **Spec-sheet tables in marketing** `[DS-SLOP-007]`: use grouped cards or stats. Real product data tables are fine.
- **Symmetry as the only rhythm** `[DS-SLOP-008]`: a page needs some change of pace, even at low VARIANCE.
- **No em dashes in copy** `[DS-SLOP-009]`: use a period, comma or colon, or rewrite the sentence.
- **Cards around everything** `[DS-SLOP-010]`: a static section needs no border or shadow. Keep shadows for things people pick up, hover or act on.
- **Over-styled active states** `[DS-SLOP-011]`: a colored left border with rounded corners on a nav item. A quiet background or text color is enough.

## Quick Reference

| Situation | What to do |
|---|---|
| Card needs depth | A tier token (`--shadow-base` to `--shadow-xlarge`), not a border or a raw shadow |
| Dark mode depth | A lighter fill step plus `--elevation-hairline`, not shadow alone |
| Radius you want to hand-write | Pick a shape role, or name the missing one |
| Icon-only button | 28 / 36 / 48, a step up on touch, targets never overlap, a name for the action |
| Focus ring | 2px outline, 2px offset, `--border-state-focus` |
| Status color | `info`, `positive`, `negative` or `notice` tokens |
| Popup opened from a dialog | Its own layer and fill (`--elevation-surface-popup`), above the modal |
| Something moves | A duration token, the standard easing, and a crossfade for reduced motion |
| Value not in tokens | Flag it, don't invent it |
