---
name: vois-tokens
description: Rules and patterns for building UI with shadcn/ui, Tailwind v4 or StyleX, and Motion against a Vois design token set. Use when building components, pages, or any UI that should conform to the workspace design system. Covers spacing, typography, color tokens, component architecture, animation, accessibility, and modern CSS/StyleX patterns.
version: 1.78.0
---

# Vois Tokens Skill

You are building UI for a design system that uses **shadcn/ui**, **Tailwind v4 or StyleX**, and **Motion**. This skill defines the rules, constraints, and patterns you must follow. Deviation from these rules produces inconsistent, unmaintainable UI.

**Determine the styling engine before applying implementation-layer rules.** Check `package.json` for `tailwindcss` vs `@stylexjs/stylex`, or look for existing `stylex.create()` usage; ask if genuinely ambiguous. Everything in this skill except `references/tailwind-v4.md` and `references/stylex.md` (and the handful of rules tagged `engines` in `data/vois-rules.json`) applies identically regardless of engine.

This SKILL.md is the entry point. Detailed rules for each topic live in `references/` — read only the file(s) relevant to what you're building, not all of them every time.

**Automated checks:** a deterministic detector (`scripts/detect.mjs`) covers the mechanically-verifiable subset of the Pre-Submit Checklist below, plus ten lookalike checks from `vois-components`, and can run as a per-edit hook in Claude Code, Cursor, or Codex. The hook only nudges; `scripts/check.mjs` runs the same checks as a CI gate that fails a pull request on new findings, and `eslint-plugin/index.mjs` shows them in the editor as ESLint rules. See `references/hooks.md` for setup and which rules are covered.

---

## The build route

When someone asks you to build, add or change something people will see, take these steps in order. Open each skill when you reach it: load the skill, or read its `SKILL.md`. Seeing it named here does not count, and neither does reading one of its reference files.

1. `design-ask`: what is really being asked, and what you are assuming.
2. `vois-patterns`: the structure, and which extra skills this request needs.
3. `vois-components`: which components, and which of them the project already has.
4. `vois-tokens`: spacing, type, color and motion. Then write the code and save the files.
5. `righter`, only after the files are saved: read every word in them, and fix it there. Do not load it with the others.

**You are at step 4.** If no component has been picked yet, open `vois-components` first. On a website landing page or homepage, also read `references/marketing-type-and-spacing.md`. Do not open `righter` yet. When the code is written and saved, **open `righter`**, even if you used it earlier. The work is not finished until that pass is done.

**A small change** (one control or component, or a fix on a screen that already exists) does not take this route. Look the component up instead of reading whole skills. From the app's folder, run `node <skills>/vois-components/scripts/query.mjs --local . <Component>`, where `<skills>` is the folder these skills are installed in, and build from the packet it prints. Several names can go in one command: `--local . Dialog Button`. Run it alone, as one plain command with the real path written out: no variables, loops, pipes, or other commands on the line. If it can't run, open `vois-components` instead. Open a skill only for what the packet does not answer, such as `righter` when you write more than a label.

A new screen, form, dialog or flow takes every step. When there is nothing to build (a question, a copy fix, a review), use only the skill that answers it. If `vois-router` or `vois-loop` is running the work, follow its order instead. If a skill is not installed, say so in one line and go on.

---

## Taste dials

If vois-router loaded `VOIS.md`, you'll be handed three 1-10 dials —
**VARIANCE** (layout asymmetry), **MOTION** (animation richness), **DENSITY**
(information per screen). They tune choices you'd otherwise make by default:

- **DENSITY** biases spacing scale and default paddings/gaps — high density
  reaches for the tighter end of the 4/8 scale, low density the looser end.
- **MOTION** biases how much animation to add — low motion means essential
  feedback only; high motion means richer entrance/transition choreography.
- **VARIANCE** biases layout — low means symmetric grids, high means asymmetry
  is welcome. VARIANCE also gates `DS-SLOP-001` (centered-hero default fires
  above 4).

**Dials never override hard rules.** Every guardrail still applies at every dial
value: animations stay under the 300/500ms caps and honor `prefers-reduced-motion`
even at MOTION 10; contrast, touch targets, and spacing-on-the-4/8-scale hold
even at DENSITY 10. Dials choose *within* the allowed range; they never widen it.
If no dials were passed, use 5 for VARIANCE and DENSITY. For MOTION go by the
product: 7 for a consumer app, 4 for a marketplace, 3 for B2B software, 2 for an
internal tool or an API platform, and 4 if you can't tell which it is.

---

## Before You Write Anything

