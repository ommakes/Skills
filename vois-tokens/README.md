# Vois Tokens Skill

**Version 1.78.0** · For use with Claude Code, Claude.ai, and any Claude-powered agentic coding tool. Works standalone — no MCP server or orchestrator required.

Where it fits: this skill covers the Identity layer in the [Composition Blueprint](https://osuthar.com/work/vois/blueprint), which breaks a web page into five layers.

A Claude skill that enforces consistent, production-quality UI output when building with **shadcn/ui**, **Tailwind v4**, and **Motion**. Drop it into your Claude skill directory and every code generation session follows the same spacing scale, token system, component patterns, accessibility requirements, and layout rules — without having to re-explain them each time.

A deterministic detector (`scripts/detect.mjs`) mechanically checks the subset of the Pre-Submit Checklist that doesn't require visual judgment, and can run as a per-edit hook in Claude Code, Cursor, or Codex. `scripts/check.mjs` runs the same checks as a CI gate, with a baseline so existing code does not fail, and `eslint-plugin/index.mjs` runs them as ESLint rules in the editor. See [`references/hooks.md`](./references/hooks.md) for setup.

---

## What it covers

| Section | What it enforces |
|---------|-----------------|
| **Spacing** | 4/8 grid, `gap`-first layout, no sibling padding hacks, `min-width: 0` on flex children |
| **Typography** | Type scale, fluid type with `clamp()`, `text-wrap`, readable line length, punctuation rules |
| **Color** | OKLCH tokens, dark mode with `light-dark()`, 60/30/10 distribution, no hardcoded hex |
| **Components** | shadcn/ui New-York style, CVA for variants, `data-slot` for internals, modal patterns |
| **Layout** | `svh`/`lvh`/`dvh` viewport units, `content-visibility`, `aspect-ratio`, `object-fit` |
| **Tailwind v4** | `@theme` over `@layer base`, `@import`, container queries, no `transition: all` |
| **Animation** | Timing, easing curves, `prefers-reduced-motion`, `transform-origin`, no `scale(0)` |
| **Accessibility** | WCAG AA contrast, focus states, touch targets, semantic HTML, ARIA, `<fieldset>`, `<time>` |
| **Responsive** | Mobile-first, container queries vs. breakpoints, `em`-based media queries |
| **CSS Architecture** | `@layer` structure, no ID selectors, `:is()`/`:where()`, specificity hygiene |

---

## Installation

Copy `SKILL.md` into your Claude skill directory. The exact path depends on your setup:

- **Claude Code:** `~/.claude/skills/vois-tokens/SKILL.md`
- **Custom path:** wherever your `CLAUDE.md` or system prompt references skills from

The skill fires automatically based on its description when you're building UI components, pages, or anything that should conform to this design system.

---

## How it works

Every rule has a unique ID like `[DS-SPACING-001]` or `[DS-A11Y-005]`. If a `vois_record_rule_usage` tool is available in your environment, Claude calls it after completing any UI task with the IDs of the rules it applied — this creates a feedback loop for tracking which rules fire frequently, which get violated, and which need clarification. If the tool isn't available, this step is optional and the skill's rules still apply in full.

---

## Rule ID reference

| Prefix | Section |
|--------|---------|
| `DS-SPACING` | Spacing scale and layout composition |
| `DS-LAYOUT-COMP` | Flex/grid structure, sibling spacing, `aspect-ratio`, `object-fit` |
| `DS-TYPOGRAPHY` | Type scale, fonts, text wrapping, copy rules |
| `DS-COLOR` | Tokens, OKLCH, dark mode, contrast |
| `DS-COMPONENT` | shadcn/ui components, CVA, variants |
| `DS-MODAL` | Modal focus trapping, scroll bleed, layout shift |
| `DS-LAYOUT` | Viewport units, `content-visibility` |
| `DS-GRID` | Grid classes, margins and gutters, card grid column counts, content max |
| `DS-PANEL` | Push and overlay side panels, panel widths, two-pane lists |
| `DS-SPLIT` | Resizable split views: divider and grab area, pane limits, collapse, keyboard and ARIA, saved sizes, no transitions on dragged sizes |
| `DS-TABLE` | Table scroll owner, sticky header and column, scrollbar styling, one-axis wheel lock |
| `DS-TAILWIND` | Tailwind v4 migration patterns, utility rules |
| `DS-ANIMATION` | Timing, easing, reduced motion, scale/origin |
| `DS-A11Y` | Accessibility — touch targets, focus, contrast, semantic HTML |
| `DS-RESPONSIVE` | Mobile-first, breakpoints, container queries |
| `DS-CSS` | Architecture, specificity, selectors, media queries |

---

## Files

```
vois-tokens/
├── SKILL.md         ← the skill entry point
├── README.md        ← this file
├── CHANGELOG.md     ← version history
├── references/      ← per-topic rule files (spacing, color, components, hooks, etc.)
├── eslint-plugin/   ← the same detectors as ESLint rules, for the editor
└── scripts/         ← detect.mjs detector + check.mjs CI gate + hook.mjs/hook-before-edit.mjs/hook-admin.mjs
```

---

## Version history

See [CHANGELOG.md](./CHANGELOG.md) for full details.

- **1.69.0**: `DS-COMPONENT-009`: a component's color, corner radius and shadow are not changed where it is used. A detector warns in the hook, the CI gate and the ESLint plugin.
- **1.48.10**: the hooks no longer crash on a malformed `.vois/hook-cache.json` or `config.json`, and waive exactly what the CI gate waives. `DS-ANIMATION-005` no longer blocks `xscale: 0` or `rescale(0)`, and a quote inside a regex literal no longer hides a comment from the comment blanker. `detect.mjs` and `check.mjs` run through a symlinked install.
- **1.48.9**: `DS-A11Y-020` (first focus in a dialog) now starts on the close button when a destructive dialog has one, otherwise on Cancel. It never starts on the destructive button.
- **1.48.8**: Two reference notes now match the detector. `references/hooks.md` says `DS-MOTION-001` also exempts `_motion-tokens.scss`, and `references/anti-slop.md` has the "Known detector gap" note (the arbitrary-hex gradient still gets past `DS-SLOP-002`). No rule or detector change.
- **1.48.7**: `DS-GLASS-005` reads `@keyframes` blocks in linear time (nested blocks cost a scan of their body at every level before), and `DS-GLASS-004` and `-005` no longer look to the end of the file for the `]` of an unclosed `backdrop-blur-[` or `transition-[`. The findings are the same.
- **1.48.6**: `DS-SURFACE-004` now says the label inset is 4px at the small Button and 8px at default and large, with 8px container padding at every size, so text-only buttons keep their width and the icon-to-text gap is the inset. Matches registry 0.22.3.
- **1.48.5**: `DS-SURFACE-004` now says `icon-side padding = text-side padding - 4px`, the label inset the Vois Button and the Figma Primary Button already use. It said 2px, which no Vois button had. The gap between icon and text is the same 4px.
- **1.48.4**: `DS-GLASS-003` and `-005` and `DS-ELEVATION-007` no longer take quadratic time (many `backdrop-filter` declarations in one rule; a long run of `a:a:a:`). Finding a line no longer costs a pass over the file per finding. The findings are the same.
- **1.48.3**: a team value that is out of range, the wrong type or looser than the base now stops the gate and the ESLint plugin (the hook still ignores it and applies the team's other limits), and the glass checks no longer take quadratic time on a file with a long run of whitespace.
- **1.48.2**: a broken team setup now stops the gate and the ESLint plugin with its real reason (a team file with the wrong schema was reported as invalid JSON, an unreadable `.vois/teams` folder and a mistyped override `op`, rule or limit were skipped without a word), and no detector reads a comment any more (a comment that explains why `!important` was removed was a `DS-TAILWIND-004` finding). The hook still never blocks.
- **1.48.1**: four false positives found by running the gate on a real site. `DS-A11Y-010` reads the whole `<img>` tag, so an `alt` on another line counts (and a prop spread `{...props}` is not read). `DS-ANIMATION-004` accepts a `useReducedMotion()` call and `<MotionConfig reducedMotion="user">`. `DS-SPACING-001` no longer reads a StyleX number under 1 as a length (React Flow `fitViewOptions: { padding: 0.2 }`). `DS-A11Y-003` accepts a `:focus-visible` rule for the same selector anywhere in a stylesheet, not only within three lines.
- **1.48.0**: `eslint-plugin/index.mjs`, an ESLint plugin (flat config, ESLint 9) with one rule per detector id, so editors show findings as you type and a line can be silenced with `eslint-disable-next-line`. `recommended` uses the gate's severities. It covers `.js`, `.jsx`, `.ts` and `.tsx`; CSS stays with the hook and the gate.
- **1.47.0**: `scripts/check.mjs`, a CI gate: the same detectors over a project, failing on new findings from required rules (or the level in `--fail-on`), with a baseline for existing code and GitHub annotations. A reusable workflow wraps it. New detector for `DS-TOKEN-001`: a Global palette step used directly instead of the token that aliases it.
- **1.46.3**: the hook's `ignoredFiles` globs match the path relative to the project root, so `hook-admin.mjs ignore-file "src/legacy/**"` now works when the harness sends an absolute path (Claude Code, Cursor and Codex all do). Windows `\` paths work too.
- **1.46.2**: `references/grid.md` points to the registry item `vois-panel-layout` (`PanelLayout`, `usePanelLayout`), the docked Panel overlay is listed at Large in `references/elevation.md`, and `data/elevation-map.json` has two built rows for it. Docs and data only.
- **1.46.1**: `references/grid.md` points to the registry item `vois-page-grid` (`PageFrame` and `CollectionGrid`), the first built component that reads the grid tokens. Docs only.
- **1.46.0**: new "Edge fade" section in `references/glass.md` and `DS-GLASS-011` to `DS-GLASS-015`: a blur that tapers off under sticky chrome (one element with blur and eased mask, an optional 4-layer progressive stack whose radii add in quadrature, gradient fallback). Judgment only.
- **1.45.0**: nine new accessibility rules, `DS-A11Y-029` to `DS-A11Y-037`, for what the code using a component must supply: tooltip, select and combobox names, field error links, tab names, table names and headers, toasts, switch labels, menus and popovers, loading states. All required, judgment only.
- **1.44.1**: `references/grid.md` gains the CSS for a size container region and a capped, auto-fill collection (`DS-GRID-006`, `DS-GRID-007`). No rule text changes.
- **1.44.0**: Gradients: `DS-COLOR-010` (write the interpolation space, prefer OKLCH, check hue path, gamut and contrast) and `DS-COLOR-011` (take stop placement from an easing curve). Both advisory, judgment only.
- **1.43.1**: `DS-SHAPE-007` now covers `superellipse(n)`: `squircle` is `superellipse(2)`, and a surface may tune `n` from 1 to 4.
- **1.43.0**: Detectors for `DS-MODAL-005` (more than two buttons in a dialog footer) and `DS-MODAL-006` (a dialog, sheet or drawer opened inside another). Both warn, neither blocks. `DS-ELEVATION-010` stays a judgment rule: `DS-ELEVATION-007` already flags every blurred inset shadow, and no pattern can tell a recessed element from a pressed one.
- **1.42.0**: Frosted glass, opt-in: `references/glass.md` with `DS-GLASS-001` to `010`, the `--glass-*` tokens from Figma, and detectors for a missing `-webkit-` twin, a literal blur and an animated blur.
- **1.41.0**: Icon-button sizes, spacing, naming and placement (`DS-ICON-003` to `006`), a touch step-up on a coarse pointer, `--hit-area-coarse` (48), a detector for an icon-only Button with no accessible name (`DS-ICON-005`), and the Soft (light gray) icon-button style (`DS-ICON-007`).
- **1.40.0**: `DS-TOKEN-005` maps shadcn `popover` to `--elevation-surface-popup`, so a stock popover, menu or select list matches the Vois menus in dark.
- **1.39.0**: A fourth dark fill step for popups, `--elevation-surface-popup`, one step above a Dialog. `DS-ELEVATION-005` names it.
- **1.38.0**: Detectors for `DS-ELEVATION-007` (a raw shadow with blur) and `DS-ELEVATION-006` (a docked panel without the directional shadow). Both warn, neither blocks.
- **1.37.0**: Docked-panel shadow tokens (`--shadow-large-right`, `-left`, `-bottom`, `-top`, light and dark) and the Choice Card hover and press deltas. `DS-ELEVATION-006` names the tokens.
- **1.36.0**: New `references/questionnaire-ui.md` with `DS-A11Y-024` to `-028` and `DS-RESPONSIVE-011` to `-013` (required labels, focus per question, reduced motion, sticky bar and keyboard, 56px option rows, poll and quiz results) and `data/tokens.questionnaire.json`.
- **1.35.0**: Dark elevation tokens (fills, hairline, blacker Medium to XLarge shadows, Base and Small draw nothing in dark). `DS-ELEVATION-005` names them.
- **1.34.0**: `DS-ELEVATION-003` to `-012` (state changes, resting cards, dark mode, docked panels, raw shadows, tier limits, contrast), all advisory with no detector yet. New `data/elevation-map.json` and a checker. `references/elevation.md` now matches the built components (Card at Base, Dialog at Large). No component changed.
- **1.33.1**: `--width-dialog-sm` (344) and `--width-dialog-lg` (560, proposed) now have values: Figma variables in the Size collection, in the default tokens. `DS-LAYOUT-WIDTH-004` and `PATH-D-SIZE` named them before they existed. Docs only.
- **1.33.0**: New `references/overlays.md` with twelve rules: `DS-MODAL-004` to `DS-MODAL-007` (body scrolls, two footer buttons, no nested modals, no modal for navigation), `DS-RESPONSIVE-008` to `DS-RESPONSIVE-010` (bottom sheet, full-screen form, safe area) and `DS-A11Y-019` to `DS-A11Y-023` (dialog name, first focus, return focus, Escape, dragging). All are proposed and untested on real phones. `dvh` is the unit for bottom sheets and full-screen forms.
- **1.32.0**: New `DS-A11Y-018`, "The ring follows the control": the focus indicator is an external 2px ring 2px out, the border stays 1px, no `border-radius` on focus, and an inside ring in clipped containers. Focus color is Blue-10 in light and Blue-8 in dark. `--control-focus` is the same token. Docs and rule data only, no detector.
- **1.31.5**: `DS-TOKEN-005` points the shadcn `input` variable at `--input-border` (the lightest gray that meets 3:1 on the page and the resting fill), not `--border-default`.
- **1.31.4**: The z-index order is now modal (1300), dropdown (1400), overlay (1500), so a menu, select, hover card or tooltip opened from inside a Dialog shows above it. Docs only.
- **1.31.3**: `DS-MODAL` skips a file that imports a `Dialog...` component from the project's own `dialog` module (`@/components/ui/dialog`, `./Dialog`), such as a `CommandDialog` wrapper. A hand-built modal is still flagged, even if it imports a dialog helper.
- **1.31.2**: New `LOOKALIKE-012` (a hand-built avatar). The `LOOKALIKE-*` detector rules skip `registry/vois/` sources, which install as `components/ui/`.
- **1.31.1**: New breakpoint token `--breakpoint-expanded` (840px, the Android expanded window class). Not a grid class.
- **1.31.0**: new `references/shape.md` and rules `DS-SHAPE-001` to `007`. Corners are a behavior: choose a shape role (fixed, proportional, elliptical, capsule, circle) before a number. Controls stay fixed, tags and chips are pills, large visual surfaces scale with their container, and continuous corners are an enhancement.
- **1.30.1**: `references/figma-variables.md` names the z-index layers (`--z-dropdown`, `--z-overlay`, `--z-modal`), which are now Figma variables, written without a unit.
- **1.30.0**: New rule `DS-COMPONENT-007`: control heights. Button 28, 36 and 48 (36 is the web default, 48 the native default) and 56 for the circular action only (no other control); Input and Select `--size-field-web` (36) and `--size-field-native` (48). The `buttonVariants` example uses Vois tokens, with `color:` type hints so `tailwind-merge` keeps both the text color and size. New tokens `--size-36`, `--size-field-web`, `--size-field-native`, `--hit-area-min` and the motion tokens, with `--size-action-large` now 36. The registry ships the motion tokens as `motion-tokens.css`, equal to the starter block, plus a new `--motion-duration-spin`. `DS-ANIMATION-004` reads arbitrary `animate-[...]` classes and accepts `motion-reduce:` and `motion-safe:`. Typography tokens from Figma (`--font-size-*`, `--line-height-*`, `--font-weight-*`, font roles), and the four font families join the brand slots (16).
- **1.29.1**: `SKILL.md` only. Marketing gaps start above 128px, matching `DS-MKT-008`, and the rules index lists grid, tables and marketing.
- **1.29.0**: Token names come from Figma (each variable's Web code syntax), in four layers: Global, Base, System, Component. New `references/figma-variables.md` with `DS-TOKEN-001` to `005` (layers, names, `:root` not `@theme`, the twelve brand slots, the shadcn/ui mapping). Status tokens use the Figma names and `warning` is now `notice`. Elevation has Figma's five tiers and the scrim is a token. The spacing scale matches Figma.
- **1.28.2**: The grid classes are `narrow`, `sm`, `md` and `lg`, with `--breakpoint-sm` at 600. `md` and `lg` keep their names. The `sm` container width in the table and form rules is now `37.5em`. The grid example values are called default, not proposed. Detector behavior did not change.
- **1.28.1**: `DS-ANIMATION-005` no longer slows down on very long one-line input. It matched the same things before. It now skips a keyframe block over 1000 characters and a `starting:` class with more than 31 variants between `starting:` and `scale`.
- **1.28.0**: the hook checks three grid and panel rules: `DS-GRID-007` (a hard-coded column count), `DS-GRID-004` (a raw gutter on a grid container) and `DS-PANEL-008` (a hard-coded panel or pane width). All three are advisory and marked `verification: "detector"`.
- **1.27.0**: new `references/grid.md` with `DS-GRID-001` to `010` and `DS-PANEL-001` to `008` (grid classes, margins and gutters, card grid column counts, push and overlay side panels). `DS-RESPONSIVE-002` now tests at the four grid classes. `DS-SPACING-001` has one exception, the two grid tokens.
- **1.26.0**: the hook checks four more team limits: the start scale of enter animations (`DS-ANIMATION-005`), selector nesting (`DS-CSS-003`), icon stroke width (`DS-ICON-001`) and icon size (`DS-ICON-002`). The last three rules were `judgment` and are now `detector`.
- **1.25.0**: `DS-A11Y-002` (focus indicator) and `DS-A11Y-004` (contrast) are marked `verification: "rendered"`, because a static read of the code cannot settle them.
- **1.24.0**: every rule in `data/vois-rules.json` now says how it can be checked (`verification`), and the rules a detector covers name it (`detector`).
- **1.23.2**: the `animation.md` starter types `motionEase` as mutable tuples and its reduced-motion snippet reads tokens only.
- **1.23.1**: the `surfaces.md` snippets read tokens only for real (no literal `ease-out` or `easeIn`) and carry their imports.
- **1.23.0**: `DS-MOTION-003` to `007` (one duration token per morph, the tray container, context blur, springs at `bounce: 0` with interruption, delight). The spring contradiction between `animation.md` and `surfaces.md` is resolved and `surfaces.md` reads tokens only.
- **1.17.0**: `references/marketing-type-and-spacing.md` and `DS-MKT-*` rules for marketing surfaces. `DS-SLOP-009` is now a blanket ban on em dashes in shipped copy.
- **1.10.0** — Two new `references/anti-slop.md` rules: `DS-SLOP-010` (card-ifying every static section; drop shadows reserved for interactive elements) and `DS-SLOP-011` (left-border + corner-radius combo on active nav/sidebar items; prefer a subtle color shift).
- **1.9.1** — Removed a dangling cross-reference in `references/iconography.md` (`DS-ICON-002` cited a nonexistent `DS-CSS-008`).
- **1.9.0** — `data/vois-rules.json` (structured lookup for all 102 numbered `DS-*` rules) and `data/tokens.json` (actual token values), for lookup without reading full reference files.
- **1.8.0** — MCP telemetry (`vois_record_rule_usage`) is now optional; the no-silent-changes contract's redesign classification is self-contained instead of pointing to `vois-router`. Works fully standalone.
- **1.7.0** — `references/anti-slop.md` DS-SLOP-* rule family, taste-dial consumption, no-silent-changes contract.
- **1.6.0** — Deterministic `scripts/detect.mjs` detector for the mechanically-checkable subset of the Pre-Submit Checklist, plus a per-edit hook (Claude Code, Cursor, Codex) and `hook-admin.mjs` CLI. New `references/hooks.md`.
- **1.5.0** — Elevation and iconography reference files; decision frameworks for previously behavior-only rules
- **1.4.0** — Renamed from `vois-design-system` to `vois-tokens`
- **1.3.0** — Split `SKILL.md` into a slim entry point plus per-topic `references/` files
- **1.2.0** — Layout composition rules, expanded semantic HTML, CSS specificity and media query guidelines, rule IDs on all checklist items
- **1.1.0** — Initial tracked release

---

## License

Part of the [Personify Labs Skills repository](https://github.com/ommakes/Skills). See root LICENSE for terms.
Always reference the token in components, not the font name directly:

```css
/* Do this */
font-family: var(--font-heading);

/* Not this */
font-family: "Some Font Name";
```

### Tokens

The base skill contains universal rules. To add your workspace's actual token values, either:

- Use the live Vois skill URL (tokens are included automatically), or
- Add a token reference table after section 3 (Color) in the static file

### Spacing scale

If your project uses a different spacing scale, update section 1. The 4/8pt grid rule is a strong default but the specific allowed values can be adjusted.

---

## Stack

This skill is written for:

- **shadcn/ui** (New-York style)
- **Tailwind v4** (`@theme` directive, OKLCH colors, built-in container queries)
- **Motion** (formerly Framer Motion) for React animations
- **Radix UI** primitives for component structure

If your stack differs, some sections may not apply directly.

---

## What's in the skill

| Section | What it covers |
|---------|---------------|
| 1. Spacing | 4/8pt grid, allowed values, gap vs margin |
| 2. Typography | Type scale, fluid type, text wrapping, readable line length, copy rules |
| 3. Color | Token usage, OKLCH, dark mode, `light-dark()` function |
| 4. Components | cva patterns, modal patterns, accordion animation |
| 5. Layout | `svh`/`lvh`/`dvh` viewport units, `content-visibility` |
| 6. Tailwind v4 | `@theme` directive, key v4 changes, rules |
| 7. Animation | Timing, easing curves, reduced motion, scale/origin rules |
| 8. Accessibility | Touch targets, focus states, contrast, semantic HTML |
| 9. Responsive | Mobile-first, container queries vs breakpoints |
| 10. CSS Architecture | Import order, token structure, dark mode setup |
| 11. Pre-submit checklist | Agent-friendly checklist before marking work done |

---

## Relationship to Other Skills

| Skill | Role |
|---|---|
| **vois-components** | Read before this skill. Selects the specific components this skill implements with tokens and spacing. |
| **vois-patterns** | Read before vois-components. Determines the container type and structural path. |
| **righter** | Invoked inline during implementation — not after. All UI copy (labels, errors, helper text, empty states) is written by righter as components are built. |

---

## Credits

- The error shake in `references/animation.md` is inspired by the error state shake on transitions.dev by Jakub Antalik. The code is our own.
- The easing curves in `references/animation.md` are Benjamin De Cock's, as used in Linear.

---

## Contributing

Found a rule that's missing or wrong? Open an issue or PR at [github.com/ommakes/Skills](https://github.com/ommakes/Skills).

---

## License

MIT — see `LICENSE` for details.
