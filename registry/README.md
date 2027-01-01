# Vois registry

A shadcn-style registry of Vois core components, so an agent can install a real component instead of hand-building a lookalike. It is a reference implementation of the Vois skills on shadcn/ui and Tailwind v4, not a competing component library.

**Status: Phase 1 components, complete, plus Wave 0 of the AI components and the inspector controls.** See `registry.json` for the full list. Among them:

- `vois-tokens`: default values for every Vois token, plus the motion tokens.
- `vois-theme`: shadcn's variables pointed at those tokens.
- `vois-motion-tokens`: the motion tokens for Motion and other JavaScript, as `lib/motion-tokens.ts`.
- `vois-motion-logic`: the helpers from `vois-components/references/motion-logic.md`, as `lib/motion-logic.ts`, generated from the doc.
- `vois-text-morph`, `vois-number-roll` and `vois-amount-field`: a label whose shared letters travel, a live number whose changed digits roll, and a typed money amount whose digits rise into place. They animate with Motion. The harness's `send-flow` page puts the amount field and the number roll on one Send screen.
- `vois-icon-morph` and `vois-tray`: an icon that turns or crossfades when its job changes, and a bottom Drawer used as steps whose height follows each step and whose header turns from Close to Back. On the Send screen, Continue opens the tray (Review, then Choose speed). With `origin` a tray grows out of the button that opens it, such as a floating action button, and a step with `full` expands it to a full screen (the `tray-grow` page). With `relocate` a screen's primary button travels into the tray's footer, where the same action waits (the `tray-move` page). The `send-journey` page puts them in one flow: a floating button grows Quick actions, the tray changes step, a contact travels to the Send screen's header, Continue grows Review, and a note step expands to the full screen.
- `vois-shared-element`: one element in two places that keeps its identity while its position, size, corner radius and content change, such as a row that opens into a detail header. The `shared-element` page shows it.
- `vois-card-stack`: a pile of cards, such as a wallet, where a press brings a card to the front and the front card opens into its detail header as one element. The `card-stack` page shows it.
- `vois-spinner`: the loading arc.
- `vois-input` and `vois-select`: fields at 36 (web), 48 (native) and 32 (compact, inline in tables).
- `vois-table`: the simple table, from the Figma Table / Cell and Table / Column Header sets, in three densities with sortable headers. Rows stack in a narrow space.
- `vois-chart`: shadcn's Chart over Recharts, with a text alternative, a table view, and loading, empty and failed states at the same height.
- `vois-data-table` installs a typed React table with optional quick actions and bulk selection.
- `vois-checkbox` and `vois-switch`: the Figma Checkbox and the Web and iOS Switch.
- `vois-radio-group` and `vois-tabs`: the Figma Radio, and the Tab (pill) and Tab Nav (underline) sets.
- `vois-button`: the first component, with icons, a loading state and `collapsed`, which narrows it into a circle with a spinner for a committing action whose surface closes next. The harness's `button-collapse` page shows it, and on the Send screen the tray's Send button collapses and its spinner travels to the Activity tab.
- `vois-icon-button`: an icon-only Button whose `label` is required, so the accessible name cannot be left out (`vois-tokens` `DS-A11Y-007`, `DS-ICON-005`). The label is also the tooltip, shown on hover and focus, never announced twice, and never opened while the button is disabled (`DS-A11Y-029`). Ghost and type `button` by default; the other standard treatments are `soft` and `outline`. Icon sizes use their own Action Icon color families; Outlined uses `--action-icon-outlined-*`, not Secondary text-button colors. Glass is media-only. Sizes are the Button's icon sizes. Use it for every icon-only action. Button's own types stay loose, because shadcn's components name icon buttons with sr-only text that TypeScript cannot see.
- `vois-textarea` and `vois-field`: the multi-line field that grows as you type, and the label, description, error and wiring around any control.
- `vois-input-group`: an input with icons, a prefix, a clear or show-password button, or an inline button.
- `vois-input-otp`: a one-time code field, one slot per character over one real input (on `input-otp`).
- `vois-progress`: a bar that shows how far a task has come, or an indeterminate sweep (Radix).
- `vois-separator`: a 1px line between groups (Radix).
- `vois-drawer`: a modal that slides in from an edge and can be dragged away (on `vaul`).
- `vois-carousel`: a slide region with Previous and Next buttons (on `embla-carousel-react`).
- `vois-resizable`: panels split by a handle that a pointer drags and the arrow keys move (on `react-resizable-panels`). Not `vois-panel-layout`.
- `vois-avatar`, `vois-badge` and `vois-tooltip`: the Figma Avatar, Labels and Status Labels, and Tooltip.
- `vois-avatar-upload`: the Figma Upload Profile and Logo set, a field for setting your own picture or a workspace logo.
- `vois-segmented-control` and `vois-stepper`: the Figma Segments set, and a step indicator for a flow of 2 to 5 steps.
- `vois-toggle-group`: the Figma Toggle Group Button set, joined outline buttons where one or more can be on (bold, italic, align).
- `vois-choice-list` and `vois-choice-card`: full-width radio or checkbox rows, and radio or checkbox cards.
- `vois-card`, `vois-hover-card` and `vois-panel`: the container with a whole-card link, the hover preview, and the persistent secondary pane.
- `vois-popover`: the click-opened popover on the same surface as the hover card, for one field or one short choice next to the item it changes.
- `vois-accordion`: a set of cards that open and close one by one, from the Figma Accordian set.
- `vois-panel-layout`: places a `vois-panel` by the panel rules (`vois-tokens` `DS-PANEL-002` to `006`). `PanelLayout`, `PanelLayoutMain` and `PanelLayoutPanel` push the page over when the panel fits, show a non-modal docked overlay with the Large side shadow when it does not, and go full screen below `--breakpoint-md`. `usePanelLayout` returns the mode and what navigation the app shell should show (bottom bar, rail or sidebar, with the `DS-PANEL-004` fold). It reads the numbers from the token variables. Needs React 19.
- `vois-page-grid`: the page grid (`vois-tokens` `DS-GRID-003` to `007`). `PageFrame` is the page region (a size container, the content max, margins from `--grid-margin` that clear the safe area, a `fill` opt-out). `CollectionGrid` and `CollectionGridItem` are a list of equal cards whose column count comes from the width of an item (`itemMin`) and a `cap` per grid class, with the gap from `--grid-gutter`. Put the grid inside a `PageFrame`.

- Wave 0, the primitives the AI components need: `vois-button-group`, `vois-collapsible`, `vois-scroll-area`, `vois-dropdown-menu`, `vois-dialog`, `vois-alert-dialog` and `vois-command`.
- Batch 2, from the Figma sets of the same names: `vois-pagination` (page links), `vois-calendar` (a date grid on `react-day-picker`), `vois-menubar` (a row of menus), `vois-navigation-menu` (site navigation with rich panels) and `vois-toast` (a message that shows for a while, on Radix Toast).
- The inspector controls: `vois-slider` (Slider for a continuous value, StepSlider for a short named scale, both on a native range input), `vois-inspector` (the sections, label and control rows, control groups and toggle inside a properties pane, for `vois-panel`) and `vois-swatch-picker` (one color from a fixed set).
- Controls for tuning a value: `vois-range-slider` (two thumbs), `vois-slider-field` (label, scale and a typed value in one row; `RangeSliderField` for two ends), `vois-number-field` (NumberField and VectorField), `vois-xy-pad`, `vois-angle-field` (AngleField and AngleDial), `vois-anchor-picker`, `vois-color-picker` (ColorPicker and ColorField) and `vois-gradient-editor`. They share `vois-control-logic`.
- `vois-questionnaire`: the respondent side of a survey, intake form, quiz or poll (`vois-patterns` `PATH-H`): `Question`, `ChoiceGroup`, `LikertScale`, `LikertBattery`, `TapToRank` and `PollResults`, with default copy in `lib/questionnaire/copy.ts`. It installs `@dnd-kit` for the rank list, reads the Vois tokens and the `vois-theme` variables (success colors are `--bg-positive`, `--border-positive` and `--text-positive`, so there is no extra CSS), and needs the `utils` item. The engine that picks the component (`question-engine.js`, installed under `lib/questionnaire`) is a byte-for-byte copy of `vois-patterns/scripts/question-engine.mjs`, and `check-questions.mjs` fails if they differ. The engine is plain ESM JavaScript with a `.d.ts` beside it, which works with a bundler (Next, Vite) and `moduleResolution: bundler`. It does not work under `node16` or `nodenext` resolution, or in Jest without an ESM transform.

Phase 1 is complete. Next are the AI components, in waves (Wave 1 builds on the Wave 0 primitives).

This folder is canonical in the private `ommakes/vois-skills` repo. The public `ommakes/Skills` repo carries a byte-for-byte copy, which its mirror check enforces. Nothing in it may call or import the Vois MCP, so the public copy works on its own.

## Install

The registry is hosted at `https://registry.voisdesign.com`. Add the namespace to your app's `components.json` once:

```json
"registries": { "@vois": "https://registry.voisdesign.com/r/{name}.json" }
```

Then add what you need:

```bash
yes n | npx shadcn@4.23.0 add @vois/vois-button @vois/vois-data-table
```

Set your app up with `npx shadcn init` first. The components import `cn` from `lib/utils.ts`, which that makes and the registry does not install. If the file is missing, the build says `Can't resolve '@/lib/utils'`, and `npx shadcn@4.23.0 add utils` adds it.

Each item brings the tokens, the theme and the other items it imports. You do not list them yourself. If your app already has a different version of one of these files, such as your own `vois-tokens.css` or shadcn's `button.tsx`, shadcn asks before it overwrites it. `yes n` answers no, so your files stay as they are and the rest is installed. Leave it out to answer each question yourself. A script or an agent needs it: with nobody to answer, even with `-y`, the command stops at the first question, leaves out what is left and still exits 0. Without the namespace, pass the full URL, for example `https://registry.voisdesign.com/r/vois-button.json`.

To test a change that is not deployed yet, run `npm ci --ignore-scripts && npm run build`, serve `public/` on your machine, and point `@vois` at it. The dependencies inside the built files still use the hosted URL, so replace it in `public/r/*.json` first.

Then import them right after Tailwind, tokens first:

```css
@import "tailwindcss";
@import "./styles/vois-tokens.css";
@import "./styles/motion-tokens.css";
@import "./styles/shape-tokens.css";
@import "./styles/vois-theme.css";
```

**Next.js.** Components that need the browser start with `"use client"`, so you can render any of them from a server page. Keep `"rsc": true` in `components.json`, or shadcn removes the line as it installs. A server page cannot call a function from one of those files, so use `<Button asChild><Link href="/x">Open</Link></Button>`, not `buttonVariants()`. A prop that takes a function still has to come from a client file or a server action.

`vois-button` overwrites `components/ui/button.tsx`. It needs both token files, because it reads the motion tokens and `--hit-area-min`, and it needs `vois-spinner`, which it imports from `components/ui/spinner`. Add them together. `registryDependencies` can't point one local item at another until the registry has a URL. The same goes for these pairs: `vois-textarea` and `vois-input-group` import the Input's field classes (add `vois-input`), and `vois-dialog` and `vois-alert-dialog` import `vois-button`, `vois-command` imports `vois-dialog` (for `CommandDialog`), and `vois-button-group` is meant for `vois-button`. `vois-icon-button` imports `vois-button` and `vois-tooltip`. `vois-choice-card` imports from `vois-choice-list`, which composes `vois-radio-group` and `vois-checkbox`. `vois-inspector` imports `vois-collapsible`, and `vois-swatch-picker` imports the Input's field classes (add `vois-input`). `vois-combobox` imports `vois-popover`, `vois-command` and the Input's field classes (add `vois-input`).

## The home page

`npm run build` also writes the page at the root of `registry.voisdesign.com` into `public/`. Its source is in `site/`, and its list comes from `registry.json`, so a new item shows up without an edit. The build fails if an item is missing from the page. The page is not a registry item. The headline font is Familjen Grotesk (SIL Open Font License, copied next to the font in `public/`).

The same build writes a page per component at `/components/<name>/` and the accessibility harness at `/harness/`, which those pages embed as their live demo (`registry/vercel.json` sends each `/harness/<page>` to the harness app). `scripts/component-pages.mjs` builds each page from `registry.json`, the harness stories, the behavior cards in `vois-components/behaviors` and the token CSS, so a page changes when they do. The cards live outside this folder, so the site build reads `../vois-components`: a host that builds only this folder has to include files outside it. A card with no component is listed in `CARDS_WITHOUT_COMPONENT` with its reason, or the build fails.

## Where the values come from

The Vois tokens are Figma variables, and each one's CSS name is its Web code syntax in Figma (`vois-tokens/references/figma-variables.md`, `DS-TOKEN-002`).

- **With the Vois MCP:** it serves your workspace's live values (`vois_get_tokens`). Use those.
- **Without it:** `vois-tokens` seeds a default for every token: palettes, Base, System and Component colors in light and dark, radius, spacing, size, the grid and panel widths, and the five elevation shadows.