1. Check what exists: the project's components, its component manifest, then the Vois registry (`vois-components`, Start From What Exists). If a component exists for what you need, use it and build on top of it `[DS-COMPONENT-008]`. Do not copy or rewrite it, and do not change its color, corner radius or shadow where you use it `[DS-COMPONENT-009]`.
2. Use the Vois token's name from Figma: its Web code syntax, in four layers (Global, Base, System, Component). The naming rules and the shadcn/ui mapping are in `references/figma-variables.md` `[DS-TOKEN-002]`. Check `data/tokens.json` for the value you need (spacing, type scale, color, elevation, icon size, breakpoints). If a token exists, use it. Do not hardcode anything. For a project that installs it, the registry's `vois-tokens` item (in the `ommakes/Skills` repo at `registry/vois/tokens/vois-tokens.css`) seeds defaults for the tokens that are Figma variables: colors in light and dark, radius, spacing, size, the grid and panel widths, and the five shadows. It does not hold type, motion, z-index or the other `data/tokens.json` values. If a `vois_get_tokens` tool is available, it serves your workspace's live values: prefer those.
3. If neither exists, flag it — don't invent values or components.
4. If a `vois_record_rule_usage` tool is available, call it after completing any UI work with the rule IDs you applied — this feeds the self-improving design system. If you violated a rule or found a rule unclear, include it with `violated: true` or `ambiguous: true`. If the tool isn't available, this step is optional telemetry — skip it and move on.

---

## Reference Files

**Structured lookups — query these instead of scanning a whole reference file
when you already know the rule ID, category, or token you need:**
- `data/vois-rules.json` — every numbered `[DS-XXX-NNN]` rule from the 23 files
  below, keyed by `id`, with `category` for filtering. Covers spacing,
  typography, color, components/modals, css-architecture, elevation,
  iconography, layout/responsive, surfaces, tailwind-v4, stylex, accessibility,
  animation, grid and panels, data tables, marketing type and spacing, and
  token layers and names. Query by `id` for a specific rule or by `category` for a whole
  topic — don't read a references/*.md file just to re-derive a rule statement
  that's already indexed here. Rules scoped to one styling engine carry an
  `engines` field (`["tailwind"]` or `["stylex"]`); no field means the rule
  applies under either.
- `data/tokens.json` — the actual token *values* (spacing scale, type scale,
  easing curves, elevation shadow tiers, icon sizes, breakpoints, contrast
  minimums, touch target minimum). Rules are constraints; this file is values
  — they're deliberately separate.

**Full reference files — read these when you need the accompanying code
examples, `tsx`/CSS snippets, and "why" explanation for a topic you're
building fresh, not just the bare rule text:**

| File | Read this when you're working on... | Rule prefix |
|---|---|---|
| `references/figma-variables.md` | Token names and layers (Global, Base, System, Component), where tokens live in CSS, brand slots, shadcn/ui variable mapping | `[DS-TOKEN]` |
| `references/spacing.md` | Any padding, margin, or gap value | `[DS-SPACING]` |
| `references/typography.md` | Headings, body text, type scale, fonts, fluid type that zooms, copy punctuation | `[DS-TYPOGRAPHY]` |
| `references/color.md` | Color tokens, OKLCH, dark mode, light-dark() | `[DS-COLOR]` |
| `references/components.md` | Component variants, cva, modals/dialogs, accordions | `[DS-COMPONENT]` `[DS-MODAL]` |
| `references/shape.md` | Choosing corner shape: shape roles before numbers, base multiples vs size-scaled vs elliptical vs capsule, large visual surfaces, continuous corners | `[DS-SHAPE]` |
| `references/surfaces.md` | Border radius, optical alignment, shadows vs. borders, image outlines, enter/exit choreography, icon transitions | `[DS-SURFACE]` |
| `references/elevation.md` | Shadow/elevation tiers, layers, state changes, dark mode, docked panels, modal scrim, z-index pairing. The element map is `data/elevation-map.json` | `[DS-ELEVATION]` |
| `references/glass.md` | Frosted glass (opt-in): where it goes, the three tiers, the `-webkit-` twin, blur tokens, fallback first, worst-case contrast, Figma setup, edge fade (tapering blur under sticky chrome) | `[DS-GLASS]` |
| `references/iconography.md` | Icon sizing, stroke width | `[DS-ICON]` |
| `references/layout-and-responsive.md` | Viewport height units, zoom and the viewport tag, safe areas, content-visibility, breakpoints, container query setup, hover-only reveals, the keyboard and bottom bars, form, field, dialog widths, auto-growing textareas, long strings | `[DS-LAYOUT]` `[DS-RESPONSIVE]` `[DS-LAYOUT-WIDTH]` `[DS-LAYOUT-FIELD]` |
| `references/grid.md` | Grid classes, margins and gutters, the nav shell and bottom bar, room after a shell change, how many columns a card grid holds, push and overlay side panels, the same on web, Flutter and native | `[DS-GRID]` `[DS-PANEL]` |
| `references/resizable-panels.md` | Split views with a draggable divider: thin line and wide grab area, minimum and maximum sizes and one fill pane, collapse to a rail or to zero, double-click reset and Escape, keyboard and separator ARIA, saving sizes without a jump on reload, no transitions on dragged sizes, narrow windows, right-to-left, a Next.js recipe | `[DS-SPLIT]` |
| `references/data-tables.md` | Table scroll owner, sticky header and first column, scrollbar styling, one-axis wheel lock, responsive table layout, scroll-region accessibility | `[DS-TABLE]` |
| `references/tailwind-v4.md` | Tailwind v3→v4 migration, container queries, arbitrary values | `[DS-TAILWIND]` |
| `references/stylex.md` | Projects using StyleX instead of Tailwind — build setup, `defineVars`/`createTheme`, variant composition | `[DS-STYLEX]` |
| `references/animation.md` | Timing, easing, reduced motion, Motion library usage, motion tokens | `[DS-ANIMATION]` `[DS-MOTION-001]` `[DS-MOTION-002]` `[DS-MOTION-003]` `[DS-MOTION-004]` `[DS-MOTION-005]` `[DS-MOTION-006]` `[DS-MOTION-007]`. For when to morph, see `vois-patterns/references/motion.md`; for morph specs, see `vois-components/references/motion-morphs.md` |
| `references/page-transitions.md` | Page and route changes: only the content area moves, direction from the destination, slow pages fade, unique shared elements, scroll, focus and title after each navigation, a Next.js App Router recipe | `[DS-MOTION-008]` to `[DS-MOTION-012]` |
| `references/dates.md` | Dates and times on screen: month as a word, the year only when it is not this year, ranges, no time on all-day values, today in the user's zone, zones on shared times, storing plain dates and instants, calendar date math, relative time, one format per table column, typed date hints | `[DS-DATE-001]` to `[DS-DATE-013]` |
| `references/accessibility.md` | Touch targets, focus states, contrast, semantic HTML, what the code using a component must supply (tooltip, select, field errors, tabs, table, toast, switch, menu, loading), focus and title after a navigation | `[DS-A11Y]` |
| `references/overlays.md` | Dialog structure, bottom sheets and full-screen forms on phones, dialog accessibility (name, first focus, return focus, Escape, dragging) | `[DS-MODAL-004]` to `[DS-MODAL-007]` `[DS-RESPONSIVE-008]` to `[DS-RESPONSIVE-010]` `[DS-A11Y-019]` to `[DS-A11Y-023]` |
| `references/questionnaire-ui.md` | Respondent-facing questionnaires: required labels, focus per question, reduced motion, sticky bar and keyboard, 56px option rows, poll and quiz results | `[DS-A11Y-024]` to `[DS-A11Y-028]` `[DS-RESPONSIVE-011]` to `[DS-RESPONSIVE-013]` |
| `references/css-architecture.md` | @theme setup, selector specificity, media queries | `[DS-CSS]` |
| `references/marketing-type-and-spacing.md` | Type scale, spacing, and feature-media tokens for marketing surfaces only (display and h2 face, 56ch body, section gap ratios, gaps above 128px, frame radius, device chrome, scroll motion). Ratios are rules, pixel values are starting points | `[DS-MKT]` |
| `references/anti-slop.md` | Generic "AI-looking" layout/styling defaults (centered hero, AI gradient, three-card grids, eyebrow overuse, em dashes) — judgment-only, not indexed in `data/vois-rules.json` by design; read the file | `[DS-SLOP]` |
| `references/hooks.md` | Setting up the automated per-edit checker, managing ignores | `[DS-HOOKS]` |

