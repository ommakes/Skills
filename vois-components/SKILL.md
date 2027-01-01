---
name: vois-components
description: Component selection rubrics organized by job-to-be-done. For a small change to an interface (one control or component, or a fix on a screen that already exists), run its lookup, scripts/query.mjs, instead of reading whole skills. For anything larger, use after vois-patterns determines structure, before vois-tokens applies tokens, and before writing any UI markup, to find and install an existing component. Optionally records each choice via the vois_record_component_choice MCP tool if one is available. Use when deciding between similar components — Dialog vs Drawer, Toast vs Banner, Select vs Combobox, a chart vs a table, etc.
version: 1.97.1
---

# Vois Component Selection Skill

You are picking specific components from the workspace manifest. This skill answers **"which component for this job"** — not what structure (that's `vois-patterns`) and not how to style it (that's `vois-tokens`).

Read this skill after `vois-patterns` has determined the container type. If a `vois_record_component_choice` tool is available in your environment, call it for every component you pick before moving to `vois-tokens`; if not, just make the selection and move on.

The Quick Reference table below resolves most cases on its own. When it doesn't — ambiguous case, need the full decision tree, or need to justify the choice — read the matching reference file.

---

## The build route

When someone asks you to build, add or change something people will see, take these steps in order. Open each skill when you reach it: load the skill, or read its `SKILL.md`. Seeing it named here does not count, and neither does reading one of its reference files.

1. `design-ask`: what is really being asked, and what you are assuming.
2. `vois-patterns`: the structure, and which extra skills this request needs.
3. `vois-components`: which components, and which of them the project already has.
4. `vois-tokens`: spacing, type, color and motion. Then write the code and save the files.
5. `righter`, only after the files are saved: read every word in them, and fix it there. Do not load it with the others.

**You are at step 3.** If this is more than a small change and the structure is not decided yet, open `vois-patterns` first. Run the lookup below for the components you need before you open a reference file: one plain command, with all the names in it. When a field takes a known kind of value (an email, a date, money, an ID), open `vois-fields` once its component is picked. Then **open `vois-tokens`** before you write any code.

**A small change** (one control or component, or a fix on a screen that already exists) does not take this route. Look the component up instead of reading whole skills. From the app's folder, run `node <skills>/vois-components/scripts/query.mjs --local . <Component>`, where `<skills>` is the folder these skills are installed in, and build from the packet it prints. Several names can go in one command: `--local . Dialog Button`. Run it alone, as one plain command with the real path written out: no variables, loops, pipes, or other commands on the line. If it can't run, open `vois-components` instead. Open a skill only for what the packet does not answer, such as `righter` when you write more than a label.

A new screen, form, dialog or flow takes every step. When there is nothing to build (a question, a copy fix, a review), use only the skill that answers it. If `vois-router` or `vois-loop` is running the work, follow its order instead. If a skill is not installed, say so in one line and go on.

---

## Start From What Exists

Do this before you write markup for any piece of UI.

1. **Look in the project.** Run `node vois-components/scripts/query.mjs --local <app dir> <Name>`, or several names at once (`<Name> <Name>`). It reads `components.json`, the tsconfig paths and the component folders, and finds the component by its name, by its file name, or as a wrapper that renders it, so a renamed `Btn` or an `AcmeButton` is found too. It prints the Vois packet after the project's answer. The script paths in this file start at the folder the skills are installed in. From anywhere else, such as the app's folder, put that folder in front, written out in full. Run the command alone: no variables, loops or pipes, because many setups block those and you get no answer. `inventory.mjs <app dir> <Name>` gives only the project's answer, and `--local <app dir>` alone lists every component. Read `state`:
   - `match`: import it from the path it prints, and skip steps 2 and 3. If a wrapper is listed beside it, the project's own component comes first.
   - `ambiguous`: two or more fit equally. Ask which one the project means. Do not pick.
   - `not_found`: go on to step 2. If the output says `INCOMPLETE`, the scan did not cover the project, so search by hand before you decide it has none.
   A name the Vois index does not list is found the same way, which is how a product's own component is found.