The defaults use a **generic blue brand**. The Base layer sets the brand (`DS-TOKEN-004`), and a product's own brand stays in that product.

### `vois-tokens`

`vois/tokens/vois-tokens.css`, `vois/tokens/motion-tokens.css` and `vois/tokens/shape-tokens.css` are generated. Don't edit them by hand.

- Light values go in `:root`, dark values in `.dark`, and only the tokens that differ appear in `.dark` (`DS-TOKEN-003`). The eight chart series colors are in `:root:root` and `.dark.dark`, because shadcn uses five of the same names.
- Colors are OKLCH (`color.md`). Every color is within 1/255 per channel of the Figma value, and a test checks that.
- Dimensions are px, and aliases stay `var()`, so the layers survive: `--bg-surface: var(--white)`, `--radius-input: var(--radii-6)`.
- `--grid-margin` and `--grid-gutter` are generated as one `clamp()` each from their four line tokens (`DS-GRID-004`), the same line as `vois-tokens/scripts/grid-logic.mjs`.

It is built from four files in `source/`:

| File | What it is |
|---|---|
| `source/figma-export.json` | Every Figma variable with code syntax, with its values (`#rrggbb[aa]`, a number, or an alias `=--name`, as `[light, dark]` where they differ), plus the elevation shadows. **The seventeen brand slots are `null`:** thirteen colors and four font families. Brand values never leave Figma through the export. |
| `source/brand-default.json` | The seventeen brand slots for the default: primary and accent both blue, white text on a `blue-10` primary fill (white on `blue-9` fails 4.5:1), and generic system font stacks. |
| `source/figma-pending.json` | Tokens decided but not yet in Figma (see below). Empty today. |
| `source/more-contrast.json` | Light values for a person whose device asks for more contrast. Figma has no mode for it. They go in an `@media (prefers-contrast: more)` block between `:root` and `.dark`, so dark mode keeps its own values. Today: the two field edges, back at 3:1. |

**Old names.** `--border-default`, `--bg-card` and `--bg-foreground` were renamed on December 31, 2026, to `--border-interactive` and `--bg-surface`. They stay in the file as aliases, in `:root` and in `.dark`, and they are in Figma too, so the next export keeps them. Don't use them in new code. If your app sets one of them to its own color, set the new name as well. Don't add `--border-interactive: var(--border-default)` to an app by hand: with a new token file the two names point at each other, and CSS drops both.

A new component can also land in an app that kept its token file from before the rename, which is what `yes n |` does. So the published files carry the old name as a backup, `var(--border-interactive,var(--border-default))`. `scripts/old-names.mjs` writes it into `public/r/*.json` after the build (`vercel.json` runs it). It is not in the source files.

**Refreshing from Figma.** Run `scripts/figma-export.js` in the Vois Figma file through the Figma MCP's `use_figma` tool. It is read-only and returns `{ checksum, json }`. Save `json` byte for byte as `source/figma-export.json`, then:

```bash
node registry/scripts/build-tokens.mjs --verify-export <checksum>   # the file is exactly what Figma exported
node registry/scripts/build-tokens.mjs                              # writes vois/tokens/vois-tokens.css and the motion and shape files
```

**A product's own brand.** Write a brand file with the seventeen slots and build your own copy. It goes to stdout, and nothing in this repo changes. A brand file written for the earlier sixteen slots fails until you add `--action-primary-text`, the color of primary labels and icons. Pick one that meets 4.5:1 on each `--action-primary-*` fill.

```bash
node registry/scripts/build-tokens.mjs --brand path/to/brand-acme.json > src/styles/vois-tokens.css
```

### Tokens decided before Figma has them

When a token is decided while Figma can't be reached, it goes in `source/figma-pending.json`:
- `add` holds new tokens.
- `change` holds `{ from, to }` for a token Figma already has.

`build-tokens.mjs` applies them on top of the export. Each entry is only valid while Figma still lacks it:

- An added token that Figma now exports fails the build.
- A change that Figma now matches fails.
- A change whose `from` no longer matches Figma fails.
- A token name written twice fails.

So the file empties as Figma catches up. The checker fails if a pending token is missing from `FIGMA-TODO.md`.

The file is empty today. The Button's tokens were made this way on 2026-11-13 and moved into Figma the same day.

### Z-index layers

`--z-modal` (1300), `--z-dropdown` (1400) and `--z-overlay` (1500) come from the Figma `Values` collection, written without a unit. The order is on purpose: Radix puts menus, selects, hover cards and tooltips on the page, outside the dialog, so one opened from inside a Dialog must sit above it. The gaps leave room for a sticky layer (1100 to 1200) and toasts (1600 or more) later. Each layer goes with an elevation tier (vois-tokens `elevation.md`): a menu at `--shadow-medium` on `--z-dropdown`, a popover at `--shadow-large` on `--z-overlay`, a dialog at `--shadow-xlarge` on `--z-modal`.

### Dark elevation

Light shadows are 4 to 5% black, which cannot be seen on a dark surface (`DS-ELEVATION-005`). Figma now has `Elevation/Dark/Medium`, `Large` and `XLarge` effect styles. The export writes them as `darkShadows`, and the generator puts them in `.dark` as `--shadow-medium`, `--shadow-large` and `--shadow-xlarge`. `--shadow-base` and `--shadow-small` draw nothing in dark (`0 0 0 0` at zero alpha, not `none`, because `none` inside a shadow list drops the whole declaration). A tier with no dark style, or a dark style for Base or Small, fails the build.

Four color tokens carry the fills and the edge: `--elevation-surface-small` (dark `--warm-gray-10`), `--elevation-surface-raised` (dark `--warm-gray-9`), `--elevation-surface-popup` (dark `--warm-gray-8`) and `--elevation-hairline` (transparent in light, `--white-a3` in dark). In light the first three are the same white as `--bg-surface`. The Card on hover uses the Small fill. The Dialog uses the Raised fill, and `CommandDialog` lets the Dialog fill show. The Dropdown Menu, the Select list and the Hover Card use the Popup fill, one step lighter than the Dialog, because they open above it (z-index 1400 and 1500 over 1300). Dialog and Alert Dialog use the raised fill and shadow to define their surfaces. The hairline is available for other elevated surfaces.

### Docked panels

`--shadow-large-right`, `-left`, `-bottom` and `-top` are the Large shadow for a panel docked to that edge (`DS-ELEVATION-006`). The shadow falls away from the edge: right is x negative, left x positive, bottom y negative, top y positive, with a negative spread so it does not leak along the sides. Light and dark both exist. No built component uses them yet; the Sheet and Drawer will.

### Shape roles (`shape-tokens.css`)

Corners are a behavior, not only a number (vois-tokens `DS-SHAPE-001`). `source/shape.json` holds each role as a structured definition, and the generator writes `shape-tokens.css`. These live in code because Figma radius variables can only hold numbers. The rounded shape roles come from `--shape-base`, which follows the Figma control radius (`DS-SHAPE-010`).

| Role | Type | Value | For |
|---|---|---|---|
| `--shape-sharp` | fixed | `0` | full-bleed media, table cells |
| `--shape-subtle` | base × 1 | 6 | inputs, selects |
| `--shape-rounded` | base × 2 | 12 | menus, popovers, small cards |
| `--shape-soft` | base × 4 | 24 | dialogs, sheets, large cards |
| `--shape-pill` | capsule | `9999px` | tags, chips, pill tabs, segmented controls, status dots |
| `--shape-circle` | circle | `50%` | avatars, round icon buttons |
| `--shape-responsive-soft` | linear, capped | base × short side ÷ 36, at most 36 | hero media, large image-led and editorial tiles |
| `--shape-responsive-elliptical` | elliptical | `4% / 6%` | a distinctive media surface, where elliptical corners are wanted |

- `--shape-responsive-soft` grows with the short side of the nearest size container. Give the surface's wrapper `container-type: size` and a set height or aspect ratio.
- `--shape-responsive-elliptical` is round on a 3:2 box and elliptical on any other shape, because each percentage applies to its own axis.
- Continuous (squircle) corners are an enhancement on the soft and responsive roles: `supports-[corner-shape:squircle]:[corner-shape:squircle]`. Browsers without `corner-shape` keep the round corner.
- The generator fails on an unknown type, a missing or extra key, an alias that isn't a radius token, a `times` outside 1 to 8, a `cap` of 1 or less or above 8, a `reference` that is not above 0, a missing or non-fixed `--shape-base`, or a percentage outside 0 to 50.

### Motion tokens (`motion-tokens.css`)

The `--motion-*` tokens go to their own generated file, because the vois-tokens detector allows literal durations and curves only in a file named `motion-tokens.css` (`DS-MOTION-001`).

- **Durations** are written in ms. Every other number is px.
- **Easing** comes from a Figma string variable, exported as `{ "css": "cubic-bezier(...)" }`. The generator accepts that form only on a `--motion-ease-*` token, and only for a `cubic-bezier` with four numbers.
- **Values must match the skill.** The checker requires the values to equal the starter block in `vois-tokens/references/animation.md`. A change to one means a change to both.

### Motion tokens for JavaScript (`vois-motion-tokens`)

`vois/tokens/motion-tokens.ts` is written in the same run as `motion-tokens.css`, from the same values, and installs as `lib/motion-tokens.ts`. It holds `motionDuration` (seconds), `motionDistance` (px), `motionEase` (cubic-bezier points) and `motionSpring.standard` (bounce 0 at the base duration, `DS-MOTION-006`). An alias token resolves to the value it points at. `--check` fails if the file is stale, and `npm run motion-tokens:test` type-checks every token against Motion's own `Transition` type. The file is plain constants and does not import Motion.

### Motion logic (`vois-motion-logic`)

`vois/motion/motion-logic.ts` is every TypeScript block of `vois-components/references/motion-logic.md`, in order, written by `node registry/scripts/build-motion-logic.mjs`. The doc is the source and `vois-components/scripts/motion-logic.test.mjs` tests each helper there. `check-registry` fails when the file is not what the script writes. It installs a keydown and pointerdown listener when it loads, for `inputSource()`.

### Motion (motion.dev)

Motion is for new items only. The components that ship today keep their CSS transitions, so adding Motion changes none of them.

- **Pinned.** `package.json` has `motion` as an exact dev dependency (15.0.3), so the harness and the type check run against one version.
- **Only listed items may import it.** `check-registry` fails when an item imports `motion` (or `framer-motion`) and is not in `MOTION_ITEMS` in `scripts/check-registry.mjs`. Today the list is `vois-text-morph`, `vois-number-roll`, `vois-amount-field`, `vois-icon-morph`, `vois-tray`, `vois-shared-element` and `vois-card-stack`. An item on it must list `"motion@15.0.3"` in its `dependencies`, the same version as the dev dependency.
- **What it costs.** Measured with esbuild, minified, React left out: the `motion` component from `motion/react` adds about 54 KB gzipped to a page; `animate` from `motion/mini` adds about 3.3 KB. Pick the smallest import that does the job.

### `vois-glass`

`vois/glass/glass.ts` installs as `lib/glass.ts`. It exports `glass.subtle`, `glass.standard` and `glass.strong`, one Tailwind class string per tier of frosted glass (vois-tokens `DS-GLASS`). Glass is opt-in: every component stays opaque unless you ask.

| Tier | Use | Blur | Opaque fallback |
|---|---|---|---|
| `glass.subtle` | Chips, badges, a hover state | `--glass-blur-subtle` (8) | `--elevation-surface-small` |
| `glass.standard` | A sticky nav or toolbar, menus | `--glass-blur-standard` (16) | `--elevation-surface-popup` |
| `glass.strong` | A dialog, sheet or command palette, over the scrim | `--glass-blur-strong` (24) | `--elevation-surface-raised` |

- Each string starts from the opaque fallback with a plain edge (`--border-interactive` on the subtle tier, for controls, and `--border-pretty` on standard and strong), switches to the glass tint and edge and adds blur and saturate inside an `@supports` test for `backdrop-filter` or its `-webkit-` twin, and goes back to the fallback with no blur under `prefers-reduced-transparency: reduce`.
- Put it on an element that has a border width (`border`). Do not nest one glass element in another (`DS-GLASS-006`).
- `DropdownMenuContent` and `DropdownMenuSubContent` take `material="glass"` (standard); a glass submenu always renders in a portal, because a glass menu clips anything fixed inside it. `DialogContent` and `CommandDialog` take `material="glass"` (strong). The Button's `variant="glass"` is the subtle tier, for an icon button over media only; hover and press step up to the standard and strong tints.
- Those components (and the Button) carry their own copy of the class string, so they install without this item. `check-registry.test.mjs` fails if a copy and `glass.ts` differ.
- Needs the `vois-tokens` item. Works on any Tailwind 4.

### `vois-button`

`vois/button/button.tsx` is shadcn/ui's Button on Vois tokens.