**Scoped loading:** if you only need one or two rules (e.g. vois-router sent you here for a single component decision), query `data/vois-rules.json` for those rule IDs, or read only the matching reference file plus this SKILL.md if you need the examples too. You don't need the full set for a scoped task.

**Source of truth:** `data/vois-rules.json` is canonical for rule statements, `severity`, `enforcement`, and `verification` (how the rule can be checked: `detector`, `spec`, `rendered` or `judgment`; a `detector` rule also names the check in `scripts/registry.mjs`; a `rendered` rule needs the page open in a browser). `references/*.md` may restate a rule for readability and carries the code examples and rationale JSON doesn't — but if the two ever disagree, the JSON wins. `scripts/check-rule-sync.mjs` (repo root) checks in CI that every `[DS-*]` tag cited in `references/*.md` resolves to a real entry in `vois-rules.json` and vice versa, and `scripts/check-verification.py` checks that every `detector` named in the JSON exists in `scripts/registry.mjs` and every detector in the registry is named by a rule, so the two can't silently drift out of sync.

---

## Pre-Submit Checklist

Run this regardless of which reference files you read — it's the universal gate before calling anything done.

**Words**
- [ ] `righter` opened after the code was written, every string checked, and the fixes made in the code

**Spacing**
- [ ] All spacing values divisible by 4 or 8 `[DS-SPACING-001]`
- [ ] No arbitrary spacing values `[DS-SPACING-003]`
- [ ] Consistent at all tested breakpoints `[DS-SPACING-004]`

**Typography**
- [ ] No more than 3 text styles in any component `[DS-TYPOGRAPHY-001]`
- [ ] Heading levels sequential, none skipped `[DS-TYPOGRAPHY-002]`
- [ ] Numeric data uses monospace with `tabular-nums` `[DS-TYPOGRAPHY-003]`
- [ ] Headings have `text-wrap: balance` `[DS-TYPOGRAPHY-006]`
- [ ] Body copy has `text-wrap: pretty` `[DS-TYPOGRAPHY-007]`
- [ ] Text containers have `max-width: 65ch` `[DS-TYPOGRAPHY-008]`
- [ ] Fluid type has a `rem` term and a maximum at most 2.5 times its minimum; control text is never fluid `[DS-TYPOGRAPHY-015]`
- [ ] Ellipsis is `…` not `...` `[DS-TYPOGRAPHY-009]`
- [ ] Quotes are curly, not straight `[DS-TYPOGRAPHY-010]`

