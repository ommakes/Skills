# Automated Checks `[DS-HOOKS]`

A subset of this skill's Pre-Submit Checklist is mechanically verifiable — no LLM judgment required. `scripts/detect.mjs` checks those rules deterministically with regex/string matching (no dependencies, no AST parser) and can be wired into a hook that fires automatically on every file edit in Claude Code, Cursor, or Codex. The hook nudges and never fails a build; `scripts/check.mjs` runs the same detectors as a CI gate that does (see [CI gate](#ci-gate)). `eslint-plugin/index.mjs` shows the same findings in the editor as ESLint rules (see [ESLint plugin](#eslint-plugin)).

**This is purely additive.** It catches violations the instant they're written — seconds after generation, inside the same harness that wrote the code. It does not replace this checklist (most rules still require visual/layout judgment an LLM provides), and it does not touch, call, or compete with the separate GitHub-integrated token-drift app that reconciles raw values against the live token list on its own schedule. The hook only ever writes new files under the consumer project's `.vois/` directory; it never edits token source files and never calls GitHub.

**Two different `severity` fields exist in this skill — they answer different questions.** `data/vois-rules.json` carries `severity` (`required`/`recommended`/`preferred`) and `enforcement` (`blocking`/`advisory`) on every rule — the corpus-wide, normative-weight signal. `scripts/registry.mjs`'s `severity` (`quality`/`slop`) is a narrower, detector-specific tier that only exists to decide hook-blocking behavior for the rules below. They agree where it matters: `enforcement: "blocking"` in `vois-rules.json` is set on exactly the two rules marked "blockable" here.

**A third field says how each rule can be checked.** Every rule in `data/vois-rules.json` has `verification`, one of `detector`, `spec`, `rendered` or `judgment`. In this skill every rule is `detector`, `rendered` or `judgment` today; `spec` is used by `vois-dataviz`. `rendered` means a static read of the code cannot settle the rule, because the answer depends on computed CSS: `DS-A11Y-002` (does a focus indicator actually show) and `DS-A11Y-004` (does the text meet contrast). No rendered check ships in this repo, so here they are judgment calls like any other, to be settled with the page open in a browser; where one is installed, contrast is reported only when `axe-core` is installed, and only the text checks axe runs. A rendered check is partial in the same way a detector is: a pass is not proof the rule is met. A rule marked `detector` also carries a `detector` field with the name of the check in `scripts/registry.mjs`, and the registry entry says which extra rules it covers (`DS-MODAL` covers `DS-MODAL-001` and `-002`). The JSON is what the validator checks; the table below is a readable restatement of it, and the `DS-SLOP-*` rows are the exception, because that family is not indexed in the JSON (`DS-SLOP-002` has a detector in the registry but no JSON rule to carry the field). `detector` means a check catches some violations of the rule, not that passing it proves the rule is met: a few detectors cover only the patterns they look for (for example `DS-MODAL` skips Radix dialogs, and `DS-TABLE-001` reads one file at a time), so the judgment pass still applies. `scripts/check-verification.py` fails if a named detector is missing from the registry, if a rule names a detector other than its own or one that does not list it in `covers`, or if the registry has a detector no rule claims (the `DS-SLOP-*` family is exempt).

## What's auto-verified vs. judgment-only

**Comments are not read.** Every detector reads the file with its comments blanked out (`/* ... */` in code and CSS, `//` in code and SCSS; line numbers do not move), so a comment that explains why `!important` was removed is not a finding, and a comment that names a safeguard (`prefers-reduced-motion`, `overscroll-behavior: contain`) does not count as having it. Strings and template literals are skipped, so a `//` inside one is not a comment. JSX text is not told apart from code, so a `//` after whitespace in JSX text starts a comment and a finding later on that line is not read. A `/*` that never closes is left alone. If you keep a gate baseline, expect a few new findings once after this change: a comment that named a safeguard used to count as having it. Refresh the baseline with `--update` after reading them.