**Names.** It keeps shadcn's variant names (`default`, `destructive`, `secondary`, `outline`, `ghost`, `link`) and size names (`sm`, `default`, `lg`, `icon-sm`, `icon`, `icon-lg`), and adds `circular`, plus the Figma variants shadcn lacks: `auxiliary` (the black Auxilary button), `destructive-soft` (Soft Negative) and `soft` (the light gray Icon Button Soft, `DS-ICON-007`). Other shadcn components that call `buttonVariants(...)` keep working.

**Heights** (`DS-COMPONENT-007`):

| Size | Height |
|---|---|
| `sm` | 28 |
| `default` | 36, the web default |
| `lg` | 48, the native default |
| `circular` | 56 |

**Icon sizes** (`DS-ICON-003`), visual / glyph. On a coarse pointer (`any-pointer: coarse`) they step up one size. A `className` that overrides an icon size (`size-10`) holds on a fine pointer only, so add the coarse twin too (`[@media(any-pointer:coarse)]:size-12`):

| Size | Fine pointer | Coarse pointer |
|---|---|---|
| `icon-sm` | 28 / 16 | 36 / 20 |
| `icon` | 36 / 20 | 48 / 24 |
| `icon-lg` | 48 / 24 | 56 / 28 |

**Behavior:**
- **Focus:** a 2px ring with a 2px offset (`DS-A11Y-002`) in each variant's Figma focus color: `--action-primary-focus`, `--solid-negative-focus`, `--soft-negative-focus` or `--action-auxiliary-focus`, and `--border-state-focus` for secondary, outline, ghost and link. The fill stays as it is.
- **Hit area:** an `::after` at least `--hit-area-min`, and `--hit-area-coarse` (48) on a coarse pointer (`DS-A11Y-001`).
- **Press:** scales to 0.96 on a pointer press only (`DS-ANIMATION-008`, `003`, `004`).
  - It doesn't scale on a keyboard press or under reduced motion.
  - The motion tokens time it.
  - `static` turns it off.
- **Type:** `type` defaults to `button`, so a Button inside a form never submits it by accident. Pass `type="submit"` on the submit button. With `asChild` the child keeps its own type, and a native `<button>` child with none gets `button`.
- **Loading:** `loading` ignores presses at once and keeps the width and focus. The Spinner shows over the content only once loading has lasted 400ms, and stays at least 500ms (the button stays locked while it shows), so a quick action never flashes. After about a second, a polite live region outside the button says `loadingLabel` ("Loading" by default), so screen readers hear it without focus moving, and a quicker action stays silent (`DS-A11Y-037`). The button's name stays the same.

**Layout**, from the Figma Primary Button:

| | `sm` | `default` | `lg` |
|---|---|---|---|
| Container padding per side | 8 px | 8 px | 8 px |
| Label padding per side | 4 px | 8 px | 8 px |
| Text from the edge | 12 | 16 | 16 |
| Type (`--font-weight-semi-bold`, page font inherited) | `--font-size-xsmall` 14 / `--line-height-xsmall` 20 | `--font-size-small` 16 / 24 | `--font-size-medium` 18 / 26 |
| Icons | 16 | 20 | 20 |

**Corners.** A rectangular Button uses `--shape-button-base × visible height ÷ default Button height` (DS-SHAPE-008). Set `--shape-button-base: 12px` on the theme or a group of Buttons for radii of 9.33, 12 and 16 px at sm, default and lg. The native focus outline follows the scaled radius and uses the focus offset and width tokens. Circular Buttons keep their full rounding.

**Icons.**

```tsx
<Button leadingIcon={<Plus />} trailingIcon={<ChevronDown />}>Add</Button>
```

- The Button sizes the icons and marks them `aria-hidden`. They work with `asChild` too.
- An icon passed as a child, shadcn style, still sits beside the text.
- An icon-only Button stays `size="icon"`, with the icon as its child and an `aria-label`.

**Loading.** `loading` locks the button at once and, after 400ms, shows the Vois spinner on top of the content (`useDelayedLoading` from `vois-spinner`). A spinner that showed stays at least 500ms, and the button stays locked with it.
- The label stays in place, transparent, so the width doesn't change and the accessible name stays.
- It sets `aria-busy` and `aria-disabled`.
- Clicks, Enter and form submits are cancelled, including an `asChild` child's own `onClick`, and the click doesn't bubble to parent handlers. A caller's `aria-disabled` gets the same treatment.
- The fill stays at resting, as in Figma.

**Colors.** `text-`, `border-` and `outline-` colors carry a `color:` type hint. Without it, `tailwind-merge` in `cn()` drops `text-sm` or the color.

**Checked against Figma (2026-11-13).** Fills, borders, focus rings and disabled text come from the Figma button sets. Notes:

- **Primary text** is the brand slot `--action-primary-text`: white on the blue default. The Figma file uses the same blue default, so it shows no product brand.
- **`destructive-soft` disabled** uses `--soft-negative-disabled` and `--soft-negative-disabled-text` (Global red alpha), from the Figma Soft Negative Disabled state.

### `vois-input` and `vois-select`

`vois/input/input.tsx` and `vois/select/select.tsx` are shadcn's Input and Select (Radix) on Vois tokens. Both take `size`:

| `size` | Height | Use |
|---|---|---|
| `default` | `--size-field-web` (36) | web |
| `native` | `--size-field-native` (48) | iOS and Android |
| `compact` | `--size-field-compact` (32) | only an inline field nested in a table or a dense row |

**States, from the Figma Input Field and Dropdown Field:**