2. **Look in the Vois registry.** `data/component-names.json` ships with this skill. Its `registry` field names the Vois item for a component. If there is one and the project does not have it, install it instead of writing your own.
3. **Install it.** The registry is hosted at `https://registry.voisdesign.com`:
   ```
   cd <your app> && yes n | npx shadcn@4.23.0 add https://registry.voisdesign.com/r/<item>.json
   ```
   `yes n` keeps files the project already has, such as its own token values. Without it the command can stop at an overwrite question, report success and install nothing. Never pass `--overwrite` unless the person asks. Then check that the component file exists, and that the app's CSS imports these after `@import "tailwindcss";`, in order: `vois-tokens.css`, `motion-tokens.css`, `shape-tokens.css`, `vois-theme.css` (all in `styles/`).
   The item brings the tokens, the theme and the other items it imports. Some descriptions name companions that it does not import, such as a filter or empty state: add the ones your screen needs. If the install fails or you have no network, tell the person which item the project needs. Do not quietly build a copy.
4. **Then build on it**, in this order (`DS-COMPONENT-008`):
   - Use it as it is: props, variants and tokens.
   - Wrap it or combine it with other components in your own file.
   - If it lacks a feature that others would need, propose adding it to the component. Do not fork a copy.
   - When none of these works, do not build a new component yet. See the next section.

### When nothing fits, stop and ask

"Nothing fits" means you checked all three: the project's components, the Vois registry, and using, wrapping or combining what exists. A registry component the project has not installed yet still fits, so install it. A failed install is not a missing component.

Then stop before you write a new component, and ask the person one question. Say what you checked, why each did not fit, and one or two ways forward, such as the closest existing component or a new one. Build a new one only after they say yes.

If nobody can answer, as in a background or scripted run, use the closest existing component when it does the job, and say plainly what is missing. When none does, finish the rest, leave that part out and say so. Do not build a new component.

---

## Before You Pick a Component

1. Identify the **job-to-be-done** — phrase it as a verb plus object: "confirm a destructive action", "show transient feedback", "group related controls"
2. Find the matching row in Quick Reference, or the matching job in the index below
3. If ambiguous, read the matching reference file and walk its decision tree
4. If a `vois_record_component_choice` tool is available, call it with your selection:

   ```
   Tool: vois_record_component_choice
   Arguments:
     job: <the job-to-be-done, one sentence, e.g. "confirm destructive action">
     componentName: <exact component name from the manifest, e.g. "AlertDialog">
     alternativesConsidered: <optional array of component names you ruled out>
     reasoning: <optional one sentence on why you chose this over the alternatives>
   ```

   If that tool isn't available, this step is optional telemetry — proceed with your selection.

5. If no section matches your job and a `vois_report_pattern_gap` tool is available, call it:

   ```
   Tool: vois_report_pattern_gap
   Arguments:
     skillVersion: <this skill's version, from SKILL.md frontmatter>
     userGoal: <what the UI needs to do>
     attemptedFallback: <closest job ID from this skill, e.g. JOB-OVERLAY-INTERACTION>
     reasoning: <what the rubrics don't cover>
   ```

   There is no `description`/`closestPathId`/`gapDescription` argument shape on the real tool — use the fields above. If the tool isn't available, note the gap in your own output. Then follow "When nothing fits, stop and ask" above.

> **Note on workspace manifests.** These rubrics use standard shadcn/ui component names. Your workspace may extend or rename them — e.g. `Banner` instead of `Alert`, `DataTable` instead of `Table`. Check your workspace manifest for the exact name; use the rubric logic to make the selection, then record the workspace-specific name.

---

## Quick Reference