| `[DS-*]` ID | Mechanically checked? | Notes |
|---|---|---|
| `DS-COLOR-001` | Yes — advisory only | Hardcoded hex. Tiered `quality`, never blocks — overlaps with the token-drift app's job; this hook just flags fast mid-generation. |
| `DS-COLOR-002` | Yes — advisory only | Raw Tailwind palette class. Tailwind-only — StyleX has no built-in palette to match against, so its equivalent (`DS-STYLEX-002`, a literal color in `stylex.create()`) is judgment-only. Same advisory-only reasoning as `DS-COLOR-001`. |
| `DS-TOKEN-001` | Yes, advisory only | A Global palette step used as a value: `var(--blue-9)`, Tailwind's `bg-(--blue-9)` or `bg-[color:var(--gray-a4)]`, a style object string, a CSS declaration. Steps 0 to 12, plain or alpha, of the Vois hues, plus `--white`, `--black` and their alpha steps. Not flagged: the palette defining itself (`--blue-9: oklch(...)`), a custom property that aliases a step (`--bg-card: var(--white)`, `"--x": "var(--blue-9)"`, `[--x:var(--blue-9)]`), comments, and longer names (`--blue-9-text`, `--bg-blue-9`, a BEM class `card--blue-3`). The hue list is checked against every palette family in the registry's Figma export, so a new hue fails CI until it is added. **Known gaps:** a product palette with other hue names is not read, and because aliasing passes everywhere, a step can be laundered through a custom property: a component's own (`style={{ "--x": "var(--blue-9)" }}`, then `var(--x)`) or a Tailwind theme alias (`@theme { --color-blue-9: var(--blue-9) }`, then `bg-blue-9`, which `DS-COLOR-002` does not read either). |
| `DS-A11Y-003` | Yes | `outline: none`/`outline-none` without a nearby `:focus-visible`: within three lines either side, or, in a `.css`/`.scss` file, a `:focus-visible` rule for the same selector anywhere in the file (every selector of a list; `.a:focus` counts as `.a`; a nested `&:focus-visible` directly in the same block counts; in nested SCSS only rules under the same parent count). Tailwind `outline-none` and CSS inside a `.tsx` file only get the three-line check. |
| `DS-A11Y-010` | Yes | `<img>` missing `alt`, read across the whole opening tag (it can be on any line). `alt=""` is valid; `alt={undefined}`, `alt={null}` and a bare `alt` are missing. A prop spread (`{...props}`) may carry `alt`, so that tag is not flagged. A tag over 3000 characters or never closed gets a one-line check (`alt=` on its first line). |
| `DS-A11Y-012` | Yes | Consecutive `<br>` used for spacing. |
| `DS-SPACING-001` | Yes | Arbitrary bracket value (`p-[13px]`) not divisible by 4, or a StyleX `stylex.create()` spacing property (`padding: 11`) not divisible by 4. A StyleX number above 0 and below 1 (`padding: 0.2`, a React Flow `fitView` ratio) is not a length and is skipped. |
| `DS-TAILWIND-004` | Yes — blockable | `!important`. High-confidence enough to deny in Cursor. |
| `DS-TAILWIND-005` | Yes | `transition: all` / `transition-all`, including StyleX's `transitionProperty: "all"`. Filed under `DS-TAILWIND` for historical reasons but checked across both engines' syntax — see `references/stylex.md`. |
| `DS-ANIMATION-001` | Yes | Duration over 300ms (500ms ceiling), including StyleX's `transitionDuration: "Nms"`/`"Ns"`. |
| `DS-ANIMATION-004` | Yes | Animation/transition present (including an arbitrary `animate-[...]`; `animate-none` alone doesn't count) with no `prefers-reduced-motion` anywhere in the file. Tailwind's `motion-reduce:` and `motion-safe:` variants count as handling, and so does a `useReducedMotion()` call or a `<MotionConfig reducedMotion="user">` (or `"always"`) in the same file. Not seen: a `MotionConfig` in another file, or the preference passed in as a prop. It checks that handling exists, not what it does: the old `0.01ms` kill switch passes, though the rule says to replace it with a crossfade. |
| `DS-ANIMATION-005` | Yes — blockable for `scale(0)` only | Animating from `scale(0)`. High-confidence enough to deny in Cursor. A start below the `0.9` floor (`initial={{ scale: 0.5 }}`, a first keyframe, `starting:scale-50`, `zoom-in-50`, and `scale-0` written as a Tailwind class) is a separate finding that never blocks. A start that also blurs is the icon-swap recipe (`DS-SURFACE-014`) and is left alone. Not read: a keyframe block over 1000 characters, and a `starting:` class with more than 31 variants between `starting:` and `scale`. |
| `DS-ANIMATION-008` | Yes | Press/active scale below `0.95`, including a StyleX `":active": { scale: N }` key. |
| `DS-ANIMATION-009` | Yes | `will-change` on a disallowed property, including StyleX's `willChange: "..."`. |
| `DS-MOTION-001` | Yes | Literal duration, `cubic-bezier(...)` curve, or numeric easing array in code or CSS instead of a motion token. A file named `motion-tokens.{css,scss,ts,js}` (or `_motion-tokens.scss`) may define literal values, but its usage is still checked. Zero and 0.01ms (the old reduced-motion kill switch, which `DS-ANIMATION-004` now says to replace) are allowed. |
| `DS-LAYOUT-001` | Yes | `vh`/`h-screen` instead of `svh`/`dvh`/`lvh`. |
| `DS-GRID-007` | Yes, advisory only | A hard-coded column count: `grid-cols-3`, `grid-cols-[repeat(3,1fr)]`, `repeat(3, ...)` in `grid-template-columns` or `gridTemplateColumns`. 1, 4, 8 and 12 are not flagged (4, 8 and 12 are the page grid). Block comments are skipped. A calendar (`grid-cols-7`) or a label and value pair (`grid-cols-2`) is flagged too, because the detector cannot tell it from a collection: waive it. **Known gap:** a collection that hard-codes 4, 8 or 12 is not seen. Documented in `scripts/__fixtures__/adversarial.tsx`. |
| `DS-GRID-004` | Yes, advisory only | A raw gutter on a grid container: Tailwind `gap-[24px]` or `gap-x-[1.5rem]` on a tag that is a grid, a literal `gap` or `columnGap` in an inline or StyleX style object that is a grid, and a plain length in `gap`, `column-gap` or `grid-gap` on a grid rule in `.css` or `.scss`. `0` and row gaps are not flagged, and in CSS a value with any function in it (`var()`, `calc()`, `clamp()`) is not read. The tag must be a grid by its own class, not by another attribute that says "grid". **Known gaps:** a Tailwind scale step (`gap-6`) is not resolved, and CSS inside a template string (styled-components) is not read. |
| `DS-PANEL-008` | Yes, advisory only | A hard-coded width on a panel or pane: a tag that is a panel (`Sheet`, `SheetContent`, `Drawer`, `Dialog.Panel`, a class such as `side-panel`) with `w-[420px]`, `w-80`, `style={{ width: 320 }}` or `width={320}`; a panel-named style object; `PANEL_WIDTH = 320` or `useState(320)` for `panelWidth`; a `.css` or `.scss` rule whose last compound selector is a panel and that has a plain `width`, `min-width`, `max-width` or `flex-basis`. The parts inside a panel (`SheetClose`, `PanelLeft`, `.panel-title`, `.panel .icon`) are not panels. Whole words only. Block comments are skipped. `min()`, `clamp()`, `calc()`, `var()`, percentages and `vw` are read as built from tokens or fractions. `aside` and `sidebar` are not panels here. |
| `DS-TYPOGRAPHY-009` | Yes | Three-period ellipsis instead of `…`. |
| `DS-CSS-002` | Yes | `#id` selector used for styling. |
| `DS-CSS-003` | Yes | Style rule nested more than 2 levels deep in `.css`/`.scss`. Wrapper at-rules add no level. Descendant combinators (`.a .b .c`) are not counted. |
| `DS-CSS-007` | Yes | Hand-authored `@media` query in `px`. |
| `DS-ELEVATION-007` | Yes | A shadow layer with a blur above 0 that is not a tier token. Read: a `box-shadow` (also `-webkit-` and `-moz-`) declaration in `.css`, `.scss` or a template string; a `boxShadow` or `'box-shadow'` key in a style object, including a ternary and every value of a StyleX conditional object, and `el.style.boxShadow = "..."`; a Tailwind `shadow-[...]` or `inset-shadow-[...]` value (`_` is a space, variants such as `hover:` are read, up to 600 characters); and Tailwind's own sizes `shadow-2xs` to `shadow-2xl` inside `@apply` in CSS or inside any string in code. Not flagged: a zero-blur layer (`0 0 0 1px var(--border-default)`, `inset 0 0 0 2px red`), a lone `var(...)`, `none`, a `--custom-property` definition, a `.shadow-md` selector, `text-shadow-*`, `drop-shadow-*` and `shadow-red-500`. **Known gaps:** a layer whose blur is a `var(...)` or `calc(...)` is not read, a shadow built in a variable and passed in (`boxShadow: shadow`) is not read, any string that names a Tailwind size is flagged, whether it is a class, an id or a sentence (`id="shadow-md"`), and `filter: drop-shadow()` is out of scope. |
| `DS-ELEVATION-006` | Yes | In one class string (`.tsx`, `.jsx`, `.ts`, `.js`), a panel fixed to one edge and spanning the other axis (`fixed inset-y-0 right-0`, `absolute inset-x-0 bottom-0`, or the same with `top-0` and `bottom-0` together; a `!` marker is ignored) whose resting shadow is the token for another edge (`--shadow-large-left` on a right-docked panel) or the all-sides `--shadow-large` or `--shadow-xlarge`. The fix is `--shadow-large-<edge>`. A plain `--shadow-base`, `-small` or `-medium` is not flagged, because a fixed app bar or toolbar is static and `DS-ELEVATION-009` keeps Large off it. A class behind a variant (`md:right-0`, `hover:shadow-...`), a corner (`fixed top-0 right-0`), `inset-0`, an unpositioned element and CSS files are not read. **Known gaps (kept narrow):** the dock classes and the shadow in different strings, which is how a `cva` side variant is usually written, are not matched; a dock set by `style`, by a custom class or by the logical edges `start-0` and `end-0` is not read. |
| `DS-GLASS-003` | Yes | An unprefixed `backdrop-filter` declaration (`.css`, `.scss`, CSS in a string) with no `-webkit-backdrop-filter` in the same rule, or a style object key (`backdropFilter`, `"backdrop-filter"`) or `el.style.backdropFilter =` with no `WebkitBackdropFilter` (`"-webkit-backdrop-filter"`, `webkitBackdropFilter =`) in the same block; also a twin whose value differs (whitespace and case aside). A test inside parentheses, such as `@supports ((backdrop-filter: blur(1px)))`, is a condition and is not read. A twin in a nested rule does not count for the outer one. A value that is not a string (a variable) is not compared. |
| `DS-GLASS-004` | Yes | A literal `blur(...)` in a `backdrop-filter` (either spelling, a value may wrap onto the next line) or in a string of a `backdropFilter` / `WebkitBackdropFilter` value (a ternary gives both strings), and a Tailwind `backdrop-blur`, `backdrop-blur-xs` to `-3xl` or `backdrop-blur-[<length>]` (in CSS only inside `@apply`, in code only inside a string). `var(...)`, `blur(0)`, `backdrop-blur-none` and `backdrop-blur-(--token)` pass. Not read: a template interpolation (`blur(${r}px)`) and a token whose value is above 24. |
| `DS-GLASS-005` | Yes | `backdrop-filter` in a `transition` or `transition-property`, with or without `-webkit-` (CSS, a CSS string, or a `transition` / `transitionProperty` / `WebkitTransition` string in a style object), in Tailwind `transition-[...]`, in a `@keyframes` block, or as a key in a motion prop object (`animate`, `initial`, `exit`, `while*`). Not read: Tailwind's plain `transition` class, whose default property list includes `backdrop-filter`, and motion variants defined apart from the prop. |
| `DS-ICON-001` | Yes | An explicit `strokeWidth` on a `lucide-react` icon other than 1.5. Icons imported by name (`X as CloseIcon`) or as a namespace (`<L.Check>`) are read; deep imports are not. An icon with no `strokeWidth` renders at lucide's own default, which this does not check. |
| `DS-ICON-002` | Yes | `lucide-react` icon sized (`size`, `width`, `height`, or a Tailwind `size-N`, `h-N`, `w-N`, `size-[Npx]`) to something other than 16/20/24/32px. Fractions such as `w-1/2` are not sizes. Same imports as `DS-ICON-001`. |
| `DS-ICON-005` | Yes | A `<Button>` whose `size` is the literal `icon`, `icon-sm`, `icon-lg` or `circular` and that has no accessible name: no non-empty `aria-label` or `aria-labelledby` on it or on a child (`asChild`), and no text among its children (`sr-only` text counts as text; a JSX comment and a child's attributes do not). An `aria-label` of `{undefined}`, `{null}` or an empty string is no name. Not read: a computed `size`, a tag with a prop spread `{...props}` (it may carry the name; an object spread inside a value such as `style={{...base}}` is not one), an expression child such as `{label}` (it may be text), a Button that never closes, a child expression that holds a `//` comment with a quote in it, and other components (`InputGroupButton`, a project `IconButton`). `title` does not count as a name. |
| `DS-MODAL-005` | Yes, advisory only | In `.tsx`, `.jsx`, `.ts` and `.js`: a `DialogFooter` or `AlertDialogFooter` with more than two buttons that are not `variant="ghost"` or `variant="link"` (a primary and Cancel), or more than three buttons in all (the third is one ghost or link button on the left). Counted: `Button`, `AlertDialogAction`, `AlertDialogCancel` and a `DialogClose` without `asChild`. A `<DialogClose asChild>` wrapper is not counted, and its `Button` is counted on its own. `ButtonGroup`, `SheetFooter` and `DrawerFooter` are not read (an action sheet has three or more choices). **Known gaps:** whether the dialog is wider than 400px (the condition for a third button), and which side each button is on, are layout and are not checked. A conditional that shows one of two buttons counts as two. A footer built from a component or a `.map()` is not read. A footer that never closes in the file is skipped. A footer inside another footer ends the outer one at the first close tag. A variant set through `cva` or a variable is not read, so that button counts as not ghost or link. |
| `DS-MODAL-006` | Yes, advisory only | In `.tsx`, `.jsx`, `.ts` and `.js`: a `Dialog`, `AlertDialog`, `Sheet` or `Drawer` opened between the open and close tags of another one in the same file. Reported only when the outer one closes in the same file. A sibling, a self-closing tag, a `Popover`, `DropdownMenu` or `Tooltip` inside a dialog, and a name that only starts with `Dialog` are not flagged. **Known gaps:** a dialog nested through another component or another file (`<ConfirmDelete />` inside a dialog) is not read, a dialog opened from an event handler with no JSX nesting is not read, member tags (`<Dialog.Root>`) and aliased imports (`import { Dialog as D }`) are not read, and JSX inside a string or template literal is read like code. |
| `DS-MODAL-001`/`002` | Yes | Custom (non-Radix) Dialog/Modal missing `inert` or `overscroll-behavior: contain`. A file that imports a `Dialog...` component from the project's own `dialog` module (such as `@/components/ui/dialog`) is skipped, because that Dialog does both. An import of a helper, such as `openDialog` from `@/lib/dialog`, does not skip it. |
| `DS-TABLE-001` | Yes, advisory only | Scroll wrapper that cannot hold a sticky table header: `overflow: auto clip` or `overflow-x: auto` with `overflow-y: clip`, or a wrapper with no bounded block size next to a sticky `thead`/`th` in the same file. **Known gap:** reads one file at a time, so a shared `Table` wrapper in one file and a sticky header in another is not seen. Documented in `scripts/__fixtures__/adversarial.tsx` and `detect.test.mjs`. |
| `DS-SLOP-002` | Yes — advisory only | Purple/indigo→blue "AI gradient" (Tailwind `from-*`/`to-*` or CSS `linear-gradient`). Heuristic — a genuine brand can waive it; the other `DS-SLOP-*` rules stay judgment-only. **Known gap:** the pattern matches named hue keywords/Tailwind palette classes only — the same gradient spelled with arbitrary hex values (`from-[#7c3aed] to-[#3b82f6]`) bypasses it. Documented, not fixed, in `scripts/__fixtures__/adversarial.{tsx,css}` and `detect.test.mjs` — recognizing hue family from raw hex needs color-space math this zero-dependency detector doesn't do. |
| `LOOKALIKE-001` to `LOOKALIKE-014` (10 of the 14) | Yes, advisory only | Markup that does a component's job without the component. These ids are the rows of the lookalike table in `vois-components` (`data/components-rules.json`, `lookalikes`), not `DS-*` rules. See [Lookalike checks](#lookalike-checks). |
| Everything else in the Pre-Submit Checklist (incl. all other `DS-SLOP-*` and all of `DS-STYLEX-*`) | No — judgment only | Touch-target sizing, contrast ratios, optical alignment, 60/30/10 color distribution, concentric radius, enter/exit choreography, and similar require layout/contrast computation or visual judgment a regex can't do. The `DS-STYLEX-*` rules (build-plugin wiring, `createTheme` usage, variant composition) similarly require knowing what's configured/imported, not just what's on the page — keep grading these by reading the code, the way this skill always has. |

## Lookalike checks

The hook also flags markup that does a component's job without the component, the shortcuts listed in the lookalike table in `vois-components`. Each rule uses the table row's id, is advisory only, and never blocks. The `components/ui/` folder is skipped, because shadcn primitives are where the raw elements legitimately live.

| Rule | Flags | Use instead |
|---|---|---|
| `LOOKALIKE-001` | A raw `<button>` with a hand-written `focus-visible:ring` or `outline` | Button (`link` or `ghost` variant, or `asChild` as a trigger) |
| `LOOKALIKE-002` | `animate-spin` in a file that does not import Spinner | Spinner |
| `LOOKALIKE-003` | `role="radio"` in a file that does not import RadioGroup or ToggleGroup | RadioGroup, or ToggleGroup |
| `LOOKALIKE-005` | A `div`, `span`, `li` or `p` with `onClick` and no `role`, unless the handler calls `stopPropagation` | Button, or a link |
| `LOOKALIKE-007` | `setTimeout` of 1.5s or more that sets a state value to `false`, `null` or an empty string, with no Sonner import. The delay can be written `3000`, `3_000` or `3 * 1000`. Flags named exactly `setLoading`, `setIsLoading`, `setPending`, `setBusy`, `setSaving`, `setFetching`, `setSubmitting`, `setUploading` or `setProcessing` are ignored | Sonner toast |
| `LOOKALIKE-008` | `×`, `✕`, `✖` or `&times;` as the only text inside an element | The component's close, or an icon Button with `aria-label` |
| `LOOKALIKE-009` | A call to `confirm`, `alert` or `prompt`, bare or on `window`. A method (`toast.alert`), a longer name (`onConfirm`), a comment, or a function the file declares itself (`const confirm = useConfirm()`) does not match | AlertDialog, Sonner or a Dialog |
| `LOOKALIKE-010` | A `role="alert"` box with `border-l-4`, a `bg-<palette color>-*` class (red, amber, green and the rest) or `bg-destructive/*`, in a file that does not import Alert | Alert with a status role |
| `LOOKALIKE-011` | `title=` on a `div`, `span`, `button`, `a`, `svg`, `img`, `td`, `th`, `p` or `i`, in a file that does not import Tooltip. `data-title` and `sub-title` do not count. `abbr` is left alone, since `title` is its job | Tooltip |
| `LOOKALIKE-012` | A `div` or `span` with `rounded-full` (or `rounded-[var(--shape-circle)]`) and a size of 24 to 80px (`size-6` to `size-20`, `size-[var(--size-avatar-*)]`, or `h-N` with `w-N`) whose first content is an `<img>`, a Next `<Image>` or one or two capital letters. Files are skipped when they import anything with "Avatar" in the line, import from a path with "avatar" in it, or have "avatar" in the file name. A dot (`size-2`), a hero image (`size-40`), an icon, a word, a self-closing box, and a prefixed class (`md:size-10`, `hover:rounded-full`) do not match. **Known gaps (watch tier, so kept narrow):** dynamic initials (`{getInitials(name)}`), a nested `<span>AB</span>`, a conditional image, a circle on the `<img>` itself, and any tag over 3000 characters are not read | Avatar, with AvatarImage and AvatarFallback |

Four rows stay judgment-only. Two have no regex that is precise enough: `LOOKALIKE-004` (numbered circles joined by lines, which the Stepper replaces) and `LOOKALIKE-006` (a `fixed inset-0` backdrop, which is also how a full-page loader is written). `LOOKALIKE-013` (a Tailwind palette class for a status dot, badge or message) is left to `DS-COLOR-002`, the raw palette detector, and `LOOKALIKE-014` (a hand-built pill chip) has no detector yet.

An import counts from any path whose last part is the component (`@/components/ui/spinner`, `./ui/spinner`, `@workspace/ui/components/spinner`, `react-spinner`). Tags are read with a small scanner (`scripts/jsx-tags.mjs`) that skips braces and quotes, so a `>` inside `{count >= 3}` does not end the tag.

The eval scanner in `vois-eval/lookalike-pass/scan.mjs` imports these rules through `detect.mjs`, so the blind-build runs and the hook cannot disagree. `detect.test.mjs` checks that every `LOOKALIKE-*` id here is a row in the table.

## Setup

Run `hook-admin.mjs` from inside your **own project** (the consumer of this skill), not from this skills repo:

```bash
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs install --harness all
```

`--harness` accepts `claude`, `cursor`, `codex`, or `all` (default). This writes:

- `.vois/config.json` (commit this — shared team config) with sane defaults if it doesn't exist yet.
- `.vois/.gitignore` ignoring `config.local.json` (personal overrides) and `hook-cache.json` (session-local dedup cache).
- The hook entry in whichever harness manifest(s) you asked for:
  - **Claude Code / Codex** — `.claude/settings.json` / `.codex/hooks.json`, `PostToolUse` on `Edit|Write|MultiEdit`, running `hook.mjs`. Non-blocking — it always exits 0 and only prints a nudge into the agent's context.
  - **Cursor** — `.cursor/hooks.json`, `beforeEdit`, running `hook-before-edit.mjs`. Blocking, but only for the two `slop`-severity rules (`DS-TAILWIND-004`, `DS-ANIMATION-005`) — everything else is advisory even here.

The exact JSON contract shapes for Cursor's and Codex's hook manifests are ported from [pbakaus/impeccable](https://github.com/pbakaus/impeccable)'s shipping implementation for these three harnesses rather than independently re-derived from each harness's current docs in this session. If a harness has since changed its hook contract, treat the generated manifest as a starting point and adjust the command/matcher shape to match.

## Living with the hook

A hook that nags forever gets disabled. This one is designed not to:

- **Session dedup** — a finding is only reported once per file per session; a second nudge only appears if the finding is still there several edits later (as a "still unresolved" reminder, not a repeat of the original).
- **Suppression after 6 edits** — if a file gets 6+ edits with an outstanding finding still present, the hook stops nudging about that file and tells you how to silence it for good.
- **Denial-fatigue downgrade (Cursor only)** — after 3 consecutive blocks on the same (file, rule) pair, the hook stops blocking and downgrades to an advisory nudge instead. A single rule can never deadlock the agent.

## Managing exceptions

Run these from inside your project, same as `install`:

```bash
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs status
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs on
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs off
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs ignore-rule DS-TAILWIND-005 --shared
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs ignore-file "src/legacy/**" --local
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs ignore-value DS-COLOR-001 "#FAFAFA" --shared
node /path/to/Skills/vois-tokens/scripts/hook-admin.mjs reset
```

- `--shared` writes to `.vois/config.json` (commit it — applies to everyone on the project).
- `--local` writes to `.vois/config.local.json` (gitignored — your personal overrides, e.g. a rule you're temporarily disabling while migrating a legacy area).
- `reset` clears the session cache (dedup state, edit counts, block counts) without touching your ignore lists.
- `ignore-file` globs are relative to the project root (the `cwd` the harness sends), whether the harness passes the edited file as an absolute or a relative path. `**` crosses folders and `*` stays inside one. A leading `./` is dropped and `\` counts as `/`. A file outside the project root is never ignored by a relative glob. An absolute glob (`/home/me/app/src/legacy/**`, `C:/app/src/**`) is matched against the absolute path; one that starts with a single `/` is also read from the root. Case matters in the glob, except that on Windows the project root and an absolute glob compare without case, as Windows paths do.

## Team overrides

The hook reads team override files from `<project>/.vois/teams/*.json` and checks a team's files against the team's tighter limits. The file format, the three ops (`add`, `restrict`, `refine`) and the validator are in `vois-teams/README.md`. Files are matched by the override file's `scope.paths`, taken relative to the project root (the `cwd` the harness sends). A team with no scope covers every file. A scope that is not `{ "paths": [one or more strings] }` makes the hook skip the whole file, so it never widens to the repo.

Scope globs follow the `vois-teams` README (the validator itself only compares the text before the first wildcard, ignoring case, while the hook matches case-sensitively): `**` crosses folders, `*` and `?` stay inside one, `{a,b}` and `[abc]` work, a leading `./` or `/` is ignored, `\` counts as `/`, and a folder name covers everything inside it. Case matters. An extglob such as `@(a|b)` is rejected by the validator and matches nothing in the hook.

| Rule | Limit a team can tighten | Base | Team value must be |
|---|---|---|---|
| `DS-ANIMATION-001` | `max_duration_ms`, the standard animation ceiling | 300 | 100 to 300 |
| `DS-ANIMATION-001` | `max_duration_ms` on `DS-ANIMATION-002`, the large-element ceiling | 500 | 200 to 500, and never below the standard one |
| `DS-ANIMATION-008` | `min_press_scale` | 0.95 | 0.95 to 1 |
| `DS-SPACING-001` | `spacing_divisors` | 4 and 8 | `[8]`, which makes the check flag an arbitrary value (`p-[12px]`, a StyleX `"12px"`) that is not divisible by 8. Utility classes such as `p-3` are not checked |

A finding that comes from a team limit says so: `Duration 250ms exceeds 200ms — only acceptable for large elements. (limit set by the payments team)`.

- **A value a team may not set is ignored by the hook and stops the gate and the plugin.** That is a value of the wrong type, outside the range, on the looser side of the base (no op loosens), or not one of the allowed sizes, for any of the eight limits the hook checks. The hook uses the base limit for that rule and says nothing in the nudge. The gate and the plugin stop with the value and what is allowed, because the team's tighter limit was never applied. A value equal to the base is fine. A mistyped `op`, rule or limit stops them the same way. The other 15 limits in `vois-teams/data/ranges.json` have no detector here, so their values are not range-checked here; the `vois-teams` validator does that. `node hook-admin.mjs status` lists every team override and marks each as applied, ignored, or not checked, lists `add` rules, and names any file or override it skipped and why. Run the `vois-teams` validator in CI to reject the file instead of having the hook skip it.
- **Where several teams cover one file, the strictest value wins.** The validator already rejects overlapping teams that disagree, so this only matters for a project that skips it. Two exceptions: for icon sizes only the sizes every covering team allows stay (and if they share none, the first team file keeps its set), and for a limit with no stricter direction, such as icon stroke width, the first team file keeps it.
- **Other tunable limits have nothing to check here.** Contrast ratios, text width, the component thresholds and the rest of `vois-teams/data/ranges.json` can be set by a team, but the hook has no detector for them. The hook checks these eight: `DS-ANIMATION-001`, `-002`, `-005` (start scale), `-008`, `DS-CSS-003`, `DS-ICON-001`, `DS-ICON-002` and `DS-SPACING-001`.
- **Added team rules are text.** The hook does not check the `add` ops. `status` lists them so they are not forgotten.
- **The Cursor `beforeEdit` hook does not read the files.** It only blocks on `DS-TAILWIND-004` and `scale(0)` under `DS-ANIMATION-005`, and `scale(0)` has no team limit. A team's higher start floor shows up in the PostToolUse hook and `detect.mjs`, as a nudge.
- **A bad file never stops the hook.** An unreadable file, invalid JSON, the wrong `schema` or a malformed `scope` is skipped, and the other teams still apply. So is an unreadable `.vois/teams` folder, and an override with a mistyped `op`, rule or limit, or a value a team may not set: the hook skips that one override and applies the team's others. The CI gate and the ESLint plugin do not skip: each of these stops them with the reason (see "CI gate"), because a quiet skip would hold the team to the looser base limits.

The standalone detector takes `--root <dir>` to do the same: `node detect.mjs --root . src/Pay.tsx`. Without it, only the base limits apply.

## Running the detector standalone

Useful in CI, as a manual validate step in your own build loop, or to spot-check a file by hand:

```bash
node /path/to/Skills/vois-tokens/scripts/detect.mjs path/to/file.tsx [more files...]
```

Prints JSON findings (`ruleId`, `severity`, `file`, `line`, `snippet`, `message`, `fixHint`) to stdout and always exits 0. This is the raw detector — it does not consult `.vois/config.json`'s ignore lists; that filtering happens in the hook layer (`hook-lib.mjs`), not here, so ad-hoc runs always see every mechanical finding. To fail a build, use the CI gate below.

## CI gate

The hook only nudges, so an agent can ignore it and the code still merges. `scripts/check.mjs` runs the same detectors over a project and exits non-zero on findings, so a pull request can be blocked on them.

```bash
node /path/to/vois-tokens/scripts/check.mjs src                       # fail on required rules
node /path/to/vois-tokens/scripts/check.mjs --fail-on recommended src # also fail on recommended rules
node /path/to/vois-tokens/scripts/check.mjs --baseline design-baseline.json --update src  # adopt: record what exists
node /path/to/vois-tokens/scripts/check.mjs --baseline design-baseline.json src           # then fail only on new findings
```

- **Paths** are files or folders, relative to the working directory and inside `--root` (default: the working directory). Folders are walked; `node_modules`, `dist`, `build`, `.next`, `.vois` and other generated or tool folders are skipped, and symbolic links are not followed.
- **What fails** is set by `--fail-on`: `required` (the default), `recommended` or `preferred`. Each finding takes its rule's `severity` from `data/vois-rules.json`; a detector that covers other rules (`DS-MODAL`) takes the strictest of them. The lookalike checks and `DS-SLOP-002` have no JSON rule and count as `recommended`. Any other finding without a severity counts as `required`, so a missing entry makes the gate stricter, never quieter.
- **The baseline** lists findings that already exist, so a project can adopt the gate without fixing everything first. A finding is its rule, its root-relative file and the full trimmed text of its line: moving code does not make it new, editing the line does. Two identical lines need two entries. `--update` records every finding, not only the failing ones, so `--fail-on` can be tightened later. Findings that are gone are counted as fixed, and `--update` shrinks the file. A missing or malformed baseline is an error.
- **Waivers** from the shared hook config (`.vois/config.json`: `ignoredRules`, `ignoredFiles`, `ignoredValues`) apply, so a waiver agreed for the hook does not fail CI. File globs are read by the hook's own matcher (`isFileIgnored` in `hook-lib.mjs`), so the hook and the gate agree on what a waiver covers. A value waives that rule's findings on any line whose text contains it; it is not matched against the message. `config.local.json` is personal and is not read, and `enabled: false` (the hook's on/off switch) does not turn the gate off. A waiver of the wrong type, or an empty glob or value, is an error rather than a waiver of everything. Team overrides in `.vois/teams` tighten the limits as they do in the hook, and a malformed team setup is an error, because skipping it would drop the team's limits: a file that is not valid JSON or not a `vois-team-override/1` file, a bad `scope`, a `.vois/teams` folder that cannot be read, an override with a mistyped `op`, rule or limit, and an override whose value a team may not set (wrong type, outside the range, looser than the base). The message names the file and the real reason. A real limit the hook cannot check, and `add` rules, are not errors.
- **Output**: `--format text` (default), `github` (an error annotation on each new failing finding, a warning on the rest) or `json`. `--summary FILE` appends a markdown table, for `$GITHUB_STEP_SUMMARY`. `--` ends the options.
- **Exit codes**: 0 nothing fails, 1 findings fail, 2 bad input (a missing path, nothing to check, a malformed baseline, waiver config or team file, an unknown option, a file that cannot be read). Bad input never means pass.

### GitHub Actions

`.github/workflows/design-check-reusable.yml` in `ommakes/Skills` wraps the gate. It checks out only `vois-tokens/scripts` and `vois-tokens/data` into `.vois-tools`, so the calling repo needs none of them:

```yaml
jobs:
  design-check:
    uses: ommakes/Skills/.github/workflows/design-check-reusable.yml@<tag or commit>
    with:
      paths: src
      baseline: design-baseline.json   # optional; create it once with --update
      fail-on: required
```

Inputs: `working-directory` (the project root, default `.`), `paths` (space-separated, default `.`), `fail-on`, `baseline` (empty means none) and `tools-ref` (pin a tag or commit). An unknown `fail-on` fails the job. Make it a required check after a few green runs.

## ESLint plugin

The hook speaks to the agent and the gate speaks to the pull request. `eslint-plugin/index.mjs` brings the same detectors into the editor: findings show as you type, wherever ESLint runs, and a team can silence one line with a standard disable comment. It complements the gate; it does not replace it.

```js
// eslint.config.mjs (flat config, ESLint 9)
import tsParser from "@typescript-eslint/parser"; // only if you lint .ts or .tsx
import vois from "/path/to/vois-tokens/eslint-plugin/index.mjs";

export default [
  { files: ["**/*.{ts,tsx}"], languageOptions: { parser: tsParser } },
  { files: ["**/*.{js,jsx,tsx}"], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } },
  vois.configs.recommended,
  // settings: { vois: { root: "." } },   // optional: the folder that holds .vois/, default ESLint's working directory
];
```

```tsx
// eslint-disable-next-line vois/ds-color-001 -- brand color agreed with design
const brand = "#0a7cff";
```

- **Rules.** One per detector id, named by the id in lower case: `vois/ds-color-001`, `vois/ds-token-001`, `vois/ds-icon-005`, `vois/ds-modal`, `vois/lookalike-002`. Each reports at the detector's line, with its message and then its fix hint. No rule takes options.
- **Levels.** `configs.recommended` sets a rule to `error` when its rule in `data/vois-rules.json` is `required`, and to `warn` otherwise. It uses the gate's own `severityOf`, so `DS-MODAL` takes the strictest of the rules it covers, and the lookalike checks and `DS-SLOP-002` warn. Change a level, or turn a rule off, in your config as with any ESLint rule.
- **Coverage.** The plugin lints `.js`, `.jsx`, `.ts` and `.tsx`, and `recommended` applies only to those files. Each detector still runs only on the extensions it declares in `scripts/registry.mjs`. CSS and SCSS stay with the hook and the gate: ESLint does not parse them by default, so `DS-CSS-002`, `DS-CSS-003` and `DS-CSS-007` (CSS only) are left out of `recommended`, and the CSS half of the other rules is not checked in the editor. Other extensions (`.mjs`, `.cjs`, `.mts`, `.vue` and the rest) are not checked by the detectors anywhere. ESLint needs a parser for what it lints: the TypeScript parser for `.ts` and `.tsx`, and JSX turned on for `.jsx` (and for `.js`, which often holds JSX: a file ESLint cannot parse gets no `vois/` finding, only the parse error). The `files` glob is case-sensitive, so `Button.TSX` is not linted, though the gate reads it. `recommended` also ignores the folders the gate never walks (`dist`, `build`, `.next`, `vendor`, `coverage` and the rest of `SKIP_DIRS` in `check.mjs`).
- **Waivers and teams.** The plugin reads `.vois/config.json` (`ignoredRules`, `ignoredFiles`, `ignoredValues`) and `.vois/teams` from the project root with the gate's own functions, so the editor, the hook and the gate agree on what is waived and on each team's tighter limits. As in the gate, `config.local.json` and `enabled: false` do not apply. `settings.vois` takes one key, `root`; a relative root is read from ESLint's working directory. A file outside the root gets the base limits, and no relative `ignoredFiles` glob matches it. A malformed waiver config, a team setup that the gate would reject (a file that is not valid JSON or not a `vois-team-override/1` file, a malformed scope, an unreadable `.vois/teams` folder, a mistyped override `op`, rule or limit), or a wrong `settings.vois` (another type, an unknown key, a root that is not a folder) makes the lint run fail with an error, rather than waiving more or dropping a team's limits. A value a team may not set (see "Team overrides") stops the run too. ESLint's own config and disable comments are a second, local waiver: they do not reach the gate, so a finding silenced only in ESLint is still a finding there. Record a waiver the gate should honor in `.vois/config.json`.
- **Speed.** The detectors run once per file, the first time an enabled `vois/` rule asks, and every rule reads that one result. The waiver and team files are read again for each file, so an edit to them shows in the editor on the next lint. With `eslint --cache`, ESLint does not know about `.vois/`: after you change a waiver or a team file, delete `.eslintcache` (or run once without `--cache`) so unchanged files are linted again.
- **Dependencies.** None at run time. The plugin imports `scripts/` and `data/` next to it, so keep `vois-tokens/eslint-plugin`, `vois-tokens/scripts` and `vois-tokens/data` together. `eslint-plugin/package.json` pins ESLint 9.39.5 and the TypeScript parser for its tests only: `cd vois-tokens/eslint-plugin && npm ci --ignore-scripts && node --test index.test.mjs`.