**Color**
- [ ] Every corner uses a shape role chosen for the component, not a one-off radius: controls fixed, tags and chips pill, and only visual surfaces that resize with the layout responsive (structural UI stays fixed) `[DS-SHAPE-001]` `[DS-SHAPE-002]` `[DS-SHAPE-003]` `[DS-SHAPE-005]` `[DS-SHAPE-010]`
- [ ] No hardcoded hex values `[DS-COLOR-001]`
- [ ] Green button only for a payment action, negative button only for deleting `[DS-COLOR-012]`
- [ ] Status uses the `info`/`positive`/`negative`/`notice` role tokens, never a palette class or stock variant `[DS-COLOR-008]`
- [ ] No raw Tailwind palette classes where tokens exist `[DS-COLOR-002]`
- [ ] Both light and dark mode verified manually `[DS-COLOR-007]`
- [ ] Color is not the only signal for error/success/warning `[DS-COLOR-003]`
- [ ] A gradient between saturated or brand colors writes its interpolation space, preferably `in oklch` `[DS-COLOR-010]`
- [ ] Decorative icons have `aria-hidden="true"` `[DS-COLOR-005]`

**Components**
- [ ] Checked component manifest before building anything new `[DS-COMPONENT-001]`
- [ ] Built on existing components: used, wrapped or extended, not copied `[DS-COMPONENT-008]`
- [ ] No color, corner radius or shadow changed on a component where it is used: a variant that exists, or a new one proposed `[DS-COMPONENT-009]`
- [ ] A checkbox inside a table, menu, filter, list row or card is the compact 18px one `[DS-COMPONENT-010]`
- [ ] Variants used semantically, not just defaulted `[DS-COMPONENT-006]`
- [ ] cva used for variant logic `[DS-COMPONENT-002]`
- [ ] Modals use `inert` on background content `[DS-MODAL-001]`
- [ ] Modals have `overscroll-behavior: contain` `[DS-MODAL-002]`
- [ ] `scrollbar-gutter: stable` on `html` `[DS-MODAL-003]`

**Surfaces**
- [ ] Nested rounded elements use concentric radius (`outer = inner + padding`) `[DS-SURFACE-001]`
- [ ] Icons/buttons optically aligned, not just geometrically centered `[DS-SURFACE-003]`
- [ ] Shadows used instead of borders for depth (not for dividers) `[DS-SURFACE-007]`
- [ ] No decorative border around a section or page container `[DS-SURFACE-015]`
- [ ] Image outlines are pure black/white at 0.1 opacity, never tinted `[DS-SURFACE-010]`
- [ ] Enter animations split into chunks and staggered, not one big container `[DS-SURFACE-011]`
- [ ] Exit animations are subtler/shorter than enters `[DS-SURFACE-013]`
- [ ] Icon state transitions use scale 0.25→1, opacity, blur — not visibility toggling `[DS-SURFACE-014]`

**Animation**
- [ ] UI animations under 300ms (large elements under 500ms) `[DS-ANIMATION-001]` `[DS-ANIMATION-002]`
- [ ] Timing and easing from motion tokens, no literal durations or curves `[DS-MOTION-001]`
- [ ] A morph runs inside one duration token: old out and new in overlap, never in sequence `[DS-MOTION-003]`
- [ ] A multi-step tray is one container that stays mounted between steps `[DS-MOTION-004]`
- [ ] Content left behind by a travelling element blurs at most the `[DS-SURFACE-014]` value, and the traveller is never blurred `[DS-MOTION-005]`
- [ ] Springs use `motionSpring` with `bounce: 0`, and a retargeted transition continues from its current velocity `[DS-MOTION-006]`
- [ ] Delight never gates the task, loops pause under reduced motion, one-off effects play once `[DS-MOTION-007]`
- [ ] No keyboard-triggered animations, except the error shake `[DS-ANIMATION-003]`
- [ ] Error shake only after a rejected submit, first invalid field only, message stays until fixed `[DS-ANIMATION-010]`
- [ ] `transform-origin` set to trigger point, not center `[DS-ANIMATION-006]`
- [ ] No animations from `scale(0)` `[DS-ANIMATION-005]`
- [ ] `prefers-reduced-motion` handled: nothing moves, and what would have moved crossfades over `--motion-duration-fast` instead of cutting `[DS-ANIMATION-004]`
- [ ] No `transition: all` `[DS-TAILWIND-005]`
- [ ] Hover effects guarded on touch devices `[DS-ANIMATION-007]`
- [ ] `will-change` only set when stutter is actually observed, only on transform/opacity/filter `[DS-ANIMATION-009]`
- [ ] A page transition moves only the content area; header, nav, sidebar and tab bar stay still `[DS-MOTION-008]`
- [ ] Page direction comes from the destination, the page slides by `--motion-distance-short` and fades, never scales or blurs, and crossfades under reduced motion `[DS-MOTION-009]`
- [ ] A page that is not ready within about 100ms fades to its loading state instead of sliding `[DS-MOTION-010]`
- [ ] Every view transition name is unique; one shared element travels (two for a pair), at most three named elements change per navigation `[DS-MOTION-011]`
- [ ] After every navigation: scroll reset or restored, focus on the new heading, title updated `[DS-MOTION-012]` `[DS-A11Y-038]`