| State | Fill | Border | Text |
|---|---|---|---|
| Empty | `--input-resting`, a soft gray | `--input-border` | placeholder `--text-state-instruction` |
| Hover | `--input-hover` | `--border-state-hover` | |
| In use (focus, or an open Select) | `--input-focus`, white | `--border-state-active`, still 1px. A 2px `--border-state-focus` ring sits 2px outside it (an outline, so the size and corners never change; the browser draws it at the control's radius plus the offset) | |
| Filled, not in use | `--input-active`, white | `--input-border` | `--text-primary` |
| Error (`aria-invalid`) | `--input-negative` | `--border-negative` | `--text-negative` |
| Disabled | `--input-disabled` | `--border-state-disabled` | `--text-state-disabled` |
| Prefill (`prefill`) | `--input-prefill` | `--border-info` | |

**Read-only** shows the value as plain text, as in Figma.

**When two states apply**, the first in this list wins: disabled, read-only, focus (or an open Select), error, prefill, hover, filled. So it is either error or focus, never both: a field with an error looks like any other field while you use it, and turns red again when focus leaves. Its message and `aria-invalid` stay. A disabled field never shows hover. The Select trigger imports the same classes from the Input (`fieldClasses`), so install `vois-input` with `vois-select`.

**Contextual boundaries.** Standalone inputs use the shared `--border-interactive` functional edge (Gray-6 light, Gray-5 dark). A softer `--border-subtle` edge is an explicit contextual treatment only when independent essential visual cues are verified at rest; a label alone is not proof. More contrast strengthens the light functional edge to Gray-7.

**Filled** is read from the placeholder: CSS can only tell that a text field has a value when its placeholder is not showing. So the Input, the Textarea and `InputGroupInput` set a blank placeholder when you give none. A date, time or file input has no placeholder and keeps the soft gray fill. Controls that always have a value (`vois-number-field`, `ColorField`, `vois-swatch-picker`) keep it too, as in Figma.

**The Select list** follows the Figma Dropdown Menu:
- `--bg-surface`, a `--border-pretty` border, `--radius-small-container` and `--shadow-medium`.
- Items are 40 tall with 14px text. A long label wraps and the row grows.
- Hover and keyboard highlight use `--select-hover`, on the selected item too, so focus always shows. The selected item uses `--select-soft-active` with `--text-accent` and a check mark, and keeps the accent text and check mark while highlighted.
- A disabled trigger dims its chevron to `--icon-state-disabled`.
- It opens 4 below the field, or 4 above when there is no room, and fades and grows from the edge nearest the field in `--motion-duration-fast`. It fades out in `--motion-duration-instant`. Under reduced motion, and with `position="item-aligned"`, it only fades.

**Not covered here:**
- The list sits on the `--z-dropdown` layer (1400).
- The field's label, description and helper text are separate: use your form layout.

### `vois-specialized-inputs`

Install with `vois-input`. The item exports `EmailInput`, `PhoneInput`, `UrlInput`, `UsZipCodeInput`, and `PersonNameInput`. Each passes ordinary Input props through and sets the native type, keyboard, and autofill defaults from `vois-fields/data/field-types.json`. US ZIP codes stay strings, including leading zeros.

Place these inputs inside `FieldControl` with a visible `FieldLabel`. The calling form owns blur and submit validation, locale-dependent formatting, and conversion from the displayed value to the stored value.

### `vois-checkbox` and `vois-switch`

`vois/checkbox/checkbox.tsx` and `vois/switch/switch.tsx` are shadcn's Checkbox and Switch (Radix) on Vois tokens, from the Figma Selectors page.

**Which one:** a Switch for a setting that takes effect at once, a Checkbox for a choice that a form submits later (`vois-components` `JOB-BINARY-PREFERENCE`).

| | Checkbox | Switch |
|---|---|---|
| Size | 24 box, 2px inside border; 18 (`compact`) when it is nested | `default` 32 x 20, knob 14; `native` 52 x 32, knob 28 |
| Off | `--control-border` border | `--switch-off` track with a 1px `--switch-outline` edge |
| On | `--control-on`, mark `--control-oncolor` (also indeterminate) | `--switch-on` track, `--switch-oncolor` knob |
| Disabled | `--control-disabled`, mark `--icon-state-disabled` | `--switch-disabled`, knob `--icon-state-disabled` |
| Focus | 2px `--control-focus` (the same color as `--border-state-focus`), 2px out | 2px `--border-state-focus`, 2px out |
| Error, empty or off | its own 2px border in `--border-negative` | its own 1px edge in `--border-negative` |
| Error, checked or on | a 2px `--border-negative` ring, 2px out | the same |
| Error and keyboard focus | the focus ring only. The red comes back when focus leaves | the same |
| Other | `variant="aux"` for a strong background | The knob slides in `--motion-duration-fast` |

**A nested checkbox is 18.** On its own, as a field in a form, a Checkbox is 24. Inside another component it is 18 (`DS-COMPONENT-010`). With no `size` it finds out itself inside a table, a grid, a menu or a list of options, hand-written ones too. ChoiceList, ChoiceCard and the questionnaire's ChoiceGroup set it, and their radios are 18 to match. In a row, card or list item of your own, pass `size="compact"`. `size` always wins.

Both have a hit area of at least `--hit-area-min`, and disabled wins over on. Labels are separate, as in shadcn: pair each one with a `<label>`.

Space toggles the Switch, and Enter never does. As in a native checkbox, Enter submits the form the Switch is in, the way the browser does it: through the first submit button, nothing if that button is disabled, and with no submit button only when the form has at most one text field.

**Contrast.** Unchecked checkbox and radio, off Switch and standalone input edges alias `--border-interactive`: Gray-6 (#858585) light and Gray-5 dark. Essential boundary contrast must be at least 3:1 on actual adjacent composited colors; token tests check the standard surfaces. The retired `--gray-5-5` is a compatibility alias only.

### `vois-radio-group`

`vois/radio-group/radio-group.tsx` is shadcn's RadioGroup (Radix) on Vois tokens, from the Figma Radio set. Use it for one choice among a few options in a form, never buttons with `role="radio"` (`vois-components` `LOOKALIKE-003`).

| State | Look |
|---|---|
| Unselected | a 22 circle with a 3px `--control-border` ring |
| Selected | the ring grows to 8px in `--control-on`, leaving a 6px hole |
| Disabled | `--control-disabled`, as a ring or a disc. Disabled wins over selected |
| Focus | a 2px `--border-state-focus` ring, 2px out |
| Error, unselected | its own 3px ring in `--border-negative` |
| Error, selected | a 2px `--border-negative` ring, 2px out |
| Error and keyboard focus | the focus ring only. The red comes back when focus leaves |
| `variant="aux"` | `--control-aux`, for a strong background |

The group spaces items by `--space-v-between-items`. Pair each item with a `<label>`.

### `vois-tabs`

`vois/tabs/tabs.tsx` is shadcn's Tabs (Radix) on Vois tokens. `TabsList` takes `variant` and `size`, and each trigger follows the list.

| | `pill` (default) | `underline` |
|---|---|---|
| From Figma | the Tab set | the Tab Nav set |
| Height | `size="default"` 28, `size="lg"` 40 | 48, with a 32 tall label box |
| Resting | `--tab-resting`, `--border-interactive` border | `--text-subtle` |
| Hover | `--tab-hover`, `--border-state-hover` | `--text-primary`, a 1px `--border-state-hover` edge |
| Active | `--tab-selected`, `--text-auxiliary` | `--text-primary`, a 2px `--border-accent` edge |
| Disabled | `--tab-disabled`, `--text-state-disabled` | `--text-state-disabled`, a 1px `--border-state-disabled` edge |
| Focus | 2px `--border-state-focus`, 2px out | 2px `--border-state-focus` around the label box |

Disabled wins over active. In Figma, the Tabs set (Selectors page, `8084:6370`) has Underline and Pill variants with a panel `Content` slot (code: `TabsContent`). Keep tabs visible all at once: for more than 5 or 6, use a Select (`vois-components` `JOB-SWITCH-VIEWS`).

The trigger and the panel do not lean on a host's reset. The trigger sets its own box sizing, border, background, padding and font inheritance, so it does not show the browser's button look in an app that does not ship Tailwind's Preflight, and a panel with the `hidden` attribute stays hidden even if a host rule gives panels a display. `npm run tabs:test` checks both with Preflight cut out of the stylesheet.

### `vois-textarea` and `vois-field`

`vois/textarea/textarea.tsx` is shadcn's Textarea on the Vois Input's box (`fieldClasses`), so the two can't drift. Same state order as the Input: disabled, read-only, focus, error, prefill, hover. Text is 16/24. `size="default"` pads like the Input (12 across, 8 down) so text lines up in one form, and `size="native"` pads 16 on every side, as in the Figma Text Box.

It grows with the text (`DS-LAYOUT-FIELD-001` to `004`): `field-sizing: content` inside `@supports`, with a minimum of 3 lines and a maximum of 12, then it scrolls inside. Change the limits with a class such as `[--textarea-max-lines:8]`. Browsers without `field-sizing` get `rows` (3 unless given) and a vertical resize handle.

`vois/field/field.tsx` carries shadcn's Field parts (`Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldSet`, `FieldLegend`, `FieldContent`, `FieldTitle`) and one addition, `FieldControl`.

- **Wiring.** `FieldControl` sets the id, `aria-describedby` (descriptions first, then the error), `aria-invalid` and `aria-required` on its one child. `useFieldControl()` gives the same values to a control that can't take props through a child.
- **Label options.** Set `description` to place help directly under the label, `tooltip={{ label, content }}` for a trailing help icon, and `trailing` for a status badge or an action such as a password-reset link. Both the icon and the slot are separate from the native label. Install `vois-tooltip` with `vois-field`. The field-label help icon has a 24 × 24 px hit area as a scoped exception to `DS-A11Y-001`. The Input preview’s size samples use accessible names without visible labels as a preview-only exception.
- **Type.** Label 14/20 medium `--text-secondary`, description right under it in `--text-state-resting` (4.5:1 or more), helper text 12/16 `--text-hint`, error 12/16 `--text-negative`.
- **Required.** The Figma asterisk, hidden from screen readers, who get `aria-required`. There is no "optional" marker, because Figma has none.
- **Error.** `role="alert"`, rendered only while there is something to say, so it is read once when it appears.
- **Figma.** The Field set (Inputs page, `8083:12252`) has `Status` (Default, Error), a `Control` slot (default: a field box) and a `Message` text property, around the Input Label. Drop an Input, Select or Textarea into `Control`. In code, that child goes inside `FieldControl`.

**Error shake.** `Field` takes an optional `errorMotionEvent` number. Each time it changes, the control (or the `InputGroup` around it, which owns the visible border) shakes once, with the keyframes, `--motion-duration-shake`, `--motion-distance-shake` and `--motion-ease-emphasized` of `DS-ANIMATION-010`. Bump it for a rejected submit or a server rejection, for the first invalid field only (which should also take focus), whether the submit came from a pointer or the keyboard. Field cannot tell a rejected submit from anything else, so never bump it while the user types, on blur, on first render or for a network failure. The field must be invalid when the number changes: through `invalid`, or through a `FieldError` that shows in that same update (the shake waits for it for the rest of the same task, and no longer). Reduced motion, a disabled or read-only control and a missing or unreadable shake token mean no shake, and typing cancels one that is running. `npm run field:test` drives all of this in a real browser.

### `vois-input-group`

`vois/input-group/input-group.tsx` is shadcn's InputGroup (`InputGroup`, `InputGroupAddon`, `InputGroupInput`, `InputGroupButton`, `InputGroupText`) on the Vois Input, from the Figma Search, Email, Password, URL and Input Field with Button sets. It imports `fieldClasses`, so install `vois-input` with it. `size` gives 36, 48 or 32, as the Input does.

The states sit on the inner input, so the box reads them with `:has()`: disabled, then focus, then error, then prefill, then hover. A focused button inside draws its own 2px ring and the box does not light up.

| Part | Use |
|---|---|
| `InputGroupAddon align="inline-start"` or `"inline-end"` | 20px icons, text or buttons. Icons are `--icon-state-resting`, `--icon-primary` on hover, focus and prefill, `--icon-negative` on error without focus |
| `InputGroupButton` | `size="icon-xs"`, `"icon-sm"` or `"xs"` for clear and copy; `size="segment"` is the Figma Inline Input Button, full height with a 1px divider |
| `InputGroupText segment` | the "https://" prefix in `--text-state-resting`, with a divider on its right |
| `InputGroupPasswordToggle` | a real button; its name flips between "Show password" and "Hide password" (no `aria-pressed`, so a screen reader does not read both) |
| `InputGroup shape="pill"` | the Search Field, `--shape-pill` |

Icon-only buttons need an `aria-label`. Inside a `vois-field`, `FieldControl` would label the group's `div`, not the input: put `useFieldControl()` on `InputGroupInput` instead. Not covered: read-only, shadcn's block aligns and `InputGroupTextarea`. A click on an addon does not focus the input (`LOOKALIKE-005`).

### `vois-avatar`

`vois/avatar/avatar.tsx` is shadcn's Avatar (Radix) with `Avatar`, `AvatarImage` and `AvatarFallback`, from the Figma Avatar set.

| `size` | Box | Initials |
|---|---|---|
| `xs` | `--size-avatar-x-small` (24) | 12/16 medium |
| `sm` | `--size-avatar-small` (28) | 14/20 semibold |
| `md` (default) | `--size-avatar-medium` (40) | 16/24 semibold |
| `lg` | `--size-avatar-large` (56) | 20/28 semibold |
| `xl` | `--size-avatar-x-large` (72) | 24/32 semibold |

`--shape-circle`, with a 2px `--border-overlap` ring outside the box so stacked avatars stay apart. `AvatarFallback` takes `variant`: `initials` (`--avatar-initials` fill, `--text-secondary`, 4.5:1 or more), `generic` (`--avatar-generic` fill and a person glyph in `--icon-subtle`, 3:1 or more) and `invite` (`--avatar-invite` fill, Goldie-3 in light and a Goldie tint in dark, with a 1px `--avatar-invite-edge` inside edge, Goldie-10, 3:1 or more on the page). The fallback shows while the image loads and stays if it fails. `AvatarImage` needs `alt`. In Figma the Generic and Invited variants have a `Content` slot (code: the children of `AvatarFallback`). Not covered: groups, presence dots and pairs.

### `vois-avatar-upload`

`vois/avatar-upload/avatar-upload.tsx` is a field for setting your own picture or a workspace logo, from the Figma Upload Profile and Logo set. It uses `Avatar`, `AvatarImage` and `AvatarFallback` for the picture, `DropdownMenu` for the edit menu and `Spinner` while uploading.

| `size` | Box | Corner mark |
|---|---|---|
| `sm` (default) | `--size-48` | `--size-16` |
| `md` | `--size-64` | `--size-20` |
| `lg` | 88 (`--size-48` + `--size-40`) | `--size-24` |

`shape="profile"` is `--shape-circle` with the generic person glyph; `shape="workspace"` is a rounded square (`--radii-12` at `sm`, `--radii-16` above) with a building glyph. Both have a 1px `--border-interactive` inside edge. Empty shows a green plus (`--base-positive`, 2px `--border-overlap` ring); filled shows a white ellipsis (`--icon-auxiliary`, 1px `--border-interactive` edge, `--shadow-base`). Hover and press: `--bg-overlay-dark` over the picture. Focus: the Vois focus ring.

```tsx
<AvatarUpload
  label="Profile picture"
  description="PNG, JPG or WebP, up to 2 MB"
  src={user.photoUrl}
  uploading={saving}
  error={uploadError}
  onFileSelect={(file) => upload(file)}
  onRemove={() => setPhoto(null)}
  onRestore={(previous) => setPhoto(previous)}
/>
```

- `onFileSelect` gets only a file that passed `accept` (default `image/png,image/jpeg,image/webp`) and `maxSize` (default 2 MB). A rejected file shows its reason under the label, is announced, and goes to `onFileReject`. Check the file on the server too.
- `onRemove` adds Remove current picture to the edit menu. `removeAction="corner"` shows a top-right X instead, and the picture then opens the picker. `onRestore` adds Undo after a remove.
- `status` (`positive`, `warning`, `critical`) takes the bottom-right corner in place of the action mark, in `--base-positive`, `--base-notice` or `--base-negative`, with a check, an exclamation mark or a bar. Pass `statusLabel`; without it the console reports an error. The status mark and the corner X are not in the Figma set yet.
- The picture is a button named by a hidden verb and the `label` ("Upload Profile picture", "Edit Profile picture"); `hideLabel` hides the visible label only. The image inside has empty alt.
- Words: `messages` replaces any of the hidden verbs, menu items, status messages and errors.
- Not covered: drag and drop, cropping (the Figma Edit Image Modal), a percentage while uploading, more than one file.

### `vois-badge`

`vois/badge/badge.tsx` is shadcn's Badge on the Figma Labels and Status Labels. It keeps `variant` and `asChild`, and adds `color` and `size`.

| | `solid` | `soft` | `outline` |
|---|---|---|---|
| 16 hues | `--label-solid-<hue>` with Figma's on-solid text | `--label-soft-<hue>`, `--label-text-<hue>` | a 1px `--label-outline-<hue>` edge |
| statuses | `--base-<status>`, `--label-solid-blue` for info, `--icon-accent` for accent | `--label-<status>`, `--text-<status>` | a 1px `--border-<status>` edge |

`color` is one of 16 hues, or `info`, `positive`, `warning`, `negative`, `neutral`, `accent` or `aux`. shadcn's names still work: `default` is solid accent, `secondary` is soft gray, `destructive` is soft negative, `outline` is outline gray. `size="default"` is 20 tall (12/16 medium) and `size="lg"` is 24 tall (14/20 semibold). `--shape-pill`. As a link or button (`asChild`) it gets hover, pressed, focus and disabled looks, with a hit area of at least `--hit-area-min`. All 23 solid colors reach 4.5:1 in both modes. The Figma "Good" status is left out: its label token has no code syntax. In Figma, Labels has a swappable leading icon (off by default) and Status Labels a swappable trailing icon.

### `vois-tooltip`

`vois/tooltip/tooltip.tsx` is shadcn's Tooltip (Radix) with `TooltipProvider`, `Tooltip`, `TooltipTrigger` and `TooltipContent`, from the Figma Tooltip. `--bg-always-dark` with a 1px `--border-on-light` edge, 8 by 12 padding, 12/16 medium `--text-on-dark`, `--shape-subtle`, `--shadow-large`, `--z-overlay`, at most 216 wide, no arrow. On hover it opens after 400ms, so moving across a toolbar does not flash every tooltip, and keyboard focus opens it at once. Once one closes, the next opens at once for 300ms (Radix's `skipDelayDuration`). A `TooltipProvider` around the page sets the timing for every tooltip inside it. A `Tooltip` with no Vois `TooltipProvider` above makes its own, as shadcn's does. `delayDuration` on one `Tooltip` changes just that one. It opens on hover and keyboard focus and closes on Escape, blur or leave. Radix keeps it inside the viewport. The fade uses `--motion-duration-fast` in and `--motion-duration-instant` out. Under reduced motion it does not grow and only fades, on the same tokens. The keyframes ship as a React 19 `<style href precedence>`. Use it only for short, passive text (`JOB-CONTEXTUAL-INFO`), never for something a user must read, and never `title=` (`LOOKALIKE-011`).

### `vois-segmented-control`

`vois/segmented-control/segmented-control.tsx` is shadcn's ToggleGroup fixed to one choice (no `type` prop, always `single`), from the Figma Segments set. It exports `SegmentedControl` and `SegmentedControlItem`, the names `vois-components` uses. It no longer exports `ToggleGroup` or `ToggleGroupItem`: those names are `vois-toggle-group`'s.

A 32 tall track (`--segment-inactive`, `--shape-subtle`). The active segment is a 28 tall indicator (`--segment-active`, 1px `--border-subtle`, `--shadow-base`). Inactive labels use `--text-state-resting`, active labels `--text-on-light`. Focus is a 2px `--segment-focus-ring`, on the indicator when active and inside the cell (over `--segment-focus-inactive`) when not. Every item uses the active padding, so the control does not change width when the choice moves. One tab stop, arrow keys move, and the chosen item cannot be cleared. A pointer press slides the chosen fill to the new item on `--motion-duration-fast` (`vois-components` `motion-morphs.md`, Directional transition); a keyboard choice, a value the app sets and reduced motion swap it in place. Use it for 2 to 5 short views or modes (`vois-components` `JOB-SWITCH-VIEWS`). `treatment` sets the active edge: `subtle` (the default), `defined` (`--border-interactive`) or `strong` (`--border-aux`). In light the default edge is 1.6:1 against the white fill, so pass `defined`, 3.7:1, where the choice must stand out by itself. A person who asks for more contrast gets `--border-aux`.

### `vois-toggle-group`

`vois/toggle-group/toggle-group.tsx` is shadcn's ToggleGroup (Radix) with `ToggleGroup` and `ToggleGroupItem`, from the Figma Toggle Group Button set (`3488:2898`). `type="single"` or `type="multiple"` is up to the caller. For exactly one choice that always stays on, use `vois-segmented-control`.

Joined outline buttons: 12 by 8 padding around a 16 glyph (40 by 32 icon-only), `--shape-subtle` outer corners, and one shared 1px `--border-interactive` line between items. The fills are `--toggle-group-unselected`, `-hover`, `-selected` and `-disabled`, and the glyph is `--icon-state-resting`, then `--icon-primary` when hovered, focused or on, then `--icon-state-disabled`. Focus is a 2px `--border-state-focus` ring drawn inside the edge, over `--select-resting` (or `--select-pressed` when on). One tab stop, arrow keys move and skip disabled items. An icon-only item needs an `aria-label`. Horizontal only: Figma has no vertical set. Each item is `--hit-area-min` (44) tall to the pointer, and 48 (`--hit-area-coarse`) on a coarse pointer. The items touch, so the area does not grow sideways, and an icon-only item stays 40 wide.

The four `--toggle-group-*` fills are not in the Figma export yet, so they come from `source/figma-pending.json` (light values are the exact Figma values, dark values are a first pass). `FIGMA-TODO.md` says what to create.

### `vois-stepper`

`vois/stepper/stepper.tsx` is the step indicator `vois-components` `references/stepper.md` specifies, for `JOB-MULTISTEP-GUIDE`: a `nav` with an ordered list, for 2 to 5 steps. It shows where the user is. Back and Next buttons in the form move between steps. Exports `Stepper`, `StepperItem` and `StepStatus`.

| Step | Marker (32) |
|---|---|
| current | `--base-positive` fill, the number, `aria-current="step"` |
| complete | `--base-positive` fill and a check |
| upcoming | no fill, a 2px `--control-border` ring, the number |
| error | a 2px `--icon-negative` ring and an alert mark |

Marks use `--label-on-solid-text-on-dark`, because Figma's white is under 3:1 on dark mode's light green. Connectors are 2px, `--border-state-focus` after a complete step and `--border-subtle` otherwise. Each state also has hidden text ("Completed", "Needs attention"). `orientation` is horizontal or vertical. Below the `sm` breakpoint the horizontal labels hide (screen readers still read them) and one line reads "Step N of M: Name". A complete step with `onSelect` is a button that goes back to that step. Put the `StepperItem` elements directly inside `Stepper`: a Fragment or wrapper component hides them from the step count. A step has one status, so an error step is not also `current` and carries no `aria-current`.

### `vois-choice-list` and `vois-choice-card`

`vois/choice-list/choice-list.tsx` is a list of full-width rows, each a radio or a checkbox with a label, from the Figma Radio Select and Checkbox Select sets. It composes `vois-radio-group` and `vois-checkbox`. Exports `ChoiceRadioGroup`, `ChoiceCheckboxGroup` and `ChoiceListItem`. Rows are at least 56 tall (`--radius-buttons-and-controls`), and the whole row is the click target, because it is a `<label>`.

| State | Row |
|---|---|
| resting | `--select-resting`, label `--text-state-resting` |
| hover and pressed | `--select-hover` and `--select-pressed`, label `--text-state-hover` |
| checked | `--select-soft-active` with a 2px `--border-accent` edge |
| `invalid` on the group | `--select-negative`, label `--text-negative`, control edge `--border-negative`, selected radio `--icon-negative`. The row whose control has keyboard focus shows its normal look |
| disabled | no fill, `--text-state-disabled` |
| `variant="aux"` | hover and checked fill `--select-aux`, text `--text-auxiliary`, control `--control-oncolor` |

Descriptions are 12/16 `--text-state-resting` (`--text-auxiliary` on aux rows), 4.5:1 or more. Disabled wins over negative, then checked, pressed, hover and resting.

`vois/choice-card/choice-card.tsx` exports `ChoiceCardItem`, a card with a label, a description and a radio or checkbox on the right, from the Figma Radio Card and Checkbox Card sets. It uses the groups from `vois-choice-list`, so install the two together. `--bg-surface` with `--shadow-base`, `--radius-selectors`, a 1px `--border-interactive` edge, 1px `--border-state-hover` and a step up to `--shadow-small` on hover (resting card only; pressed, the edge stays and the shadow goes, as in the Card), 2px `--border-state-active` when checked, and 2px `--border-state-focus` when the control has keyboard focus. Label 16/24 semibold, description 14/20 `--text-state-resting`. Children show under the label row and must not be interactive. In Figma, the Radio Card and Checkbox Card sets have a `Body` slot there, off by default (turn on `Show content` in an instance).

### `vois-card`

`vois/card/card.tsx` is shadcn's Card with `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter`, from the Figma Card set. It adds `disabled` on `Card`, and `CardLink`. A card with a `CardLink` inside is the linked card: it shows the hover and pressed looks by itself. `interactive` is ignored (it used to turn those looks on, and on its own it made a card look clickable with nothing to click). Remove it from your code.

The surface is `--bg-surface`, `--shape-rounded` corners, 16 padding and 16 between sections, a 1px inner edge (`--border-pretty` for static cards and `--border-interactive` for linked cards), and `--shadow-base`. The title is 16/24 semibold `--text-primary`. The description, content and footer are 14/20 regular `--text-secondary` (4.5:1 or more).

| State (linked card) | Look |
|---|---|
| resting | the surface above, with a pointer cursor |
| hover | `--border-state-hover` edge and `--shadow-small` |
| pressed | `--border-state-hover` edge, no shadow |
| focus (the `CardLink` has keyboard focus) | a 2px `--border-state-focus` edge inside, with `--shadow-base` |
| `disabled` | `--border-state-disabled` edge, no shadow, `--text-state-disabled` text, the link is `aria-disabled` and out of the tab order |

A static card (no `CardLink`) does nothing on hover. Disabled wins over focus, then pressed, hover and resting.

For a card that is itself the action (`vois-components` `JOB-CONTAIN-CONTENT`), put one `CardLink` in it, usually around the title. Its `::after` layer covers the whole card, so a screen reader reads one link named by the title, not a link around a block of text. `asChild` wraps a router `Link` or a `<button>`. `CardAction` sits above that layer, so a menu or button in it works on its own. In Figma, the Card's `Action`, `Content` and `Footer` are slots and `Title` and `Description` are text properties, which map to `CardAction`, `CardContent`, `CardFooter`, `CardTitle` and `CardDescription`. Anything else clickable inside the card needs `relative z-10`. The card draws the focus ring (the link hides its own outline), so the ring is the card's edge. On a disabled card the link loses its `href` (so "open in a new tab" does nothing), and with `asChild` the child gets the real `disabled` attribute.

### `vois-accordion`

`vois/accordion/accordion.tsx` is shadcn's Accordion (Radix) with `Accordion`, `AccordionItem`, `AccordionTrigger` and `AccordionContent`, from the Figma Accordian set (`4508:6933`, four variants: closed or open, resting or hover). Each item is its own card: `--bg-default` at rest and `--bg-subtle` on hover (the whole item, open or closed), `--shape-rounded` corners, 24 padding (`--space-padding-large`) and 16 between the header and the content. The title is 20/28 semibold `--text-primary` and the content is 16/24 `--text-subtle`. A 24 icon ends the header: a plus when closed and a close (X) when open. The icon is decorative; Radix sets `aria-expanded` on the header.

The content opens and closes by height in `--motion-duration-base`. Under reduced motion the height changes at once and the content fades in (`--motion-duration-fast`) and out (`--motion-duration-instant`). Tab reaches each header, Enter or Space toggles it, and Up, Down, Home and End move between headers. `type` can be left out: it defaults to `"single"`, one item open at a time, and `collapsible` defaults to true, so pressing the open heading closes it (`collapsible={false}` keeps one always open). `type="multiple"` lets several be open. Disabled headings leave the tab order, as Radix does. Use it for short related answers the reader scans and opens one by one, such as a FAQ. For one block of optional detail use `vois-collapsible`, and for panels the reader switches between use `vois-tabs`. Do not hide content people must read to finish the task.

Not in Figma, so chosen here: the gap between items (`--space-v-between-items`, Figma draws each item alone), and the disabled look (`--text-state-disabled` and a not-allowed cursor).

### `vois-hover-card`

`vois/hover-card/hover-card.tsx` is shadcn's HoverCard (Radix) with `HoverCard`, `HoverCardTrigger` and `HoverCardContent`, from the Figma Popover set (the same surface). `--bg-surface` with a 1px `--border-pretty` edge, `--shape-rounded` corners, `--shadow-small`, 16 padding, 320 wide, `--z-overlay`. A 20 by 10 tail points at the trigger (`arrow={false}` removes it). Its fill covers the card's edge at the join and only the two slanted sides are stroked, so the join has no line.

It opens when the pointer rests on the trigger (700ms) or the trigger gets keyboard focus, and closes after the pointer leaves (300ms), on blur, or on Escape. Radix keeps it 8px inside the viewport and never wider than the space left. The fade uses `--motion-duration-fast` in and `--motion-duration-instant` out. Under reduced motion it does not grow and only fades, on the same tokens. The keyframes ship as a React 19 `<style href precedence>`. In Figma the Popover's `Content` is a slot (code: `HoverCardContent`). Body text is 14/20 `--text-secondary`; put a 16/24 semibold `--text-primary` title first if there is one. Use it for a passive preview of a linked thing (`JOB-CONTEXTUAL-INFO`). Touch devices never see it, so everything in it must also be on the page the trigger leads to. For content the user must read or act on, use a Popover, which opens on click.

### `vois-popover`

`vois/popover/popover.tsx` is shadcn's Popover (Radix) with `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverClose` and `PopoverContent`, on the same Figma Popover surface as `vois-hover-card` (Indicators page, `5938:11483`): `--elevation-surface-popup` with a 1px `--border-pretty` edge, `--shape-rounded` corners, `--shadow-small`, 16 padding, 320 wide, `--z-overlay`, and a 20 by 10 tail (`arrow={false}` removes it).

A click or Enter or Space on the trigger opens it. Escape, a press outside or focus leaving closes it. Focus moves into the content when it opens and returns to the trigger when it closes, so it can hold a field or a button. The page behind it stays usable: it is not a modal. Give it a title or an `aria-label` on `PopoverContent`, so a screen reader can name it. The fade uses `--motion-duration-fast` in and `--motion-duration-instant` out. Under reduced motion it does not grow and only fades, on the same tokens. Use it for exactly one field or one short choice next to the item it changes (`vois-components` `JOB-OVERLAY-INTERACTION`, "Focused overlay, exactly one field anchored to a row/item"). For a task with several fields use a Sheet or a Dialog. For a passive preview on hover use `vois-hover-card`.

### `vois-panel`

`vois/panel/panel.tsx` is the persistent secondary pane that `vois-components` `JOB-SECONDARY-CONTENT` picks (an inspector, a properties pane), from the Figma Panel set. shadcn has no Panel. Parts: `Panel`, `PanelHeader`, `PanelTitle`, `PanelDescription`, `PanelContent`, `PanelFooter`.

- **Panel.** An `<aside>` (a complementary landmark, so give it an `aria-label`), `--bg-surface`, full height, with one 1px `--border-pretty` edge on the side that faces the main area. `side="right"` (default) puts the edge on its left and `side="left"` on its right. `width` is `"min"` (`--panel-push-min`, 280), `"default"` (`--panel-push-default`, 320) or `"max"` (`--panel-push-max`, 400), and it does not shrink in a flex row.
- **Header and footer.** 16 padding, with a 1px `--border-pretty` line under the header and above the footer. The footer aligns its actions to the end, spaced by `--space-h-between-actions`.
- **Type.** `PanelTitle` is an `h2`, 16/24 semibold `--text-primary`. `PanelDescription` and the content are 14/20 regular `--text-secondary`.
- **Content.** 16 padding, takes the free height and scrolls inside. A scroll area needs a way in for a keyboard: if the content has no focusable item, pass `tabIndex={0}`, and it shows a 2px inset `--border-state-focus` ring.

In Figma the Panel's `Action` (header), `Content` and `Footer` are slots, and `Title` and `Description` are text properties. A pane the user opens with a click is a Sheet, and one that holds app navigation is a Sidebar. Neither is in the registry yet.

### `vois-button-group`

`vois/button-group/button-group.tsx` is shadcn's ButtonGroup with `ButtonGroup`, `ButtonGroupText` and `ButtonGroupSeparator`, from the Figma Button Group set. Put Vois Buttons (variant `outline` or `secondary`) inside. The group does not restyle their colors, which already match the Figma hover, pressed and disabled states. For independent icon actions use `layout="spaced"` with same-size IconButtons of one standard variant (`ghost`, `soft`, `outline`); this preserves the DS-ICON-004 gaps and external focus ring. Use SegmentedControl or ToggleGroup for persistent selection.

- **Joined edges.** The first Button keeps its left corners and the last its right corners (`--radius-buttons-and-controls`, 6). Every corner between two is square. Each Button keeps its 1px border and overlaps the one before by 1px, so a shared edge is one line. Figma draws only three positions (Left, Middle, Right); this works for any number.
- **Focus.** The ring moves inside the Button (2px, `-2px` offset), as in Figma, and the focused Button sits above its neighbors.
- **Vertical.** `orientation="vertical"` stacks the group and joins the top and bottom edges.
- **Text and separator.** `ButtonGroupText` is a label segment (`--bg-subtle`, `--border-interactive` edge, 16/24 medium `--text-secondary`). `ButtonGroupSeparator` is a 1px `--border-interactive` line.

Use it for a few related actions that read as one control. For a choice of one view, use the SegmentedControl.

### `vois-collapsible`

`vois/collapsible/collapsible.tsx` is shadcn's Collapsible (Radix) with `Collapsible`, `CollapsibleTrigger` and `CollapsibleContent`. It has no look of its own: the trigger is whatever you pass, so it takes the Vois focus ring from that component. The Vois part is the motion. The content opens and closes by height in `--motion-duration-base` with `--motion-ease-standard`, and under reduced motion the height changes at once and the content fades in and out instead. Do not pass your own `id` to `CollapsibleContent`: Radix points the trigger's `aria-controls` at its own id.

### `vois-scroll-area`

`vois/scroll-area/scroll-area.tsx` is shadcn's ScrollArea (Radix) with `ScrollArea` and `ScrollBar`, from the new Figma Scrollbar set (Selectors page, `8086:3446`). A 16 wide transparent track and an 8 wide capsule thumb, 4 on each side. The thumb is `--border-interactive` at rest (3:1 or more on the page and cards) and `--border-state-hover` on hover and while dragging. The viewport shows a 2px inset `--border-state-focus` ring when the keyboard focuses it. Use `type="always"` where the scrollbar is the only sign that there is more.

### `vois-dropdown-menu`

`vois/dropdown-menu/dropdown-menu.tsx` is shadcn's DropdownMenu (Radix) with all its parts, from the Figma Dropdown Menu and Menu Item sets. It is the same list as the Select.

| Part | Look |
|---|---|
| Content | `--bg-surface`, 1px `--border-pretty`, `--shape-rounded`, `--shadow-medium`, 8 padding, `--z-dropdown`, a motion-token fade |
| Item | 40 tall (`size="sm"` 32), 12 left and 8 right padding, 14/20, `--select-resting` and `--text-state-resting` |
| Highlighted | `--select-hover` (pointer or arrow keys). Keyboard focus adds a 2px inside `--border-state-focus` ring |
| Checked (checkbox and radio) | `--select-soft-active`, `--text-accent`, a check or a dot |
| `variant="destructive"` | `--text-negative`, `--select-negative` when highlighted (the Figma Error state) |
| Disabled | no fill, `--text-state-disabled`, skipped by the arrow keys (as in every Vois component with disabled items) |
| Label, shortcut | 14/20 semibold and 12/16 medium, both `--text-hint` |
| Separator | 1px `--border-pretty`, inset 24, 12 above and below |

Figma binds the label and shortcut to `--text-state-instruction`, which was gray-6 (under 4.5:1) until the change in `source/figma-pending.json`, so the code uses `--text-hint`, which always reached 4.5:1. The Figma Solid Active and Aux item states are not built. For choosing a value for a field, use the Select.

Arrow keys wrap from the last item to the first, in the menu and every submenu (`loop` is on by default; pass `loop={false}` to stop at the ends). Checkbox and radio items keep the menu open when chosen, so several settings can be changed in one visit; pass `closeOnSelect` on an item that should close it. Plain items close the menu.

Submenus use `vois-safe-polygon`, as the Menubar does. An item or submenu trigger the pointer crosses on its way to the open submenu is held back; a pointer that turns away picks the item at once, and one that stops inside the shape picks it after 50 ms. Radix's own 300 ms shape stays on; the release focuses the item itself, so that shape does not delay it. Escape inside a submenu closes only that submenu and puts focus on its trigger; a second Escape closes the menu (Radix closes everything on the first). `DropdownMenuSub` is controlled inside for this and still takes `open`, `defaultOpen` and `onOpenChange`. `npm run dropdown-menu:test` drives both in a real browser.

### `vois-dialog`

`vois/dialog/dialog.tsx` is shadcn's Dialog (Radix) with `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogClose`, `DialogHeader`, `DialogBody`, `DialogFooter`, `DialogTitle` and `DialogDescription`, from the Figma Dialog frames (`8305:27515`). Install `vois-button` with it.

A card 360 to 480 wide (`--width-dialog-sm-min`, `--width-dialog-sm`; never wider than the screen minus 16 each side), or `--width-dialog-lg` (640, a full page below 768) with `size="lg"` for a textarea or a short list (vois-patterns `PATH-D-SIZE`): `--elevation-surface-raised`, `--shape-rounded` (Figma binds the 12 radius), `--shadow-large`, centered on `--z-modal` over a `--bg-overlay-dark` scrim. The header has 16 top and left, 12 right and 8 bottom padding, a 20/28 semibold title and a 14/20 `--text-subtle` description. `DialogBody` holds the content: 16/24 text, 16 at the sides and 12 above and below. The close button is a 36 by 36 ghost icon Button, 16 from the top and 12 from the right (`showCloseButton={false}` removes it). The footer has 16 padding all round, aligns actions to the end, 16 apart, and wraps. The scrim and the card fade in `--motion-duration-fast`, and under reduced motion the card does not grow: both only fade. Radix traps and returns focus, closes on Escape and makes the page behind inert. Do not pass your own `id` to `DialogTitle` or `DialogDescription`: Radix points `aria-labelledby` and `aria-describedby` at its own ids. A destructive confirmation is an AlertDialog (`vois-alert-dialog`).

### `vois-alert-dialog`

`vois/alert-dialog/alert-dialog.tsx` is shadcn's AlertDialog (Radix) with `AlertDialog`, `AlertDialogTrigger`, `AlertDialogPortal`, `AlertDialogOverlay`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogFooter`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction` and `AlertDialogCancel`. It uses the Dialog frames, following the "Required" one (no close button). Install `vois-button` with it.

The card is 360 to 480 wide, `--elevation-surface-raised`, `--shape-rounded`, `--shadow-large`, on `--z-modal` over a `--bg-overlay-dark` scrim. The header holds the 20/28 title (16 top and left, 12 right, 8 bottom). `AlertDialogDescription` is the message, 16/24, with 16 side and 12 vertical padding, so put it after the header and not inside it. The footer has 16 padding all round and wraps. It has no close button and no size prop. The role is `alertdialog`, and a press on the scrim does nothing, so the person must pick Cancel, the Action or Escape. Radix focuses Cancel when it opens, which is the safe answer, not the first one in the footer order. Action is a default Button, Cancel is a secondary Button, and both take `variant` so a delete can pass `variant="destructive-soft"` (what Figma draws) or `variant="destructive"`. Write the title as the question and the Action as the verb ("Delete project"), not "OK". Use a Dialog when the person can leave without answering.

### `vois-pagination`

`vois/pagination/pagination.tsx` is shadcn's Pagination with `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext` and `PaginationEllipsis`. It is plain markup: a `nav` with `aria-label="pagination"` around a list of links. It does not know your page count. You pass `isActive` to the current page, which sets `aria-current="page"`, and `disabled` to Previous on page 1 or Next on the last page. A disabled link gets `aria-disabled`, leaves the tab order and ignores the click. The ellipsis hides its dots from a screen reader and says "More pages" instead.

Number links are 32 by 32. Previous and Next are `h-7` with an icon. Each one takes a `--hit-area-min` (44) square to the pointer, and 48 (`--hit-area-coarse`) on a coarse pointer, where the gap grows from 12 to 16 so the areas meet and do not overlap. The active page fills with `--icon-accent` under `--label-on-solid-text-on-dark`, as the solid accent Badge does, hover uses `--action-icon-hover`, and the list wraps on a narrow screen. That is white on the accent in light (4.7:1) and dark text on a lighter step of it in dark (10:1).

### `vois-calendar`

`vois/calendar/calendar.tsx` wraps `react-day-picker` (exact version 10.0.2, a dependency) and exports `Calendar` and `CalendarDayButton`. It takes the library's props: `mode` (`single`, `multiple` or `range`), `selected`, `onSelect`, `disabled`, `showOutsideDays`. The library owns the keyboard model (arrow keys move by day, Page Up and Down by month) and the state data attributes. The styles read those attributes.

Figma draws 19 by 24 cells with 10px text. That fails `DS-A11Y-001`, so this item is sized up. Every date and both nav buttons are `--hit-area-min` (44) square with no gap, so hit areas do not overlap, and 48 (`--hit-area-coarse`) on a coarse pointer. The visible fill is a 36 square, the text is 14/20, and the card is 332 wide. Selected dates use the same pair as the active page: `--icon-accent` under `--label-on-solid-text-on-dark`. A date range has solid endpoints and a continuous `--select-soft-active` band across each week. Today has a 1px `--border-interactive` edge. The month caption opens a native month picker by default. Pass `captionLayout="label"` for a static caption or `captionLayout="dropdown"` for separate month and year pickers.

### `vois-safe-polygon`

`vois/safe-polygon/safe-polygon.ts` installs as `lib/safe-polygon.ts`. It is plain logic with no dependency, and `vois-menubar` and `vois-dropdown-menu` need it. It decides whether a pointer that moves toward an open popup should hold back the item it crosses.

- **The shape.** The hull of the pointer and all 4 corners of the popup, so a straight path to anywhere in the popup is inside it, on whichever side the popup opened. A triangle to the 2 nearest corners is not enough: a hover card that opens under a wide link has a straight path that leaves it.
- **Drawn again on each move.** The check uses the last pointer position, so a move that turns away is outside at once and the item responds at once.
- **A pointer that stops.** A still pointer sends no more events, so after `SAFE_POLYGON_SETTLE_MS` (50) the held item responds. Without this wait the item under a still pointer would never respond.
- **No close delay.** Nothing stays open because of a timer.
- **Bad input fails closed.** A missing, non-finite, empty or inverted rect holds nothing.

It exports `safePolygon`, `isInsidePolygon`, `isHeadingTo` and `createSafePolygon`, whose controller has `enter`, `move`, `leave`, `cancel` and `reset`. `npm run safe-polygon:test` tests it, and `npm run menubar:test` and `npm run dropdown-menu:test` drive it in a real browser. The 50 ms is a Vois choice: the UI SDK pages give no number.

### `vois-menubar`

`vois/menubar/menubar.tsx` is shadcn's Menubar (Radix) with every shadcn part: `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarContent`, `MenubarItem`, `MenubarCheckboxItem`, `MenubarRadioGroup`, `MenubarRadioItem`, `MenubarLabel`, `MenubarSeparator`, `MenubarShortcut`, `MenubarGroup`, `MenubarSub`, `MenubarSubTrigger`, `MenubarSubContent` and `MenubarPortal`. Left and right arrows move between menus, and once one is open, hover opens its neighbors. Down opens a menu and Escape closes it. Inside a menu, the arrow keys wrap from the last item to the first (`loop` on `MenubarContent` and `MenubarSubContent`, on by default), as in the DropdownMenu. Each trigger takes `--hit-area-min` (44) to the pointer, and `--hit-area-coarse` (48) on a coarse pointer. It is for an app's top-level command row (File, Edit, View). For one menu on one button use `vois-dropdown-menu`.

Items are 40 tall with a `--space-4` gap and a full-width `--border-pretty` separator. The menu uses `--shadow-large` and shares its keyframes with the other menus (`vois-menu-keyframes`).

Three behaviors are added on top of Radix: a safe polygon for mouse hover (moving toward the open menu does not switch to a trigger on the way, and a pointer that stops on one switches after 50 ms; see `vois-safe-polygon`), Arrow Up on a trigger opens the menu on its last item, and Tab inside a menu closes it and moves on to the next tab stop. The bar keeps the open value itself unless you pass `value`.

### `vois-navigation-menu`

`vois/navigation-menu/navigation-menu.tsx` is shadcn's NavigationMenu (Radix) with `NavigationMenu` (it renders the viewport), `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `NavigationMenuViewport`, plus three Figma-driven parts: `NavigationMenuTitle`, `NavigationMenuDescription` and `NavigationMenuHero`. It also exports `navigationMenuTriggerStyle` for a plain link that should look like a trigger. Use it for a site's main navigation with grouped links. It is not an app menu (`vois-menubar`) and not a list of links with no panels (a plain `nav`).

Triggers are 40 tall, with a hit area of `--hit-area-min` (44), and 48 (`--hit-area-coarse`) on a coarse pointer. The chevron turns when the panel opens. The panel is the viewport: `--bg-subtle`, `--radius-small-container` and `--shadow-large`. There is no indicator, because Figma draws none.

### `vois-toast`

`vois/toast/toast.tsx` is Radix Toast, not Sonner, so there is no imperative `toast()` call. You hold the `open` state and render `Toast` inside a `ToastProvider` with a `ToastViewport`. Parts: `ToastProvider`, `ToastViewport`, `Toast`, `ToastTitle`, `ToastDescription`, `ToastAction` and `ToastClose`. `Toast` draws the icon and a close button by default (`icon={false}` and `closeButton={false}` remove them). `ToastAction` needs an `altText` that says what the action does, for a screen reader. The 16 close X takes a `--hit-area-min` (44) square to the pointer and the action is 44 tall to it, both 48 (`--hit-area-coarse`) on a coarse pointer.

Variants: `default` (the inverse of the page), `notice`, `negative`, `positive` and `info`, each with its own icon. The viewport is fixed at the bottom right on `--z-overlay`. There is no `--z-toast` token yet. Radix pauses the timer on hover and focus, and swipe closes it. Under reduced motion the toast does not rise: it fades in on `--motion-duration-fast`, and the fade-out stays.

### `vois-input-otp`

`vois/input-otp/input-otp.tsx` wraps the `input-otp` library (exact version 1.5.0, a dependency) and exports `InputOTP`, `InputOTPGroup`, `InputOTPSlot` and `InputOTPSeparator`. Render one `InputOTPSlot` per character and set `maxLength` to match. It is for a short code sent by text or email. For any other field use `vois-input`.

Underneath is one real input with `autocomplete="one-time-code"` and a numeric keyboard, so a browser or password manager can fill the whole code. Pass `pattern` (for example `REGEXP_ONLY_DIGITS` from `input-otp`) to limit the characters, and `inputMode` if the pattern is letters. Paste is never blocked: spaces and dashes are removed first, a whole code replaces what is there, a short paste is inserted at the caret and a long one is cut. Pass `pasteTransformer` to clean differently. A read-only or disabled field ignores paste.

Slot looks come from the Figma frame: resting, filled, active (an external focus ring and a blinking caret on an empty slot, still when reduced motion is on), invalid (set `aria-invalid` on `InputOTP`; no slot is red while the code has focus), read-only and disabled. `onComplete` fires only when the code goes from partial to full. It does not fire when a full code is replaced by another full code, so handle `onChange` for that.

The library adds no accessible name, `aria-invalid` or `aria-describedby`. Compose the label, the error and the Resend link with `vois-field` and `vois-button`, as the harness page does, and pass `aria-label` or an `id` for the label.

### `vois-progress`

`vois/progress/progress.tsx` is shadcn's Progress (Radix) with `Progress`, which draws its own fill. It takes `value` (0 through `max`, default 100) and `max`. Leave `value` out, or pass `null`, for the indeterminate state. The value is clamped first, since Radix turns a value past `max` into indeterminate. There is no `min`. The track is 8 tall in `--control-off` with a `--control-on` fill, and the fill eases on `--motion-duration-base`. The indeterminate sweep runs on `--motion-duration-spin` and is still and full width when reduced motion is on.

It is display only. Name it with `aria-label` or `aria-labelledby`; nothing warns you if you do not. Hide a visible percentage from screen readers with `aria-hidden`, and use `getValueLabel` for text such as "3 of 8 files". For a reading such as storage used, it is the wrong part. For a short wait with no end use `vois-spinner`.

### `vois-separator`

`vois/separator/separator.tsx` is shadcn's Separator (Radix): a 1px line in `--border-pretty` when decorative or `--border-subtle` when meaningful, with `orientation` `horizontal` (default) or `vertical`. A vertical one takes its row's height, so put it in a flex row with `items-center` and a height, or let it stretch. `decorative` is on by default, so screen readers skip it. Set `decorative={false}` when the line marks a real division, so screen readers hear it. Its line is 1.6:1 on white, so give the two parts a heading or clear space as well: the line must not be the only sign. The vois-patterns marketing rules say no dividers on a marketing page; for air use spacing and for separate surfaces use `vois-card`.


### `vois-drawer`

`vois/drawer/drawer.tsx` is shadcn's Drawer on `vaul` (exact version 1.1.2, a dependency). It exports `Drawer`, `DrawerTrigger`, `DrawerPortal`, `DrawerOverlay`, `DrawerContent`, `DrawerClose`, `DrawerHeader`, `DrawerBody`, `DrawerFooter`, `DrawerTitle` and `DrawerDescription`. Set `direction` to `bottom` (default), `top`, `left` or `right`. Install `vois-button` with it.

Every drawer needs a `DrawerTitle`, even a visually hidden one. Do not pass your own `id` to the title or description. `autoFocus` is on, so focus moves into the drawer when it opens and returns to the trigger when it closes. The close button is the way out that needs no dragging. Do not open a drawer from a dialog or another drawer (`DS-MODAL-006`); the nested drawer is not exported. A second step replaces the content of the same drawer.

Bottom and top drawers are at most 90dvh. A bottom drawer shows a drag handle. Left and right drawers take a `size` of the `--panel-overlay-sm`, `-md` or `-lg` width and go full screen below `md`. The slide and the scrim run on `--motion-duration-base` with `--motion-ease-standard`, the open and dismiss timing in `vois-components` `motion-tray.md`. Under reduced motion the drawer does not slide: it and the scrim fade in (`--motion-duration-fast`) and out (`--motion-duration-instant`) in place.

### `vois-carousel`

`vois/carousel/carousel.tsx` is shadcn's Carousel on `embla-carousel-react` (exact version 8.6.0, a dependency). It exports `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext` and `useCarousel`. `orientation` is `horizontal` (default) or `vertical`. Pass `opts` to Embla and `setApi` to reach its API. Install `vois-button` with it.

The arrow keys move the slides, except when focus is in a text field, select or editable area, or a modifier key is held. The Previous and Next buttons use `aria-disabled` at the ends, so they keep focus. Name the carousel with `aria-label`. Under reduced motion, presses jump to the next slide; a button press then fades the slides in over `--motion-duration-fast`, and a key press stays instant. Embla moves slides by physics, not CSS, so there is no motion token for the glide.

### `vois-resizable`

`vois/resizable/resizable.tsx` is shadcn's Resizable on `react-resizable-panels` (exact version 4.24.2, a dependency). It exports `ResizablePanelGroup`, `ResizablePanel` and `ResizableHandle`. Put `withHandle` on the handle for a grip. A pointer drags the handle and the arrow keys move it, and it has a visible `--border-interactive` line and a focus ring.

This is not `vois-panel-layout`. That item places one side panel by the `DS-PANEL` rules. Use this one when the user needs to change how much room each pane gets.
### `vois-command`

`vois/command/command.tsx` is shadcn's Command (cmdk) with `Command`, `CommandDialog`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandShortcut` and `CommandSeparator`, from the Figma Command Menu. Install `vois-dialog` with it.

`Command` is a `--bg-surface` surface with no edge or shadow, so it can sit in a Popover or a Dialog. `CommandDialog` is the Figma menu: a 460 wide Dialog with no padding. The search row is 56 tall with 24 side padding, a 20 icon, 16/24 text and a 1px `--border-pretty` line under it. The list has 12 padding, 320 max height, and group headings in 14/20 semibold `--text-hint`. An item is 40 tall with 16 side padding. cmdk keeps keyboard focus in the input and marks one item selected, so selected is the hover look (`--bg-hover`), pressed is `--bg-pressed`, and the selected item gets a 2px inside `--border-state-focus` ring while the input has keyboard focus (`--bg-hover` alone is about 1.1:1). cmdk sets its own ids on the input, list and items, so select them by `data-slot` or `data-value`. The search field's accessible name is cmdk's `label`: `CommandDialog` passes its `title`, or `label` when given. Give a `Command` on its own a `label` too, or the field falls back to its placeholder (`DS-A11Y-030`).

Up and Down wrap at the ends (`loop` is on by default; pass `loop={false}` to stop), as in the DropdownMenu and the Menubar, and the Combobox built on it wraps too. In a `CommandDialog` the first Escape clears the search when it holds text, and the next one closes the palette. A `Command` on the page clears on Escape too. A `Command` in a Popover closes on the first Escape. A controlled `CommandInput` clears through `onValueChange("")`, so pass both `value` and `onValueChange`.

### `vois-spinner`

`vois/spinner/spinner.tsx` is one open arc turning in a circle: the loading.dev "arc", with its MIT notice kept in the file.

- **Timing.** One turn per `--motion-duration-spin` (800ms).
- **Reduced motion.** `motion-reduce:` stops it, and the arc stays still.
- **Color and size.** It uses `currentColor`. `size` is `sm` 16, `default` 20 or `lg` 24.
- **Short waits show nothing.** It keeps its space but stays invisible for `delay` (default `SPINNER_DELAY`, 400ms), so an action that ends sooner never flashes it. `delay={0}` shows it at once. To keep a spinner that did appear on screen for at least `SPINNER_MIN_DURATION` (500ms), drive it with `useDelayedLoading(loading)` and render `<Spinner delay={0} />` while that is true. The Button does this for its `loading` prop.
- **Accessibility.** On its own it is wrapped in a `role="status"` span with screen-reader text (`label`, default "Loading"). The status mounts empty and gets its text when the arc shows, because a region mounted already filled may not be announced. With `delay={0}` there is no empty first render, so for a guaranteed announcement keep one mounted and change its text. Inside a Button it is `aria-hidden`, and the Button carries `aria-busy`.
- **Keyframes.** It uses Tailwind's built-in `spin` keyframes. If your theme resets `--animate-*`, keep `--animate-spin`, or the arc won't turn.

Use it instead of a spinning icon (`LOOKALIKE-002`).

### `vois-theme`

`vois/theme/vois-theme.css` points every shadcn variable in `DS-TOKEN-005` at its Vois token. For example, `--background` is `var(--bg-background)`, `--primary` is `var(--action-primary-resting)`, `--popover` is `var(--elevation-surface-popup)` (so a stock popover, menu or select list is one step above a Dialog in dark, as the Vois menus are), and `--radius` is `var(--radii-8)`, so shadcn's `rounded-md`, `-lg` and `-xl` land on Vois's 6, 8 and 12. It ships no values.

Its selector, `:root:root, .dark.dark`, outranks shadcn's `:root` and `.dark`. So the import sits at the top like any import, and the mapping holds on the whole page and in a dark section of a light page. It does not reach components inside a shadow root.

`chart-*` and `sidebar-*` are not mapped yet. Components with their own tokens read them directly: Switch `--switch-*`, Checkbox and Radio `--control-*`, Input `--input-*`, Select `--select-*`.

### Why plain CSS files and not `cssVars`

Tested with shadcn 4.23.0. For every `cssVars` key the CLI adds a `--color-<key>` alias, so `--color-negative` became `--color-color-negative`. The item `css` property can't hold custom properties at all: the CLI parses the value as a nested rule and fails. A plain file installs unchanged.

An earlier draft mapped shadcn's `@theme inline` keys instead. That only works if the file is imported after shadcn's block, and strict CSS allows `@import` only at the top (`postcss-import` warns about it), so it moved to shadcn's raw variables.

## Adding an item

1. Put its files under `vois/<item-name>/` and add the item to `registry.json`. Build inputs that are not shipped go in `source/`.
   - For a component (`registry:ui`), list its npm packages in `dependencies`, and give it a `target` under `components/ui/`. Do not list shadcn's `utils`: it stops the install in any app whose `lib/utils.ts` differs.
   - Style it in the `.tsx` itself. Any `.css` file other than the token files is checked as a theme mapping block.
   - Every custom property it reads must be a generated token (or one it defines itself).
2. Every file must be a type the `vois-tokens` detector reads (`.tsx`, `.jsx`, `.ts`, `.js`, `.css`, `.scss`) and pass it with no findings.
3. Run the checks below. They must all pass.
4. Add a line to `CHANGELOG.md`. For a release, add a new `## [x.y.z]` entry and set the same `version` in `package.json`; the check fails if they differ.

## Checks

| Command | Needs install | What it checks |
|---|---|---|
| `node registry/scripts/check-registry.mjs` | No | Item types; unique names, paths and install targets (ignoring case); a target on every `registry:file`; regular files with no symlink on the way; no unlisted files; every `.css` file other than the two token files holds only the mapping block, each shadcn variable pointing at the one token `DS-TOKEN-005` names, with `MAPPINGS` equal to that table and every target a generated token; `vois-tokens.css`, `motion-tokens.css` and `shape-tokens.css` equal what the generator writes (and `shape.json` builds); the motion values equal `animation.md`'s starter block; every pending token is listed in `FIGMA-TODO.md`; every custom property a component file reads is a generated token or defined in that file; every file is a type the detector reads, with no findings; `package.json`'s version is the newest CHANGELOG entry |
| `node registry/scripts/check-registry.test.mjs` | No | The checker's own tests |
| `node registry/scripts/build-tokens.test.mjs` | No | The generator's tests: OKLCH round trip, brand slots null in the export and filled only by the brand file, alias chains end at a value, the grid lines, the default brand is blue, pending tokens stay pending, motion units and the motion file |
| `node registry/scripts/old-names.test.mjs` | No | Every use of a renamed token in the published files gets its old name as a backup, and the color is the same with a token file from before the rename and a new one, in light and dark |
| `npm run syntax` (in `registry/`) | Yes (esbuild) | Parses every `.ts` and `.tsx` file under `vois/` and fails on a syntax error, with the file and line. It does not type-check. `shadcn build` copies a component without compiling it, and the other checks read it with regexes, so this is the check that catches a bracket lost in a merge |
| `npm run syntax:test` (in `registry/`) | Yes (esbuild) | The syntax check's own tests |
| `npm run typecheck` (in `registry/`) | Yes (TypeScript, React 19 types) | Compiles every `.ts` and `.tsx` file under `vois/` the way an app does: strict mode, `@/components/ui/*` and `@/lib/*` resolved to the registry files that install there (the harness's alias map), and shadcn's `cn` from `harness/src/lib/utils.ts`. A wrong prop, a missing export or a broken import between items fails here |
| `node registry/scripts/check-client.mjs` and `check-client.test.mjs` | Yes (TypeScript, esbuild, React) | Every component file that would crash on a Next.js server page starts with `"use client"`. It reads each file's syntax for state, context, hooks, its own handlers and parts of client libraries, and asks the installed React and packages what works on a server. It also fails when a file with the line compares `child.type` to a component, which is always false from a server page. The second is its own tests |
| `node registry/scripts/server-page.test.mjs` | Yes (esbuild) | Button, Badge, FieldControl and SegmentedControl rendered with children in the forms a Next.js server page sends: a child that arrives late, and a child whose type is a reference |
| `npm run spinner:test` (in `registry/`) | Yes (esbuild) | A server render of the Spinner and a loading Button: the first render waits (invisible arc, empty status, a locked Button with no spinner yet), `delay={0}`, a bad delay and `aria-hidden`. The timers are not run. |
| `npm run typecheck:test` and `npm run icon-button:test` (in `registry/`) | Yes | The type check's own tests: misuse must not compile (an `IconButton` without a `label`, a Button size that does not exist, an import of an item the registry does not ship). And `IconButton` rendered on the server: the label is the name and cannot be replaced by an `aria-label` or `aria-labelledby`, an open tooltip never becomes its description (checked with a stand-in tooltip that injects `aria-describedby` as Radix does), the defaults, the tooltip kept closed while disabled with the element tree unchanged, and a missing or empty label reported without throwing |
| `npm run behavior-cards:test` (in `registry/`) | Yes (esbuild, and Playwright with Chromium for the browser half) | The `native` card rows that four items do themselves: a Button is type `button` unless asked, and announces loading after about a second outside its name; Enter on a Switch submits its form by the browser's implicit submission rules and never toggles it; a Tooltip waits on hover, opens at once on focus, and follows an outer `TooltipProvider`; `CommandDialog` names its search field. Without Playwright the browser half is skipped |
| `npm run reduced-motion:test` (in `registry/`) | No for the source half; Playwright with Chromium for the browser half | `DS-ANIMATION-004` in every component. Source: a part that slides, grows or opens by height has a `motion-reduce:` fade for the same state; that fade changes opacity only, comes in on `--motion-duration-fast` and goes out on `--motion-duration-instant` with `forwards`; `motion-reduce:animate-none` only stops a loop; `motion-reduce:transition-none` only sits on a transition that moves something; no `0.01ms`. Browser: each overlay, the drawer, the accordion, the collapsible, the toast and the carousel fade in place with reduced motion emulated, and still move without it |
| `node registry/scripts/table-chart.test.mjs` | Playwright with Chromium | Table: the row heights, the frame, a table in a Card, the dark line, mono numbers, sorting from anywhere in the header cell, stacked rows, the sticky header. Chart: the text alternative, arrow keys, the focus ring, colors from the config, none of Recharts' own grays in dark, the table view, and one height for loading, failed and drawn. Skipped without Playwright |
| `npm run harness:check` and `npm run harness:test` (in `registry/`) | Yes (esbuild) | Every `registry:ui` item is on a page of the accessibility harness (`harness/README.md`), `vois-render.json` is what the stories give, and `a11y-baseline.json` names pages and states that exist. The second is the check's own tests |
| `npm run build` (in `registry/`) | Yes | `shadcn build` validates every item against the registry schema |

CI runs all of these on every PR; the first four need no install, and the install job runs the rest. The rendered accessibility check (`.github/workflows/a11y.yml`, in the private repo only) starts the harness and opens each page in a browser; `harness/README.md` says what it holds in its baseline and what it does not check. `node registry/scripts/build-tokens.mjs --check` is the same up-to-date check as `check-registry`'s, for use on its own. The shadcn version is pinned in `package.json`; bump it here first, with a CHANGELOG line.

### `vois-table`

`vois/table/table.tsx` has shadcn's parts (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`), so it takes the place of `components/ui/table.tsx`. Use it for up to about 100 rows that people read and compare. For bulk selection, row actions, pinned columns or paging, use `vois-data-table`. See [the example](harness/src/stories/table.tsx).

```tsx
<Table>
  <TableCaption>Open invoices</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead sort="ascending" onSort={sortByStudio}>Studio</TableHead>
      <TableHead align="end">Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell rowHeader>Harbor Pilates</TableCell>
      <TableCell align="end" label="Amount">$2,015.00</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

`density` is `compact` (rows of 32), `balanced` (44, the default) or `spacious` (56), with a 40 header in all three. With a touch screen no row is under 48. In a container under 600px each row stacks, with the first cell as its title; `label` names a value there, and `narrow="keep"` keeps two or three short columns. `<TableHeader sticky>` sticks to the page, so put no `overflow` around the table. You sort the rows and name the table. The full list is in `vois-components/behaviors/table.md`.

Numbers are in the mono font, 16/24 medium with tabular figures, and semibold in a `TableFooter` (`DS-TYPOGRAPHY-003`). `align="end"` turns that on. Pass `numeric` for a number that sits at the start, such as an ID, and `numeric={false}` for right-aligned words. The font is the brand slot `--font-family-mono`, which is the system's own mono until your app sets it. For Geist Mono in Next.js:

```tsx
import { Geist_Mono } from "next/font/google"
const mono = Geist_Mono({ subsets: ["latin"] })
// in the root layout
<html lang="en" style={{ "--font-family-mono": mono.style.fontFamily } as React.CSSProperties}>
```

A table that stands alone sits on a tinted, rounded frame: the header and totals are on the frame, and the rows are one card inside it. Inside a `Card` the frame goes away by itself. The Card is the frame there, so the lines run to its edges and the first column lines up with its title. `frame={false}` gives the plain table anywhere. To change a Card's padding, set `[--card-inset:...]` on it and not a `p-*` class, so the table still knows it (`p-0` is understood).

To shade a row yourself, give `TableRow` a background class. The hover and selected tints still show on it.

`vois-data-table` has the same frame, header, cells, lines and numbers, with 14/20 text.

### `vois-chart`

`vois/chart/chart.tsx` is shadcn's Chart on Vois tokens. It installs `recharts` and `vois-table`. Pick the chart with `vois-dataviz` first. Then draw it with Recharts' own parts inside a `ChartContainer`. See [the example](harness/src/stories/chart.tsx).

```tsx
const config = {
  current: { label: "This week", color: "var(--chart-1)" },
  previous: { label: "Last week", color: "var(--chart-muted)", dashed: true },
} satisfies ChartConfig

<ChartContainer config={config} label="Class visits by day. Every day is up on last week, and Saturday is highest at 2,140.">
  <LineChart data={week} accessibilityLayer>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="day" tickLine={false} axisLine={false} />
    <ChartTooltip />
    <ChartLegend />
    <Line dataKey="current" stroke="var(--color-current)" strokeWidth={2} dot={false} animationDuration={300} />
    <Line dataKey="previous" stroke="var(--color-previous)" strokeWidth={2} strokeDasharray="4 4" dot={false} animationDuration={300} />
  </LineChart>
</ChartContainer>
```

`label` is required, because it is the chart's text alternative. `ChartTable` shows the same data as a table, from the same config. `ChartSkeleton` and `ChartMessage` keep the chart's height while it loads or when there is nothing to draw, and `refetching` dims the old chart while new data loads.

**Colors.** `--chart-1` to `--chart-8` are the series colors, used in that order. `--chart-muted` is for what a series is compared with. `--chart-seq-100` to `-700` show how much of one thing, `--chart-div-a`, `-mid` and `-b` show two directions from a middle, and `--chart-status-*` is for status only, with an icon or a label. All of them have light and dark values. `vois-dataviz/references/implementation.md` says how to use them.

`shadcn init` also writes `--chart-1` to `--chart-5`, in `:root` and `.dark`. The Vois ones come last in `vois-tokens.css`, in `:root:root` and `.dark.dark`, so they win wherever shadcn's are. To set your own, use the same two selectors. If your app keeps a `vois-tokens.css` from before January 1, 2027, those five names still hold shadcn's colors, so take the new file first.

Run `node scripts/table-chart.test.mjs` in registry with Playwright and Chromium installed. It builds the harness itself.

### `vois-data-table`

Install `vois-checkbox`, `vois-hover-card`, `vois-icon-button`, `vois-button`, `vois-spinner` and `vois-tooltip` alongside the theme and tokens. Import `DataTable` and `DataColumn<T>` from `@/components/ui/data-table`. See [the members example](harness/src/stories/data-table.tsx) for search, filtering, avatars, badges, a dropdown and export.

Supply the visible page in `rows`, a unique stable `rowId`, an accessible `rowLabel`, a table `label` and typed `columns`. Each column provides an id, label, cell renderer and optional comparator. Choose `compact` (44px, and 48 with a touch screen) or `relaxed` (56px). Content may increase row height.

It looks like `vois-table` with 14/20 text: the same frame, which a `Card` turns off, a semibold `--text-subtle` header, and `--table-divider` lines. Every column that can sort shows an icon, and a press anywhere in its header cell sorts. A column with `align: "end"` has its values in the mono font at medium weight. Set `numeric` on a column to turn that on for an ID or off for right-aligned words. `vois-table` above says how to set the font.

Omit `actions` for read-only rows. Otherwise return two `quick` IconButton configurations and a `more` trigger. They are always shown at the right edge. Under 480px only `more` shows, so repeat both quick actions in its menu. Omit `bulkActions` to remove the checkbox column. The bulk renderer receives selected visible rows in display order. Shift-click selects a range. Filtering drops hidden selections.

The table scrolls inside `maxHeight` (by default at most 32rem, less on a short screen). The header, checkbox column, first data column and actions stay put, and one wheel gesture moves one axis (`axisLock={false}` turns that off). Give each column a `minWidth`. String cells truncate in the middle; wrap long text in your own markup with `MiddleTruncate`. Sorting cycles ascending, descending, none.

Pass `onRowOpen` (or `rowHref`) to open a row's record and `openId` to mark it. The first column becomes the button or link, so keep buttons, links and block elements out of that cell. Up, Down, Home and End move between rows, Enter opens and Space selects. The record itself, such as a Drawer, is yours.

For paging, pass `pagination={{ page, pageSize, total, onPageChange }}` with the current page in `rows`, and add `onPageSizeChange` to offer 25, 50 or 100. Sort on the server with `sort` and `onSortChange` (mark those columns `sortable`), or only the page is sorted. Selection covers the current page.

`loading` shows skeleton rows when `rows` is empty and keeps the rows otherwise. `error={{ message, onRetry }}` replaces the rows and keeps the header.

With 4 or fewer columns and under 600px the rows stack into a list: the first column is the title, the others sit under it, and `trailing` puts a value at the end. Selection becomes a mode there. With more columns the table scrolls sideways.

`expanded` opens more about a row under it. Return the content, or `null` for a row that has nothing more. The first column gets a chevron, and more than one row can be open. Use it for a few extra facts. For the full record use `onRowOpen` with a drawer. A row can have both.

```tsx
<DataTable expanded={(member) => member.note ? <p>{member.note}</p> : null} ... />
```

`striped` shades every other row. Use it on wide, dense tables where the eye loses its line. Hover, open and selected rows still stand out.

Give a column a `preview` to show a hover card on its cells, and return null for a cell with none. The trigger gets a dotted underline (the first column keeps its own look). It opens on hover or keyboard focus, never on touch, so show the same detail in the record. A preview is for reading: put no actions in it.

Row action errors, inline editing, selecting across pages and URL state are yours. The full list is in `vois-components/behaviors/data-table.md`.

Run `node harness/build.mjs && node scripts/data-table.test.mjs` in registry with Playwright and Chromium installed.

## Credits

Many components here are adapted from [shadcn/ui](https://ui.shadcn.com), used under the MIT License. The license text is in `vois/notices/shadcn-ui.ts`, and installing `vois-tokens` copies it to `lib/vois-third-party-notices.ts` in your app.