| Job | Use | Not |
|-----|-----|-----|
| Confirm destructive action | AlertDialog | Dialog, Toast |
| Fixed-length one-time code | InputOTP | Input |
| Transient feedback, no action needed | Toast | Alert, Banner |
| Transient feedback, action required | Alert (persistent) | Toast |
| Focused overlay, exactly one field anchored to a row/item | Popover | Sheet, Dialog |
| Focused overlay, short task | Dialog | Drawer, Sheet |
| Focused overlay, a handful of fields or more, contextual to a list item | Sheet | Dialog, Popover |
| Group content, interactive item | Card | div, Surface |
| Switch between major content areas | Tabs | Segmented Control |
| Filter a list, 2–4 options | Segmented Control | Tabs |
| Choose from short list | Select | Combobox |
| Choose from long list / search | Combobox | Select |
| Search + trigger actions | Command | Select, Combobox |
| Short label, no interaction | Tooltip | Popover |
| Rich content, triggered by click | Popover | Tooltip |
| Immediate-effect binary setting | Switch | Checkbox |
| Form field binary / consent | Checkbox | Switch |
| Page load or content fetch | Skeleton, built with skullet (see Skeletons) | Spinner, a hand-drawn skeleton |
| Action in progress | Spinner (inline) | Skeleton |
| Measurable long operation | Progress | Spinner |
| True zero state | EmptyState with CTA | Blank space |
| Filtered to zero results | Inline message + clear | EmptyState |
| Row-level actions | DropdownMenu | ContextMenu, Command |
| Icon-only action | IconButton (required `label`) | Button with an icon size and no name, a bare icon |
| A few related actions as one control | ButtonGroup | Separate Buttons with gaps, SegmentedControl |
| Pick one color from a fixed set | SwatchPicker | Select with colored dots, a hex input |
| Pick any color, for something the person makes | ColorField or ColorPicker (registry `vois-color-picker`) | `<input type="color">`, a picker for the product's own surfaces |
| Edit a gradient the person makes | GradientEditor (registry `vois-gradient-editor`) | Two color fields |
| Tune one number in a pane, by feel or exactly | SliderField (registry `vois-slider-field`) | A Slider with a separate label row and Input |
| Type or step a number | NumberField (registry `vois-number-field`); VectorField for two to four axes | `<input type="number">` |
| A minimum and a maximum | RangeSlider (registry `vois-range-slider`), RangeSliderField in a pane | Two Sliders |
| Two values felt together | XYPad (registry `vois-xy-pad`) | Two Sliders side by side |
| An angle or a rotation | AngleField (registry `vois-angle-field`) | A Slider from 0 to 360 |
| One of nine points on a box | AnchorPicker (registry `vois-anchor-picker`) | Select with corner names |
| Content taller than a fixed region (panel, menu, list) | ScrollArea | `overflow: auto` with the browser scrollbar |
| One block of detail most readers skip | Collapsible | Accordion, Popover |
| Slides moved through one at a time | Carousel | Tabs, Pagination, Stepper |
| Groups in a menu or list that read as separate | Separator (sparingly) | Spacing alone, Card |
| Equal cards, tiles or logos in a grid | PageGrid (CollectionGrid in a PageFrame) | `grid-cols-N` set by window breakpoints, Table |
| Status or category label on an item | Badge | Button, colored text alone |
| A person's photo or initials | Avatar (alt or hidden name in the fallback) | A round div with an img |
| Several people and an overflow count | AvatarGroup (registry `vois-avatar-group`, transparent overlap masks) | Hand-stacked avatars with background-colored rings |
| Setting your own picture or a workspace logo | AvatarUpload (registry `vois-avatar-upload`) | A round div with a hidden file input and a + badge |
| A money amount that is the screen's main job | AmountField (registry `vois-amount-field`) | A plain Input with a big font size |
| One number that updates from live data while watched | NumberRoll (registry `vois-number-roll`) | Animating the whole number on each update |
| A label that changes in place and keeps part of its text | TextMorph (registry `vois-text-morph`) | Fading the whole label out, then in |
| A short sequence of steps over the current screen | Tray (registry `vois-tray`) | A new Drawer per step, a Dialog with page-like steps |
| An icon button whose action changes in place | IconMorph (registry `vois-icon-morph`) | Two icons swapped with no transition |
| A typed email, phone, web address, ZIP or name | SpecializedInputs | Input with a guessed type |
| An icon, prefix, unit or button inside an input's box | InputGroup | An icon placed over an Input |
| Options that each need a line of explanation | ChoiceList (rows) or ChoiceCard (tiles) | RadioGroup, Select |
| Right-click enhancement | ContextMenu | DropdownMenu |
| 2–5 sequential required steps, each fits a page container | Stepper (`references/stepper.md`) | Progress, Tabs, Wizard |
| 6+ steps, or a step that needs its own full page | Wizard | Stepper |
| 3+ levels deep, counting Home | Breadcrumb | Back link |
| 2 levels deep, counting Home | Back link | Breadcrumb |
| Simple collection, no sorting | List | Table |
| Comparable attributes, < 100 rows | Table | DataTable |
| One headline number | Stat tile in a Card (see vois-dataviz) | A one-bar chart |
| Trend, comparison, share, distribution | Chart (`vois-chart`): walk the vois-dataviz decision tree first | A table of raw rows |
| 100+ rows, sortable, bulk actions | DataTable | Table |
| Open a record from a table row | Sheet (full page if the record is big) | Dialog |
| Table first load | Skeleton rows under real headers, built with skullet (the registry DataTable draws its own pulse rows) | Spinner |
| Persistent app navigation | Sidebar | Drawer |
| Contextual tools for selected item | Sheet or Panel | Sidebar, Drawer |
| Panel placed beside the main area | PanelLayout with a Panel | A hand-built flex row with a fixed width |
| Properties of the selected item, applied as you edit | Inspector inside a Panel | A form with a Save button, Dialog |
| Two panes the person resizes by dragging the divider | Resizable | PanelLayout (nobody drags), Tabs |
| Site navigation in the top bar, links and panels of links | NavigationMenu | Menubar, Tabs |
| Command menus across a tool's top bar (File, Edit, View) | Menubar | NavigationMenu, DropdownMenu |
| Button opens a menu or navigates away | Button with trailing icon | Leading icon |
| Button with a familiar action symbol | Button with leading icon (approved list only) | Custom or unfamiliar icon |
| Button needs more input before it runs | Label ends with an ellipsis | Icon |