**Glass (only when asked for)**
- [ ] Glass only on chrome and floating layers, at most 3 per viewport `[DS-GLASS-001]`; one of the three tiers `[DS-GLASS-002]`
- [ ] `-webkit-backdrop-filter` next to every `backdrop-filter` `[DS-GLASS-003]`; blur from `--glass-blur-*` `[DS-GLASS-004]`; blur never animated `[DS-GLASS-005]`; no glass inside glass `[DS-GLASS-006]`
- [ ] Opaque fallback first, opaque again under reduced transparency `[DS-GLASS-007]`; text checked over the worst patch behind it `[DS-GLASS-008]`
- [ ] A fading blur is one element with the blur and the mask together, only under sticky chrome, one glass surface, gradient fallback `[DS-GLASS-011]` to `[DS-GLASS-015]`

**Accessibility**
- [ ] All interactive elements have `:focus-visible` styles `[DS-A11Y-002]`
- [ ] No `outline: none` without a replacement `[DS-A11Y-003]`
- [ ] Interactive elements have a hit area of at least `var(--hit-area-min)` (`var(--hit-area-coarse)` on a coarse pointer). The token never sets the visible size `[DS-A11Y-001]`
- [ ] Icon buttons are `icon-sm` 28, `icon` 36 or `icon-lg` 48 and step up one size on a coarse pointer `[DS-ICON-003]`; neighbors' targets never overlap `[DS-ICON-004]`; each has an `aria-label` that names the action `[DS-ICON-005]`; size follows the place (app bar, table row, close, field, chat) `[DS-ICON-006]`; Ghost, Soft or Outlined use their own Action Icon color families (not Secondary tokens), one style per row; Glass only over media; spaced groups preserve targets `[DS-ICON-007]`
- [ ] Contrast passes WCAG AA `[DS-A11Y-004]`
- [ ] No `div` or `span` as interactive elements without ARIA `[DS-A11Y-005]`
- [ ] All images have `alt` `[DS-A11Y-010]`
- [ ] `<fieldset>` and `<legend>` used for radio/checkbox groups `[DS-A11Y-016]`
- [ ] `<br>` not used for spacing `[DS-A11Y-012]`
- [ ] `<ul>`/`<ol>` used for lists, not stacked divs `[DS-A11Y-011]`
- [ ] `loading="lazy"` on below-the-fold images `[DS-A11Y-013]`
- [ ] After a client-side navigation, focus moves to the new page's heading and the title names the new page `[DS-A11Y-038]`
- [ ] Each component's name, label, description or live region is supplied by the caller: tooltip, select, field error, tabs, table, toast, switch, menu, loading `[DS-A11Y-029]` to `[DS-A11Y-037]`

**Layout**
- [ ] Buttons, chips and badges hug; fields fill a capped container; icons and avatars stay fixed; forms, dialogs and reading columns flex up to a maximum `[DS-LAYOUT-SIZE-001]` `[DS-LAYOUT-SIZE-002]` `[DS-LAYOUT-SIZE-003]` `[DS-LAYOUT-SIZE-004]`
- [ ] Form, field, and dialog widths use width tokens `[DS-LAYOUT-WIDTH-001]` `[DS-LAYOUT-WIDTH-002]` `[DS-LAYOUT-WIDTH-003]` `[DS-LAYOUT-WIDTH-004]`
- [ ] Auto-growing textareas use `field-sizing: content` with an explicit `inline-size`, `lh` min and max, and an `@supports` fallback `[DS-LAYOUT-FIELD-001]` `[DS-LAYOUT-FIELD-002]` `[DS-LAYOUT-FIELD-003]` `[DS-LAYOUT-FIELD-004]`
- [ ] Using `svh`/`lvh`/`dvh` not `vh` for viewport-height layouts; an app shell with a bottom bar uses `dvh` `[DS-LAYOUT-001]`
- [ ] The viewport tag never blocks zoom; safe-area padding comes with `viewport-fit=cover` `[DS-RESPONSIVE-014]` `[DS-RESPONSIVE-015]`
- [ ] Nothing is hidden until hover except behind `(hover: hover) and (pointer: fine)`, and every hover reveal also shows on focus `[DS-RESPONSIVE-016]`
- [ ] Container queries style the container's children, in `em`; no container collapses to zero; `container-type: size` only with a set height `[DS-RESPONSIVE-003]` `[DS-RESPONSIVE-017]` `[DS-CSS-007]`
- [ ] Every bar pinned to the bottom stays above the on-screen keyboard; the bottom nav bar hides while typing `[DS-RESPONSIVE-018]`
- [ ] The bottom bar has at most five labelled destinations, padded by the bottom safe area; more go in a drawer `[DS-GRID-011]`
- [ ] Nav widths and breakpoints leave the region at least `--breakpoint-sm` plus `--grid-margin-min` at each shell change `[DS-GRID-012]`
- [ ] Long pages use `content-visibility: auto` on off-screen sections `[DS-LAYOUT-002]`
- [ ] Tested at the start of each grid class: narrow, sm, md, lg `[DS-RESPONSIVE-002]`
- [ ] Grid class comes from the region width. Margins and gutters are `--grid-*` tokens. Card grids use the column formula, not fixed counts `[DS-GRID-001]` `[DS-GRID-004]` `[DS-GRID-007]`
- [ ] Side panels push or overlay by the width rules, and are full screen below `--breakpoint-md`. Panel widths are tokens `[DS-PANEL-002]` `[DS-PANEL-003]` `[DS-PANEL-006]` `[DS-PANEL-008]`
- [ ] A resizable divider is a 1px line with a wider grab area; every pane has a minimum, every pane but the fill pane a maximum `[DS-SPLIT-001]` `[DS-SPLIT-002]`
- [ ] A collapsed pane does not rewrap its content, a pane collapsed to zero is inert, and focus moves to the divider when a focused pane collapses `[DS-SPLIT-003]` `[DS-SPLIT-005]`
- [ ] Each divider has a name and the keyboard can move it; double-click resets and Escape cancels a drag `[DS-SPLIT-004]` `[DS-SPLIT-005]`
- [ ] Pane sizes are saved per layout and restored before the first paint; no CSS transition on a dragged size `[DS-SPLIT-006]` `[DS-SPLIT-007]`
- [ ] Below `--breakpoint-md` a split is one pane, and right-to-left moves the divider the way it looks `[DS-SPLIT-008]` `[DS-SPLIT-009]`
- [ ] At the tightest breakpoint, primary content stayed full-size and secondary content reflowed/collapsed/hid first — text wasn't shrunk to fit before those were tried `[DS-RESPONSIVE-006]` `[DS-RESPONSIVE-007]`
- [ ] No `padding-bottom`/`margin-top` used to space siblings — use `gap` on parent `[DS-LAYOUT-COMP-001]`
- [ ] No wrapper divs that serve no layout purpose `[DS-LAYOUT-COMP-002]`
- [ ] `min-width: 0` on flex children containing text or overflow-prone content `[DS-LAYOUT-COMP-003]`
- [ ] URLs, emails, ids and other supplied strings wrap with `overflow-wrap: anywhere`; text tracks are `minmax(0, 1fr)` `[DS-LAYOUT-COMP-007]`
- [ ] Images with set dimensions have `object-fit` `[DS-LAYOUT-COMP-006]`
- [ ] `aspect-ratio` used instead of padding-top percentage hack `[DS-LAYOUT-COMP-005]`
- [ ] No input runs past its container at 320 wide, date and time inputs included `[DS-LAYOUT-FIELD-005]`

**Data tables** (details in `references/data-tables.md`)
- [ ] One scroll owner per table: the page for a simple table, the wrapper for a complex one `[DS-TABLE-001]` `[DS-TABLE-002]` `[DS-TABLE-003]`
- [ ] No `overflow: auto clip` or `overflow-y: clip` workaround. `clip` computes to `hidden` `[DS-TABLE-004]`
- [ ] A complex table's wrapper has a bounded block size, and its flex or grid parents have `min-block-size: 0` `[DS-TABLE-002]` `[DS-TABLE-005]`
- [ ] Sticky cells use `border-collapse: separate`, opaque backgrounds, and local z layers inside `isolation: isolate` `[DS-TABLE-006]` `[DS-TABLE-007]`
- [ ] Scrollbars styled with `scrollbar-width: thin` and `scrollbar-color`, no `::-webkit-scrollbar` `[DS-TABLE-010]` `[DS-TABLE-011]`
- [ ] A complex table that scrolls both ways uses the one-axis wheel lock `[DS-TABLE-014]`
- [ ] The scroll region is focusable, labeled, and the table keeps real table elements `[DS-TABLE-015]`
- [ ] Header and row heights come from the `table_sizes` tokens, and the page sets the table offset `[DS-TABLE-019]`

**Dates and times** (details in `references/dates.md`; typed input and pickers in `vois-fields`)
- [ ] Month written as a word, the year only when it is not this year, ranges via `formatRange`, no time on an all-day value `[DS-DATE-001]` to `[DS-DATE-004]`
- [ ] Today counted in the user's zone, never cut from `toISOString()` `[DS-DATE-005]`; times others read show their zone `[DS-DATE-006]`
- [ ] Plain dates kept as `YYYY-MM-DD` text and never passed to `new Date()`; instants stored in UTC `[DS-DATE-007]` `[DS-DATE-008]`
- [ ] Days added on the calendar, not in milliseconds; months clamped to the month's end `[DS-DATE-009]`
- [ ] Relative labels switch to the date after a week, update from one shared clock, and never animate `[DS-DATE-010]` `[DS-DATE-011]`
- [ ] One date format per table column `[DS-DATE-012]`; a typed date field shows its format in hint text, not only the placeholder `[DS-DATE-013]`

**CSS**
- [ ] No `#id` selectors used for styling `[DS-CSS-002]`
- [ ] Selectors no deeper than 2 levels without a class `[DS-CSS-003]`
- [ ] Hand-authored `@media` queries use `em` not `px` `[DS-CSS-007]`
- [ ] StyleX projects only: build plugin confirmed wired up `[DS-STYLEX-001]`, tokens sourced from `defineVars()` not literals `[DS-STYLEX-002]`