---

## Skeletons: Use skullet

For "Page load or content fetch", build the skeleton with the `skullet` library on the web (React, Vue, Svelte, plain JavaScript or a web component). Do this before you hand-draw grey boxes. skullet lays the real content out unseen, then draws a bar for every line of text and a block for every image, control and button. The skeleton takes exactly the space the content will take, so nothing moves when the data arrives (`motion-context.md`, Placeholder to value).

- **Wrap the real component.** Pass `data` (it loads while `data` is empty) and a `sample`: an object with the right shape and a realistic length. A short `"Lorem"` gives bars of the wrong width.
- **One layout, not two.** Never copy a page layout into a second skeleton component. The two copies drift apart, and then the page jumps on reveal.
- **Wrap only what waits.** For a table, wrap the rows and leave the real headers outside it.
- **Set `id`** so the skeleton remembers its shape across visits. **Set `label`** ("Loading orders") so a screen reader gets the text name `DS-A11Y-037` asks for.
- **React and Vue under Suspense:** use `SkeletonSuspense` with the sample as the fallback. In a Next.js `loading.tsx`, render the page's own component with the sample inside `<Skeleton loading>`. The page change rules in `vois-tokens/references/page-transitions.md` (`DS-MOTION-010`) still apply: the skeleton shows at once.
- **Style it with tokens, never raw values.** skullet reads `--skullet-base`, `--skullet-highlight`, `--skullet-radius`, `--skullet-speed` and `--skullet-animation` (`shimmer`, `group-shimmer`, `pulse` or `none`). Point them at color and radius tokens.
- **Reduced motion.** A shimmer is a loop, and loops stop (`DS-MOTION-007`). Set `--skullet-animation: none` inside `@media (prefers-reduced-motion: reduce)`, so the result does not depend on the library's own check.
- **Pin the version.** skullet is pre 1.0 (0.0.3 when this was written). Pin it, and read the release notes when you upgrade.
- **Not for an action in progress.** That is an inline Spinner. skullet is web only: on Flutter, SwiftUI or Compose, use the platform's placeholder and keep the same rules (reserve the space, name it for assistive tech, stop the loop under reduced motion).