**Marketing surfaces** (only; see `references/marketing-type-and-spacing.md`)
- [ ] Display face only for display and h2, never below 28px `[DS-MKT-002]`
- [ ] One display headline per page, one h2 per section `[DS-MKT-003]`
- [ ] Body text capped at `56ch` `[DS-MKT-005]`
- [ ] Section gap at least 4x the heading-to-content gap `[DS-MKT-006]`
- [ ] Gaps inside a block smaller than gaps between blocks `[DS-MKT-007]`
- [ ] Feature media width follows the page shell; copy beside media stays at `56ch` `[DS-MKT-009]`
- [ ] Feature frames use 12px mobile / 16px desktop radius unless a frame token overrides `[DS-MKT-010]`
- [ ] Feature frames use at most one shadow step `[DS-MKT-011]`

**Anti-slop** (see `references/anti-slop.md` — read it before flagging; several are dial-gated)
- [ ] No centered-everything default above `VARIANCE 4` `[DS-SLOP-001]`
- [ ] No purple/indigo→blue "AI gradient" as a default `[DS-SLOP-002]`
- [ ] Feature groups aren't three identical cards in a row `[DS-SLOP-003]`
- [ ] Eyebrows capped at ~1 per 3 sections `[DS-SLOP-004]`
- [ ] No emoji standing in for real icons `[DS-SLOP-005]`
- [ ] No more than 2 consecutive zigzag sections `[DS-SLOP-006]`
- [ ] No spec-sheet table on a marketing surface `[DS-SLOP-007]`
- [ ] Page has some change in pace, not uniform top to bottom `[DS-SLOP-008]`
- [ ] No em dashes in shipped copy `[DS-SLOP-009]`
- [ ] No default card-ifying of static sections; drop shadow reserved for interactive elements `[DS-SLOP-010]`
- [ ] No left-border + corner-radius combo (especially with a shadow) on active nav/sidebar items; use a subtle color shift instead `[DS-SLOP-011]`

---

## Quick Reference

| Situation | What to do | Full detail |
|-----------|------------|---|
| Need a component | Check manifest first | `references/components.md` |
| Nesting rounded elements | `outerRadius = innerRadius + padding` | `references/surfaces.md` |
| Icon or button looks off-center | Align optically, not geometrically | `references/surfaces.md` |
| Card/container needs depth | Layered `box-shadow`, not a border | `references/surfaces.md` |
| Image needs a subtle edge | 1px outline, pure black/white at 0.1 opacity | `references/surfaces.md` |
| Page or section entering | Split into chunks, stagger ~100ms | `references/surfaces.md` |
| Icon swapping state (play/pause, like) | scale 0.25→1 + opacity + blur, exact values | `references/surfaces.md` |
| Asked for frosted glass | One of three tiers, opaque fallback first, `-webkit-` twin, chrome only | `references/glass.md` |
| Icon-only button | `icon-sm` / `icon` / `icon-lg`, one step up on touch, gap so targets never overlap, `aria-label` names the action; `ghost` or `soft` | `references/iconography.md` |
| Need a color value | Check `data/tokens.json` (`color`) first | `references/color.md` |
| Need a spacing value | Round to nearest 4 or 8 — see `data/tokens.json` (`spacing_scale`) | `references/spacing.md` |
| Need a font size | Use the type scale in `data/tokens.json` (`type_scale`) | `references/typography.md` |
| Need full-screen height | `svh` not `vh` | `references/layout-and-responsive.md` |
| Layout doesn't fit at a breakpoint | Reflow, then collapse, then hide — shrinking type is the last resort | `references/layout-and-responsive.md` |
| Text container width | `max-width: 65ch` (`DS-TYPOGRAPHY-008`) | `references/typography.md` |
| Two colors switching with theme | `light-dark()` | `references/color.md` |
| Animating accordion height | `interpolate-size: allow-keywords` | `references/components.md` |
| Building a modal | `inert` + `overscroll-behavior` + `scrollbar-gutter` | `references/components.md` |
| Value doesn't exist in tokens | Flag it, don't invent it | — |
| Animation feels off | Check `transform-origin` and slow it down | `references/animation.md` |
| Hover on mobile | Guard with `@media (hover: hover) and (pointer: fine)` | `references/animation.md` |
| Unsure about contrast | Measure it. 4.5:1 minimum for normal text — see `data/tokens.json` (`contrast_minimums`) | `references/accessibility.md` |
| Space between two adjacent elements | `gap` on the parent, not `padding-bottom` on the first child | `references/layout-and-responsive.md` |
| Flex child text overflowing or not truncating | Add `min-width: 0` to the flex child | `references/layout-and-responsive.md` |
| Fixed-size image looks stretched | Add `object-fit: cover` or `object-fit: contain` | `references/layout-and-responsive.md` |
| 16:9 or other ratio container | `aspect-ratio: 16 / 9`, not padding-top hack | `references/layout-and-responsive.md` |
| Textarea that grows with content | `field-sizing: content`, explicit width, `lh` min and max | `references/layout-and-responsive.md` |
| Control smaller than its click area | Extend the hit area to `var(--hit-area-min)` | `references/accessibility.md` |
| Form, field, or dialog width | Use the `widths` tokens in `data/tokens.json` | `references/layout-and-responsive.md` |
| Sticky table header does not stick | A table has one scroll owner. `overflow-x: auto` on the wrapper makes it the owner. Bound its height or remove the overflow | `references/data-tables.md` |
| Table scrolls diagonally | Wheel lock on complex tables: scroll only the dominant axis | `references/data-tables.md` |
| Group of radio or checkbox inputs | Wrap in `<fieldset>` with `<legend>` | `references/accessibility.md` |
| Date or time in content | `<time datetime="...">` | `references/accessibility.md` |
| Hand-authoring a media query | Use `em` not `px` for the breakpoint value | `references/css-architecture.md` |
| Project uses StyleX instead of Tailwind | Confirm the build plugin is wired up first, then use `defineVars`/`createTheme`/`stylex.create` | `references/stylex.md` |
| Selector getting hard to override | You've gone too deep — add a class instead | `references/css-architecture.md` |
| Layout keeps landing on a centered hero | Above `VARIANCE 4`, break it — split/asymmetric/offset | `references/anti-slop.md` |
| Reaching for a purple→blue gradient | Stop — that's the AI-slop signature; use accent tokens | `references/anti-slop.md` |
| Three identical feature cards in a row | Vary sizes or use a bento/asymmetric grid | `references/anti-slop.md` |
| Every section has an uppercase eyebrow | Cap at ~1 per 3 sections | `references/anti-slop.md` |
| Done with UI work | Call `vois_record_rule_usage` with rule IDs applied, if that tool is available | — |