---

## Button Type (extends `JOB-TRIGGER-ACTION`)

| Type | Use it for |
|---|---|
| Primary | The one main action in view |
| Positive | The primary button that moves money (Pay now, Schedule in a scheduling dialog). Nothing else |
| Secondary | The choice beside the primary (Cancel, Schedule payment) |
| Ghost | Low-priority or repeated actions, such as in a card header or a row |
| Link | Going somewhere, not doing something |
| Negative, solid or soft | Deleting. Nothing else |

A download or export of on-screen data is an icon button with a name and a tooltip. Picking a month or period is a Select that defaults to the latest, not Previous and Next buttons.

---

## Icons in Labeled Buttons (extends `JOB-TRIGGER-ACTION`)

Default: no icon. A button with a clear label does not need one. Add an icon only when a rule below says so. Icon-only buttons are a different case (see `JOB-TRIGGER-ACTION`). Icon size and stroke live in vois-tokens.

Walk these in order. Stop at the first yes.

1. Does it open a menu or navigate away? Use a trailing icon. Chevron down for a menu, arrow for an external link. Example: Export with a chevron.
2. Is its symbol on the approved list? Use a leading icon. Approved list: plus (create), download, upload, share, trash (delete), copy (duplicate), edit, search, filter. Add to this list in one place only. If the symbol is not on the list, do not add an icon.
3. Otherwise: no icon. Example: Publish.

Rules that apply on top:

- **Group consistency.** Inside one group of actions, every button has an icon or none does. If one action has no good symbol, drop all the icons in that group. Do not force an icon onto a button just to match its neighbors.
- **One icon per button.** Never a leading and a trailing icon together.
- **Ellipsis is label punctuation, not an icon.** End the label with "..." when the action needs more input before it happens (a dialog, a name field, a choice). "Rename..." opens a prompt. A Delete that goes straight to a confirm dialog does not need one. Apply this rule on its own, whatever the icon decision was.
- **Loading.** While the action runs, show only a spinner. Hide the label and any icon, and keep the button width fixed so nothing jumps. Keep the label in the markup so the button keeps its name, and set `aria-busy`. After about a second, tell screen readers it is loading in a polite live region outside the button (`DS-A11Y-037`). The registry Button's `loading` prop does all of this.
- **Destructive buttons.** Trash icon is allowed. Color and variant come from vois-tokens, not from the icon.
- **Accessibility.** The label already names the action, so the icon is decorative. Give it `aria-hidden="true"`. This matches the existing decorative-icon rule in vois-tokens (`DS-A11Y-008`).
- **RTL.** Mirror directional icons (arrows, chevrons) and swap leading and trailing sides. Do not mirror symbols like plus or download.
- **Copy.** Label text goes through righter. This section says nothing about words.

Related vois-tokens rules, not changed here: `DS-ICON-001` (one stroke width), `DS-ICON-002` (icon sizes) and `DS-SURFACE-004` (less padding on the icon side of a text and icon button).

---

## What You Must Supply

Radix and native elements give roles and keyboard behavior. These parts are the caller's job. The rules are in `vois-tokens/references/accessibility.md`.

| Component | You supply | Rule |
|-----------|------------|------|
| Tooltip | A focusable trigger. Nothing essential only in the tooltip. Not on a disabled control | `DS-A11Y-029` |
| Select, Combobox, Command | A name from the visible label, not the chosen value | `DS-A11Y-030` |
| Input, Textarea | `aria-describedby` to helper and error text, `aria-invalid` on failure | `DS-A11Y-031` |
| Tabs | A text name per tab (`aria-label` if an icon). A name per tab list if there are several | `DS-A11Y-032` |
| Table | A caption or name. `<th>` with `scope` | `DS-A11Y-033` |
| Toast | A polite live region. No sole copy of a result or action | `DS-A11Y-034` |
| Switch, Checkbox, Radio | A tied visible label. A switch label names the setting | `DS-A11Y-035` |
| DropdownMenu, Popover | Radix, so Escape and focus return work | `DS-A11Y-036` |
| Spinner, Skeleton | A text name in a live region, or `aria-busy` | `DS-A11Y-037` |
| Icon Button, Dialog | `aria-label` (IconButton requires it as `label`, so it cannot be left out); a Dialog title | `DS-A11Y-007`, `DS-A11Y-019` |


---

## Lookalikes: Don't Hand-Build These

Agents often write markup that looks like a component but isn't one: a raw `<button>` with its own focus ring, `Loader2` with `animate-spin`, buttons with `role="radio"`, numbered circles joined by lines, a round `div` holding an `<img>` as a person's picture, a rounded `span` with padding as a tag or label chip, `title="..."` as a tooltip. Before you write markup for something that looks like a component, use the component. If the project doesn't have one yet, install the Vois version (see Start From What Exists) before reaching for stock shadcn. The full rows (what to write instead, why, rule IDs, a signal a script can match) are in `data/components-rules.json` under `lookalikes`. `node vois-components/scripts/query.mjs <ComponentName>` prints the ones that name that component.