---

## Reviewing Existing UI

This section applies only when the task is **reviewing, auditing, or polishing existing code** against this design system — not when building something new from scratch. If you're asked to "review this component," "make this feel better," or "audit this screen for design system alignment," follow this output format.

### No-silent-changes contract

When you're editing existing UI (a redesign, refactor, or polish pass — not a
greenfield build), some things are **load-bearing outside the visual layer** and
must never be changed silently as a side effect of restyling:

- URL / route paths
- Form field `name` and `id` attributes, and API request/response field names
- Analytics event names, `data-*` tracking hooks, and test selectors (`data-testid`)
- Primary navigation labels and their destinations

These carry meaning that other systems (bookmarks, backends, dashboards, tests,
muscle memory) depend on. If a redesign *needs* to change one, surface it as an
explicit proposed change with the reason — don't fold it into a styling diff.
Restyle freely; rewrite these only on purpose and out loud.

Before editing, classify the scope of change you're making:
- **Greenfield** — no existing UI to preserve; the contract above doesn't apply yet, but starts applying to whatever you ship.
- **Preserve** — restyle/refactor only; every load-bearing identifier above must stay identical.
- **Overhaul** — structural change is in scope; load-bearing identifiers may change, but only as an explicit, called-out decision — never a silent side effect of a styling pass.

### Output Format

Present every change as a markdown table with **Before** and **After** columns, grouped under a heading per rule or category. Don't list findings as loose "Before:" / "After:" prose lines outside a table — they're harder to scan and easy to skim past.

- Include every change made, not a representative subset.
- One diff per row. Don't bundle two unrelated changes into a single row.
- Cite the specific file and property when it isn't obvious from the snippet.
- If a category was checked but nothing needed to change, omit that table entirely. Empty tables are noise, not reassurance.

### Example

```markdown
#### Concentric border radius `[DS-SURFACE-001]`
| Before | After |
| --- | --- |
| `rounded-xl` on card + `rounded-xl` on inner button (`p-2`) | `rounded-2xl` on card (`12 + 8`), `rounded-lg` on inner button |

#### Tabular numbers `[DS-TYPOGRAPHY-003]`
| Before | After |
| --- | --- |
| `<span>{count}</span>` on animated counter | `<span className="tabular-nums">{count}</span>` |

#### Scale on press `[DS-ANIMATION-008]`
| Before | After |
| --- | --- |
| `scale(0.9)` on button press | Raised to `scale(0.96)` — below `0.95` reads as exaggerated |
```

### Review Checklist

Run this for any review/audit task, regardless of which reference files the underlying build touched:

- [ ] Spacing divisible by 4 or 8, no arbitrary values
- [ ] Color uses tokens, not hardcoded hex or raw Tailwind palette
- [ ] Nested rounded elements use concentric radius
- [ ] Icons/buttons optically aligned, not just geometrically centered
- [ ] Shadows used instead of borders for depth (not dividers)
- [ ] Component manifest checked before any custom-built equivalent
- [ ] Modals have `inert`, `overscroll-behavior: contain`, `scrollbar-gutter: stable`
- [ ] Enter animations split/staggered; exits are subtler and shorter
- [ ] No `transition: all`; `will-change` only where stutter was actually observed
- [ ] Hit areas at least `var(--hit-area-min)`; focus-visible styles present
- [ ] Headings use `text-wrap: balance`; body copy uses `text-wrap: pretty`
- [ ] Dynamic numbers use `tabular-nums`
- [ ] No AI-slop defaults — centered-everything hero, purple→blue gradient, three identical cards, eyebrow on every section (`references/anti-slop.md`)
- [ ] No load-bearing identifiers (URLs, field names, event names, nav labels) changed silently by the restyle

This checklist is deliberately a cross-section of the full pre-submit checklist above — it's what's most likely to be wrong in code that predates this design system, not an exhaustive re-walk of every rule. For a from-scratch build, use the full pre-submit checklist instead.