A raw `<button>` with your own focus ring, as a text link, an icon in an input, or a Tooltip or Popover trigger, is Button: `variant="link"` for text, `asChild` as a trigger. For an icon, IconButton with its required `label` (the registry's `vois-icon-button`); use `ghost`, `soft` or `outline` for standard treatments (each uses its own Action Icon color aliases; never substitute Secondary text-button colors) and `ButtonGroup layout="spaced"` for independent icon actions of the same size and appearance. Use ToggleGroup or SegmentedControl for persistent choices. Inside a field, InputGroupButton (vois-tokens `DS-ICON-006`). No project Button yet? Install the registry's `vois-button` item.

When the prompt describes how something looks ("a red × in the corner", "a pill with a circle"), pick the component by its job, then style it. The look in a prompt is not the component.

## Job Index

`data/components-rules.json` holds the decision tree (condition, recommended component, nested thresholds and edge cases) and every "why not X" rationale for all 25 jobs. Do not read it whole. Query it (a component lookup starts with a short motion check, and names the survey or conversion guides when a name you look up needs them): `node vois-components/scripts/query.mjs --jobs` lists the jobs with a one-line summary, `--job` with a job id prints one job's tree, and a component name prints where each job puts it. It is the only source for this content. Each job's `source_file` points here.

The job ids, which `scripts/check-rule-sync.mjs` checks against each job's `source_file`: `JOB-CONTEXTUAL-INFO`, `JOB-TRIGGER-ACTION`, `JOB-EXPOSE-ACTIONS`, `JOB-LABEL-CONTENT`, `JOB-REPRESENT-USER`, `JOB-DISPLAY-DATA`, `JOB-CONFIRM-DESTRUCTIVE`, `JOB-TRANSIENT-FEEDBACK`, `JOB-LOADING-STATE`, `JOB-EMPTY-CONTENT`, `JOB-MULTISTEP-GUIDE`, `JOB-DATA-ENTRY`, `JOB-SWITCH-VIEWS`, `JOB-NAVIGATION-POSITION`, `JOB-OVERLAY-INTERACTION`, `JOB-CONTAIN-CONTENT`, `JOB-SECONDARY-CONTENT`, `JOB-CHOOSE-FROM-LIST`, `JOB-ACCEPT-TEXT`, `JOB-BINARY-PREFERENCE`, `JOB-VISUALIZE-DATA`, `JOB-ANSWER-CHOICE-QUESTION`, `JOB-ANSWER-SCALE-OR-RANK`, `JOB-SHOW-POLL-RESULTS`, `JOB-TUNE-VALUE`.

**Component specs:** when a pick has no shadcn component and agents hand-build it, the spec lives in `references/`. `references/stepper.md` (the Stepper that `JOB-MULTISTEP-GUIDE` picks); `references/motion-morphs.md` (the core eight morphs), `references/motion-tray.md` (a tray and its lifecycle), `references/motion-context.md` (shared element context, chart range change, collapse to indicator, small state changes); `references/motion-logic.md` (the code for the parts that are easy to get wrong: reading motion tokens, reduced motion; copy it when you build a morph). Pick the morph with `vois-patterns/references/motion.md` first.

**Component names:** `data/component-names.json` maps every component in the UI SDK behavior inventory to its canonical name, its shadcn/ui source and its Vois registry item, with a status (`have`, `covered`, `build`, `compose`, `defer`, `skip`).

**Behavior cards (pilot):** After you pick a component, read its card if one exists: `behaviors/<id>.md` for Tabs, Dialog, Combobox, Popover, Accordion, Toggle group, Alert dialog, Menubar, Pagination, Toast, Navigation menu, Calendar, Progress, Separator, InputOTP, Carousel, Drawer, Resizable, Dropdown menu, Hover card, Input, DataTable, Button, Select, Checkbox, Switch, Radio group, Slider, Tooltip, Command, Field, Panel layout, Card, Swatch picker, Segmented control, Collapsible, Scroll area, Textarea, Specialized inputs, Icon button, Button group, Input group, Choice list, Choice card, Stepper, Panel, Inspector, Questionnaire, Spinner, Avatar, Avatar group, Avatar upload, Badge, Page grid, Range slider, Slider field, Number field, XY pad, Angle field, Anchor picker, Color picker, Gradient editor, Alert, Table and Chart so far. A card lists how the component must behave (keyboard, focus, state, accessibility), each line with an ID like `BHV-TABS-004` and a support tag. Each card's basis says what the tags were checked against: the library for most cards, or the Vois source for cards about a piece Vois builds itself (Button, Card, Field, Input, Combobox, Specialized inputs, Icon button, Button group, Input group, Stepper, Panel, Questionnaire, Spinner, Avatar upload, Badge, Page grid, Table, Chart and the eight value controls from Range slider to Gradient editor). `native` means that thing does it, so do not undo it. `differs` means it does something else, so read the note: where the library leaves a gap and the Vois item fills it, the row is `differs` with evidence from the Vois file. `supply` means nothing in the stack does it and you build it; where an older card tags a Vois-built behavior `supply`, its note names the Vois item. `decide` means a product or design choice is open, so ask. `unchecked` means nobody has checked the library yet, so test it before you rely on it. If there is no card, the component has no written behavior rules yet, so say so and do not invent them. `behaviors/<id>.json` is the source and the `.md` is generated. `node vois-components/scripts/behaviors.mjs` checks them, and `--write` rebuilds the `.md`.

---

## Relationship to Other Skills

**Read `vois-patterns` first.** That skill determines the container type — settings page, form, table, dialog. Once you know the structure, come here to pick the specific components that fill it.

**`vois-dataviz` for charts.** `JOB-VISUALIZE-DATA` picks the container (Card, Tabs, filter row, states). The chart form, chart colors, honesty rules and dashboard structure come from `vois-dataviz`.

**`vois-fields` for specialized inputs.** `JOB-ACCEPT-TEXT` picks the component (Input, Textarea, InputOTP). For an email, phone, URL, postal code, name, VIN, driver's license, SSN, money, percent, date or one-time code value, a prefilled value or a record picker, `vois-fields` gives the input type, keyboard, autofill, check timing and privacy handling. A one-time code input must take a pasted or autofilled whole code.

**Read `vois-tokens` after.** Once components are selected, `vois-tokens` handles tokens, spacing, animation, and accessibility implementation.

**Righter for all copy.** Component labels, empty state messages, button text, error copy — all of it is checked with `righter` once the code is saved (which calls `vois_get_microcopy` first when that tool is available). This skill says nothing about words.
