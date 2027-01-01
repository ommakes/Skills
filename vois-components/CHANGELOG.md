# Changelog

All notable changes to the `vois-components` skill will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.97.1] - 2027-01-01

### Changed
- `references/motion-morphs.md` and `references/motion-logic.md` start with a contents list. The easing token and the reduced-motion crossfade, the same in every section, are in Shared rules once. Section numbers and every code block are the same.
- `references/motion-tray.md` leaves the layout timings of the resize test to `prds/tray-benchmark/`.

---

## [1.97.0] - 2027-01-01

### Changed
- A component lookup (`query.mjs <Component>`) starts with a short motion check, taken from `vois-patterns/references/motion.md`. It says when to open that file, so a one-button change gets a motion check without reading it whole.
- The lookup names the survey guides (`questionnaires.md`, `questionnaire-ui.md`) for a survey component or job, and the conversion guide and rules for a name such as `UpgradeDialog`. An ordinary form or dialog prints neither. `--json` has both as `guides`, and `motion`.

---

## [1.96.0] - 2027-01-01

### Changed
- **Error or focus, never both** (`DS-A11Y-018` in `vois-tokens`). The cards for InputGroup, InputOTP, Input, Textarea, NumberField, Select, Checkbox, RadioGroup, Switch, ChoiceList, ChoiceCard and ColorPicker say that a control in error shows the focus look while it has focus, and that the error look comes back when focus leaves. InputGroup's order is now disabled, focus, error, prefill, hover.

---

## [1.95.0] - 2027-01-01

### Changed
- The `Chart` card and its lookup entry use the new chart colors, `--chart-1` to `--chart-8` and `--chart-muted`. They said Vois had none.

---

## [1.94.0] - 2027-01-01

### Changed
- The `Table` and `DataTable` cards cover the frame, the table inside a Card, and the new row heights. The `DataTable` card adds `expanded`, for more about a row under it, and says to keep the full record in a drawer.

## [1.93.0] - 2026-12-31

### Changed
- Separator and Stepper cards: a meaningful separator, and the line to a step that isn't done, are `--border-subtle`. They were the strong gray of a control. The Separator card says to pair the line with a heading or space.
- The cards and references use the new token names, `--border-interactive` (was `--border-default`) and `--bg-surface` (was `--bg-card`).

---

## [1.92.0] - 2026-12-31

### Added
- `Table` and `Chart` have registry items (`vois-table`, `vois-chart`) and behavior cards. The lookup finds both, and `JOB-DISPLAY-DATA` and `JOB-VISUALIZE-DATA` name them. Before, both had only a shadcn source, so an agent built its own.
- `LOOKALIKE-015` (a hand-built table) and `LOOKALIKE-016` (a hand-drawn or bare Recharts chart).

### Changed
- The `DataTable` card says when to use `Table` instead by row count, bulk actions, row actions and paging. It no longer says `Table` can't sort.
- The `Table` and `DataTable` cards say that numbers are in the mono font, what turns it on, and where the font comes from. The `Segmented control` card has the new soft edge, its contrast, and when to ask for the stronger one.
- The `Checkbox` card says when the box is 18px and when it is 24px (`DS-COMPONENT-010`), and the lookup returns that rule for a checkbox. The `Table` and `DataTable` cards say the same for theirs.

---

## [1.91.0] - 2026-12-31

### Changed
- `query.mjs` takes several names in one command (`--local . Dialog Button`), so nobody needs a loop.
- Run the lookup alone, as one plain command: many setups block variables, loops and pipes. When it can't run, open this skill instead.
- When neither the project nor the registry has the component, `query.mjs --local` says to ask before building one. It still said to build it and record why.

---

## [1.90.0] - 2026-12-31

### Changed
- The build route, near the top, with `vois-tokens` as the next skill.
- A small change (one control or component, or a fix on a screen that already exists) goes to the lookup, `scripts/query.mjs`, not to a chain of whole skills. The description and every route block say so.
- When nothing fits, stop and ask before building a new component. It used to allow a new one if the reason was recorded. The section says what counts as nothing fitting, what the question holds, and what to do when nobody can answer. `query.mjs` says it too when it finds no match.
- Script paths: where they start, and what to put in front from the app's folder.

---

## [1.89.0] - 2026-12-30

### Changed
- `Alert` card: one trailing control with a soft fill (`BHV-ALERT-005`), and top or bottom placement (`BHV-ALERT-006`).

## [1.88.0] - 2026-12-30

### Added
- `Alert` behavior card, and the registry item `vois-alert` for an inline message that stays on the page.

## [1.87.0] - 2026-12-30

### Added
- Button type table, download as an icon button, and period picking with a Select.

## [1.85.0] - 2026-12-29

### Changed
- Behavior cards for `carousel` and `anchor-picker` (your own handlers), `number-field` (decimal comma), and `color-picker` and `swatch-picker` (form posting).

## [1.84.0] - 2026-12-29

### Changed
- Behavior cards for `amount-field` (pasted amounts), `avatar-upload` (the file a form posts) and `questionnaire` (arrow keys no longer advance a Likert battery).

## [1.83.0] - 2026-12-29

### Changed
- `specialized-inputs` behavior card: the inputs now check, format and mask, and cover VIN, money, percent, SSN and driver's license.

---

## [1.82.0] - 2026-12-28

### Changed
- `Filters` (`vois-filters`): one button for every filter of a list, and chips for those in use.
- DataTable: under 600px at most two buttons float before the more menu, and the bulk bar starts at two selected rows.
- DropdownMenu: under 640px it opens as a bottom tray.
- DropdownMenu: every action item has a leading icon.
- Data table behavior card: Open leads the floating row actions on a phone.

---

## [1.81.0] - 2026-12-28

### Changed
- Data table behavior card: tap to select and floating row actions on a phone, and one axis per swipe.

---

## [1.80.0] - 2026-12-28

### Changed
- Data table behavior card: `allRows` keeps the selection through search and filters (`BHV-DATA-TABLE-024`, `043`), and a narrow table shows checkboxes only while selecting (`005`, `042`).

## [1.79.0] - 2026-12-28

### Changed
- Data table behavior card (`BHV-DATA-TABLE-006`): row actions are pinned in a column on a wide table and float over the row on a narrow one.

## [1.78.0] - 2026-12-27

### Changed
- Segmented control: default pointer selection uses a clipped active foreground and fill, with identical label metrics, no separate color tween, and instant accessible fallbacks. Updated the behavior card and directional motion spec.

## [1.77.0] - 2026-12-27

### Changed
- IconButton and ButtonGroup guidance: standard Ghost, Soft and Outlined; use spaced groups for independent icon actions and selection components for persistent choices.

## [1.76.0] - 2026-12-23

### Changed
- Shared selection-control states, compact sizes, standard 40 × 24 switch, filled thumbs and optional decorative I/O markings. Updated input and selection behavior cards.

## [1.75.0] - 2026-12-23

### Added
- Input card, `BHV-INPUT-018`: an empty field, one in use and a filled one look different (soft gray, white with the active edge, white with the light edge).

### Changed
- Input card: `BHV-INPUT-005` names the active edge, and `BHV-INPUT-012` says the label must stay visible because the resting edge is light (vois-tokens `DS-A11Y-004`).
- Textarea, Input group and Number field cards: the focus row (`BHV-TEXTAREA-010`, `BHV-INPUT-GROUP-007`, `BHV-NUMBER-FIELD-011`) names the active edge.

## [1.74.0] - 2026-12-23

### Added
- **Eight behavior cards** for the registry's new value controls: Range slider, Slider field, Number field, XY pad, Angle field, Anchor picker, Color picker and Gradient editor.
- **`JOB-TUNE-VALUE`:** which control to use when someone changes a number, a position, an angle or a color and watches the result. It also says why there is no curve, spring or timeline editor.
- Eight rows in the Quick Reference, and `component-names.json` entries. RangeSlider and ColorPicker move to `have`.

### Changed
- `JOB-CHOOSE-FROM-LIST` names `vois-range-slider`, and sends any-color choices for something a person makes to ColorPicker. SwatchPicker stays the pick for a fixed set.
- The Slider card points to RangeSlider and SliderField (`BHV-SLIDER-002`).
- The test on the length of `query.mjs --jobs` counts the jobs instead of holding 40 lines, because the new job is the 41st.

## [1.73.2] - 2026-12-22

### Changed
- **Tray card:** `BHV-TRAY-011` is now native. The registry keeps the sheet's shadow and top edge while the height moves, so the `motion-tray.md` approach table says how instead of leaving it to you.

## [1.73.1] - 2026-12-22

### Changed
- **CardStack card:** the root row lists every prop with its type, including that `onOrderChange` gets the values back to front, and where to import from. The header row says where the detail sits (above the stack, in the same column). `BHV-CARD-STACK-009` asks for a focus-visible ring on the focused heading. `016` and `017` send the remove confirm to an AlertDialog (JOB-CONFIRM-DESTRUCTIVE). In a blind run of the wallet task (DT-08 in public Skills), 3 of 3 agents passed, but all three guessed these.

## [1.73.0] - 2026-12-22

### Added
- **CardStack card:** removing a card (`BHV-CARD-STACK-014`, the fold away), focus on the new front card (`015`), trays that grow out of the detail's buttons (`016`), and the mistake of removing on one press (`017`). Phase 2 of the card stack plan.
- The `motion-morphs.md` section 7 line, the JOB-OVERLAY-INTERACTION route and the `component-names.json` entry mention the fold away.

## [1.72.0] - 2026-12-22

### Added
- **CardStack card** (`behaviors/card-stack.json`) for the registry's new `vois-card-stack`: a pile of cards where a press brings a card to the front and the front card opens into its detail header as one element. Phase 1 of the card stack plan.
- A route for it in JOB-OVERLAY-INTERACTION, lines in `motion-morphs.md` section 7 and `motion-context.md` section 1 naming the item, and a `component-names.json` entry.

## [1.71.0] - 2026-12-22

### Changed
- **Button relocation is built** (motion-tray.md, Tray lifecycle item 5): the registry's `vois-tray` takes `relocate`, a screen's primary button whose action the tray's step repeats with the same label. The button travels into the step's footer and takes its size, while the tray's top edge rises from the button's row and the rest fades in around it; closing carries it back. The item now says the hand-over can be done by moving the tray's own button, not only with `layoutId`.
- **Reduced motion for a relocated button**: it stays in place on screen while the tray fades in, the same as a tray that would grow from a button. It said the button crossfades in place, which no component did.
- Card `tray`: BHV-TRAY-012 is now native (it was the one row that differed), with new rows BHV-TRAY-022 (reduced motion) and BHV-TRAY-023 (mistake: relocating a button whose action changes). The Tray route and the Tray component note mention `relocate`.

## [1.70.0] - 2026-12-21

### Added
- **A tray that grows out of its button** (motion-tray.md, Tray lifecycle item 2, new): when a button on screen opens the tray, a floating action button above all, the sheet starts as that button's box, corners and fill and grows to its own box in one `--motion-duration-base` move; the button hides while the tray is open, and closing shrinks the tray back into it. The rule did not exist before. Step 2 of the persistent-element plan.
- Tray card rows for the grow from a button (`origin`), its fallback to rising from the edge, and the expand to a full screen (`full` on a TrayStep), and a mistake row for an origin that moves. The old `differs` row now covers only button relocation, which is still not built.
- Routes in JOB-OVERLAY-INTERACTION: the Tray route names `origin` and `full`, and a new one sends a floating action button that opens quick actions to a Tray with `origin`.

### Changed
- Tray lifecycle items after the new item 2 are renumbered (Context stays is 3, Tray or full screen 4, Button relocation 5, Dismiss 6).

## [1.69.0] - 2026-12-21

### Added
- **SharedElement card** (`behaviors/shared-element.json`) for the registry's new `vois-shared-element`: one element in two states that keeps its identity while its position, size, corner radius and content change. Step 1 of the persistent-element plan.
- A route for it in JOB-OVERLAY-INTERACTION (the same element in two states or views), a line in `motion-morphs.md` section 2 naming the item, and a `component-names.json` entry.

## [1.68.1] - 2026-12-21

### Changed
- The root row of the AmountField, NumberRoll, Tray and Button cards now lists every prop, with defaults. In a blind run of the new send-flow design task (DT-07 in public Skills), all three agents reached the right items but had to guess the props, because no card listed them all.

## [1.68.0] - 2026-12-21

### Added
- Button card: `BHV-BUTTON-021` to `BHV-BUTTON-025` for the registry's new `collapsed` mode: the narrowing into a spinner circle, its name and lock, the return on a failure, reduced motion, and a `differs` row for the hand-off, which lives in the send-flow story and not the Button.
- A Button row in `components-rules.json` for a committing button whose surface closes next, last in its list so existing paths keep their index.
- `motion-context.md` section 3 points to the Button and the flow's hand-off.

## [1.67.0] - 2026-12-21

### Added
- Behavior cards for two new registry components that animate with Motion: `tray` (Tray, 15 lines) and `icon-morph` (IconMorph, 8 lines). Like phase 1, they were written to the specs and checked in jsdom; the browser tests run in public Skills CI.
- Drawer card: `BHV-DRAWER-019`, swap steps with a Tray, not a second drawer.
- Job routes: Tray under JOB-OVERLAY-INTERACTION (a short sequence of steps over the current screen) and IconMorph under JOB-TRIGGER-ACTION (an icon button whose action changes in place), last in each tree so existing paths keep their index. Two SKILL.md rows and two `component-names.json` entries.
- `motion-morphs.md` section 4 and `motion-tray.md` section 1 point to the registry items.

### Not covered yet
- The tray's expand into a full screen and the button that hands over into it (motion-tray.md, Tray lifecycle items 3 and 4), and an icon turn that continues from mid-turn. Each is a `differs` row on its card.

## [1.66.0] - 2026-12-21

### Added
- Behavior cards for three new registry components that animate with Motion: `text-morph` (TextMorph, 13 lines), `number-roll` (NumberRoll, 12 lines) and `amount-field` (AmountField, 17 lines). The motion was written to the specs but not yet run in a browser; each card says so.
- Job routes: AmountField under JOB-ACCEPT-TEXT (a money amount that is the screen's main job), NumberRoll under JOB-DISPLAY-DATA (one live number being watched) and TextMorph under JOB-TRIGGER-ACTION (a label that keeps part of its text). Three rows in the SKILL.md table and three entries in `component-names.json`.
- `motion-morphs.md` sections 1 and 3 and `motion-logic.md` point to the registry items that build them, including `vois-motion-logic`, which is generated from `motion-logic.md`.

### Not covered yet
- TextMorph does not roll a number inside a label (section 1 item 7) or cap a title by word count (item 8). Both rows are `differs` on the card with what to do meanwhile.

## [1.65.0] - 2026-12-21

### Changed
- **Two conflicts between the motion specs and the components, settled toward the Family motion the specs come from** (registry 0.48.0).
  - **Drawer timing.** `BHV-DRAWER-012` now says the drawer slides on `--motion-duration-base` with `--motion-ease-standard`, the open and dismiss timing in `motion-tray.md` (Tray lifecycle). It was `--motion-duration-slow` with `--motion-ease-emphasized`, which the tray spec says a sheet does not need. `component-names.json` says the same.
  - **Segmented control slide.** `BHV-SEGMENTED-CONTROL-003` no longer says "do not add a slide". It now matches `motion-morphs.md` (Directional transition), which already asked a segmented control to slide on a pointer press over `--motion-duration-fast` and swap at once from the keyboard. The anatomy note on the indicator says the same. The rules on the row add `DS-ANIMATION-004`, `DS-MOTION-001` and `DS-MOTION-006`.
- `data/retrieval-index.json` rebuilt from the cards.

## [1.64.0] - 2026-12-21

### Changed
- **The last touch-target rows, and the seven design calls from 1.63.0** (registry 0.47.0).
  - New rows from vois-tokens `DS-A11Y-001` (not in the Notion inventory): `BHV-MENUBAR-024`, `BHV-NAVIGATION-MENU-021`, `BHV-TOAST-019` and `BHV-TOGGLE-GROUP-026` (`differs`, with the Vois file as evidence, as on the other library cards), and `BHV-PAGINATION-018` (`native`, Pagination has no library).
  - The library fills the gap now, so these stay `differs` with Vois evidence: `BHV-DROPDOWN-MENU-003` (checkbox and radio items stay open, `closeOnSelect` to close) and `-014` (arrow keys wrap), `BHV-COMMAND-010` (wraps) and `-013` (the first Escape clears the search), `BHV-ACCORDION-001` and `-002` (single and collapsible by default).
  - Vois-built, flipped to `native`: `BHV-CARD-005` and `-006` (a CardLink alone gives the hover look; `interactive` is ignored).
  - Notes only, the behavior is kept on purpose: `BHV-ACCORDION-013`, `BHV-COLLAPSIBLE-011`, `BHV-TABS-003`, `BHV-TOGGLE-GROUP-016` and `BHV-DROPDOWN-MENU-023` (disabled items leave the tab order everywhere, as Radix does), and `BHV-SPINNER-009` (the default stays "Loading").
- The `.md` cards and the retrieval index are rebuilt.

---

## [1.63.0] - 2026-12-21

### Changed
- **Cards follow the components that now match them** (registry 0.46.0). 30 rows that said a component fell short now say what it does:
  - Vois-built cards, flipped to `native`: `BHV-BADGE-003` (48 on touch) and `-004` (a disabled link can't be followed), `BHV-BUTTON-008` (the same for a Button link), `BHV-PAGE-GRID-010` (larger text drops columns) and `-014` (`role="list"`), `BHV-SPINNER-014` (aria-label is read; the mistake is now passing both), and `BHV-QUESTIONNAIRE-009` (NPS shows no answer until one is picked), `-010` (a long answer grows), `-015` (the Vois focus ring), `-019` (bars grow in 250ms and fade under reduced motion), `-022` (required said to screen readers) and `-023` (helpers tied to their field).
  - Library cards, where the Vois item now fills the gap: the row stays `differs` (or moves from `supply` to `differs`), with the Vois file as evidence, as this skill's tags say. `BHV-AVATAR-004` (lazy fetch with `loading="lazy"`) and `-005` (no fallback flash on a swap), `BHV-TOGGLE-GROUP-010` (horizontal by default), `BHV-INPUT-OTP-018` (slots hidden from screen readers), `BHV-ACCORDION-016` and `BHV-TABS-007` (a forceMount panel is hidden while closed), `BHV-ACCORDION-020` (a `level` prop), `BHV-PROGRESS-007` (fills from the right on a right-to-left page), `BHV-SCROLL-AREA-012` (the viewport is a tab stop in Safari too), and the touch hit areas `BHV-CHECKBOX-012`, `BHV-RADIO-GROUP-016`, `BHV-SWITCH-014`, `BHV-SLIDER-017` and `BHV-SEGMENTED-CONTROL-020`.
  - Notes only: `BHV-INSPECTOR-005` and `BHV-AVATAR-UPLOAD-032` (48 on touch), and `BHV-DIALOG-009` and `-020` (only the DialogBody scrolls, so the header and footer stay in view).
- The `.md` cards are rebuilt.

---

## [1.62.0] - 2026-12-21

### Added
- **Card:** `BHV-CARD-018`: do not hide CardAction controls until hover on every device; hide them only on a device with a mouse and show them on focus too (`DS-RESPONSIVE-016`, vois-tokens 1.58.0).
- **Data table:** `BHV-DATA-TABLE-006` and `BHV-DATA-TABLE-036` (row actions never hidden behind hover) now cite `DS-RESPONSIVE-016`, so the detector's finding links to them.
- The retrieval index is rebuilt for the new vois-tokens rules.

---

## [1.61.0] - 2026-12-21

### Added
- **Behavior card `avatar-upload`** for the new registry item `vois-avatar-upload` (registry 0.45.0): a field for setting, changing or removing your own picture or a workspace logo, from the Figma Upload Profile and Logo set. 39 rows, checked against the Vois source. It notes what the field fixes from Avatar's card (no fallback flash on a swap, the glyph waits before it shows) and what you still supply (the upload itself, drag and drop, cropping, a server-side type and size check).
- `JOB-REPRESENT-USER`: a branch for "the person sets, changes or removes their own picture, or a workspace or team logo", answered by AvatarUpload. The retrieval index is rebuilt.
- `component-names.json`: AvatarUpload, outside the Notion inventory, naming its card and registry item.
- **SKILL.md:** the card list names the new card, and the Quick Reference has a row for AvatarUpload.

---

## [1.60.0] - 2026-12-21

### Added
- **Behavior cards for the last four registry components without one:** `spinner`, `avatar`, `badge` and `page-grid` (52 cards in all, 71 new rows). Every registry item now has a card. Avatar starts from its Notion UI SDK inventory page and is checked against the pinned Radix source (`@radix-ui/react-avatar` 1.3.1) and `vois-avatar`. Spinner, Badge and Page grid are outside the inventory and are written from the DS rules, `JOB-LOADING-STATE`, `JOB-LABEL-CONTENT` and `vois-tokens` `references/grid.md`, checked against the Vois source.
- `component-names.json`: Avatar, Spinner, Badge and PageGrid name their cards.
- `JOB-DISPLAY-DATA`: the cards-in-a-grid branch names PageGrid, so the new card is reachable by job (the `retrieval.mjs` check from 1.59.0). The retrieval index is rebuilt.
- **SKILL.md:** the card list names the new cards, and the Quick Reference has rows for PageGrid, Badge and Avatar.
- **Spinner waits before it shows** (registry 0.44.0). The card records the decision: no spinner for a wait under 400ms, and a spinner that did appear stays at least 500ms when driven by `useDelayedLoading` (`BHV-SPINNER-005`, `017`, `018`). The Button locks at once and shows its spinner on the same 400ms and 500ms (`BHV-BUTTON-020`, `BHV-ICON-BUTTON-004`, `BHV-BUTTON-003`, `009` and `BHV-SPINNER-007` updated).

### Found by the cards (tagged `differs`, no component changed)
- **Avatar:** `loading="lazy"` does nothing, because Radix fetches the photo with `new Image()`; a new `src` unmounts the photo and shows the fallback until it loads; the status callback gives no reason.
- **Badge:** a badge link or button keeps a 44 hit area on a coarse pointer; a link with `aria-disabled` can still be followed from the keyboard.
- **Spinner:** the default spoken text is only "Loading"; an `aria-label` passed to it is lost.
- **Page grid:** the list has `list-style: none` and no `role="list"`; the `--item-min-*` tokens are px, so larger text does not drop the column count (`DS-GRID-008`); the class queries repeat the breakpoint numbers; outside a container the cap stays narrow.

---

## [1.59.0] - 2026-12-21

### Added
- **Every component with a behavior card is now the answer to some job.** Twelve had a card and a registry item but no job named them, so an agent that picks by job, as vois-router asks, never reached them. New or extended branches:
  - `JOB-SECONDARY-CONTENT`: Resizable for panes the person resizes by dragging (with the `DS-SPLIT` rules), NavigationMenu for a site's top-bar links, and PanelLayout and Inspector in the persistent Panel branch.
  - `JOB-EXPOSE-ACTIONS`: Menubar for a bar of command menus.
  - `JOB-CONTAIN-CONTENT`: Collapsible, Carousel and Separator.
  - `JOB-ACCEPT-TEXT`: InputGroup and SpecializedInputs by name. `JOB-CHOOSE-FROM-LIST` and `JOB-BINARY-PREFERENCE`: ChoiceList and ChoiceCard by name (they named only the registry items, which the index does not read as the components).
- **SKILL.md Quick Reference:** a row for each of them.
- `retrieval.mjs` fails when a component with a card is named by no job's decision tree, so this cannot come back. Before, `query.mjs --audit` listed it but nothing failed. The retrieval index is rebuilt.

### Changed
- `retrieval.test.mjs`: the single-placement example is now any component one job names; Accordion is named by two jobs since the Collapsible branch.

---

## [1.58.0] - 2026-12-21

### Added
- **Behavior cards for the 14 registry components that had none:** `segmented-control`, `collapsible`, `scroll-area`, `textarea`, `specialized-inputs`, `icon-button`, `button-group`, `input-group`, `choice-list`, `choice-card`, `stepper`, `panel`, `inspector` and `questionnaire` (48 cards in all). Segmented control, Collapsible, Scroll area and Textarea start from their Notion UI SDK inventory pages and are checked against the pinned Radix source (`@radix-ui/react-toggle-group` 1.2.1, `react-collapsible` 1.2.1, `react-scroll-area` 1.4.0) and the Vois files. The other ten are outside the inventory and are written from the DS rules, the vois-fields field table, the stepper reference and the questionnaire path, checked against the Vois source.
- `component-names.json`: each of these components names its card. PollResults names the questionnaire card, which covers the whole `vois-questionnaire` item.
- **SKILL.md:** the card list names the new cards.

The cards tag what the components do not do yet as `differs` rather than fixing them here: Segmented control's hit area has no coarse-pointer step, Scroll area gives no way to put tabIndex or a name on its viewport, and the questionnaire's NPS range shows 5 before any answer, its long text does not grow, its result bars run 400ms and cut in under reduced motion, and no part sets `aria-required`.

---

## [1.57.3] - 2026-12-21

### Changed
Twelve older behavior cards rechecked against the library versions Vois pins, not the git commits they were first checked against: accordion, alert-dialog, dialog, menubar, navigation-menu, popover, progress, separator, tabs, toast and toggle-group (radix-ui 1.8.1, from `radix-ui/primitives@eb3a2b7`), and input-otp (input-otp 1.5.0, from `guilhermerodz/input-otp@3daad8f`). Each basis names the package versions and the Vois file. Evidence now cites the installed `dist/index.mjs` or the Vois file. Read from code; nothing was run in a browser.
- **Tag changes:** `BHV-ACCORDION-007` and `BHV-POPOVER-020` are `native` (were `unchecked`). `BHV-DIALOG-002`, `-005` and `BHV-TABS-019` are `differs` (were `unchecked`); `BHV-DIALOG-011` is `supply`. `BHV-DIALOG-003`, `BHV-MENUBAR-009`, `-012` and `BHV-NAVIGATION-MENU-003` are `native` (1.4.1 adds `activationMode="manual"`). `BHV-ACCORDION-016`, `BHV-TABS-007`, `BHV-DIALOG-012`, `-014`, `-017`, `BHV-NAVIGATION-MENU-007`, `BHV-TOGGLE-GROUP-010`, `-013`, `-014`, `BHV-INPUT-OTP-002` and `-006` are `differs`; `BHV-DIALOG-013` and `BHV-INPUT-OTP-018` are `supply`; `BHV-SEPARATOR-007` and `BHV-INPUT-OTP-021` are `differs` with Vois evidence.
- **Text fixed:** `BHV-MENUBAR-005` (the arrow toward a submenu opens it), `BHV-NAVIGATION-MENU-019` (warns against margin on the content, not padding), `BHV-TOAST-009` (Tab goes newest first), `BHV-TOAST-017` (an empty altText renders nothing and logs an error; it does not throw), `BHV-INPUT-OTP-013` (maxLength is required and sets the length).
- **Notes fixed:** among others, toast `duration` 0 on one toast falls back to the Provider's; the toast region stays in the page; Radix sets no default orientation or page direction on tabs and toggle group; the alert dialog's outside-press block can't be turned off; dialog scroll lock comes from the Overlay; no Title warning in this version.
- `BHV-ALERT-DIALOG-003` also cites `DS-MODAL-006`, as `BHV-DIALOG-006` does.

---

## [1.57.2] - 2026-12-20

### Changed
From the Dec 20 review of each behavior card against its component:
- **Rows that told a builder the wrong thing:** `BHV-DROPDOWN-MENU-016` is gone (it asked for a submenu Escape fix that vois-dropdown-menu already has, and row 018 says so). `BHV-ALERT-DIALOG-019` no longer says the alert dialog is never a sheet: it is one below 768px.
- **Rows behind the code:** `BHV-PAGINATION-003` is `supply` (the caller passes disabled at each end). `BHV-ALERT-DIALOG-022`, `BHV-DIALOG-018`, `BHV-INPUT-OTP-012` and `BHV-PROGRESS-005` are `differs` with evidence from the Vois file. `BHV-INPUT-005`, `-010`, `-011` and `BHV-COMBOBOX-029` are `native` with evidence. `BHV-SWATCH-PICKER-017` says why the swatch picker keeps `title` (a Tooltip would close on each arrow move and take the first Escape), as a stated exception to `BHV-TOOLTIP-021`, and `BHV-TOOLTIP-013` says why a skip-delay open still fades. Notes fixed on `BHV-ALERT-DIALOG-015` (use a plain Button with loading, since AlertDialogAction closes on click), `BHV-PROGRESS-001`, `BHV-DRAWER-014`, `BHV-CHECKBOX-005` (unlike the switch, it does not submit), `BHV-NAVIGATION-MENU-014`, `BHV-TABS-009` and `BHV-HOVER-CARD-005`. `BHV-CALENDAR-019` gives 48 on a coarse pointer, `BHV-TOAST-012` lists the five Vois variants, and `BHV-CAROUSEL-007` cites `DS-ANIMATION-003` and `-004`.
- **New row:** `BHV-COMBOBOX-034`, the chosen option starts highlighted and is read first in single mode. The combobox basis says its browser tests passed in public CI.
- **SKILL.md:** says what a support tag is checked against (the library, or the Vois source for Vois-built pieces), and notes that the registry DataTable draws its own skeleton rows.
- `motion-morphs.md` Directional: the inline end and start, flipped for right-to-left, as `DS-MOTION-009` says for pages. `motion-context.md` shrink into depth: an element, never a whole page.

---

## [1.57.1] - 2026-12-20

### Changed
- Resizable card: `BHV-RESIZABLE-005` says the arrow step is 5% of the group, since the card warns that a bare number means pixels. `BHV-RESIZABLE-021` says keyboard focus shows the focus ring, as `DS-SPLIT-001` now does.

---

## [1.57.0] - 2026-12-20

### Added
- **Resizable card: eight rows for the new vois-tokens resizable panel rules (`DS-SPLIT`).** Escape cancels a drag (supply), right-to-left arrow keys (unchecked: the library's group keys do not flip), focus moves to the divider when a focused panel collapses (supply), the hover color waits for a short rest (supply: the library reports hover at once, and `vois-resizable` adds the wait in registry 0.43.1), a panel at zero is inert and rail icons get tooltips (supply), `aria-valuetext` (supply), and two mistakes: a transition on a panel's size, and a divider kept on a phone.

### Changed
- Every Resizable row that a `DS-SPLIT` rule covers names it, and the persistence row points to the cookie recipe in `vois-tokens/references/resizable-panels.md`.
- `data/retrieval-index.json` rebuilt.

---

## [1.56.1] - 2026-12-20

### Changed
- The Calendar behavior card links its date lines to the new date rules in `vois-tokens` 1.55.0: `BHV-CALENDAR-014` (today marked) to `DS-DATE-005` (today is the user's today), and `BHV-CALENDAR-015` and `-020` (Date objects, convert at the edge) to `DS-DATE-007` (plain dates stay `YYYY-MM-DD` text). The range picker rules built on top of the card are in `vois-fields/references/dates.md`.
- `data/retrieval-index.json` rebuilt: it now carries the 13 `DS-DATE` rules and the 14 new `FIELD-DATE` and `FIELD-RANGE` rules.

---

## [1.56.0] - 2026-12-20

### Added
- **Skeletons: Use skullet.** A new section in `SKILL.md`. For "Page load or content fetch" on the web, build the skeleton with the `skullet` library instead of hand-drawing boxes. It measures the real content, so the skeleton takes the exact space and nothing moves on reveal. The section covers `data` and `sample`, one layout rather than two copies, wrapping only what waits (table rows, not headers), `id` and `label`, `SkeletonSuspense` and `loading.tsx`, the `--skullet-*` style variables pointed at tokens, `--skullet-animation: none` under reduced motion, pinning the pre 1.0 version, and the non-web fallback.

### Changed
- The two Quick Reference rows for page load and table first load name skullet.

---

## [1.55.2] - 2026-12-20

### Changed
- `retrieval-index.json` is rebuilt for vois-tokens 1.54.0, so `query.mjs` packets carry its new page transition rules (`DS-MOTION-008` to `DS-MOTION-012`) and `DS-A11Y-038` among the global rules.

---

## [1.55.1] - 2026-12-20

### Changed
- **The behavior cards follow the registry's reduced-motion crossfade** (registry 0.43.0). Alert Dialog, Tooltip, Drawer, Navigation Menu, Accordion and Menubar now say the part fades in place under reduced motion instead of appearing and going at once. Carousel says a button's jump fades the slides in and a key press stays instant. Switch says the thumb moves at once while the track color still fades. Card says the fill still fades while the edge and shadow change at once. Menubar's note no longer says reduced motion hides the hover-switch problem, because the old menu now fades out there too.

---

## [1.55.0] - 2026-12-20

### Changed
- **Reduced motion never cuts a morph.** Five of the morph specs said "instant swap" under reduced motion (label morph, number ticker and typed input, icon morph, reorder, status button), and the crossfades the others asked for were cut by the old global `0.01ms` block anyway. Every morph, tray and context spec now crossfades or fades in place over `--motion-duration-fast`, with no travel, scale or rotation (`DS-ANIMATION-004`). Only a change that follows a finger or a key, or updates faster than the fade, swaps at once. A tray still resizes at once while its content crossfades.
- `motion-logic.md`: new `readFadeMs()` reads `--motion-duration-fast` and is not zeroed by reduced motion, because it times the crossfade that replaces movement. `readMotionMs` still gives 0 under reduced motion. `planIconChange` returns `fade` (opacity only) under reduced motion instead of `none`. The tests cover both.

### Not changed yet
- The registry components and their behavior cards still turn motion off with `motion-reduce:transition-none` or `motion-reduce:animate-none`, so under reduced motion they cut. They move to the crossfade in a follow-up, with their browser tests.

---

## [1.54.0] - 2026-12-19

### Changed
- The Combobox card describes the built `vois-combobox` (registry 0.41.0): a button that opens a Vois Popover with a Vois Command search field and list, the shadcn/ui recipe, not the Base UI combobox the draft described. Rows the component does itself are `native` with evidence. Chips, a clear button, a create option, select-all, a read-only mode and server results are `supply`, because they are not built. The anatomy lists the built parts, and Select joins notFor for short lists.
- `data/component-names.json`: Combobox is `have`, with `vois-combobox`.

## [1.53.2] - 2026-12-19

### Fixed
- `BHV-ALERT-DIALOG-010`'s note said focus lands on the content when there is no AlertDialogCancel. Radix moves focus nowhere then: it stays on the control that opened the dialog. The note says so, and adds that Cancel should come first so the tab order starts with it.
- The SKILL.md loading rule said to set `aria-busy` and stopped there. It now also asks for the polite announcement after about a second (`DS-A11Y-037`), which the registry Button's `loading` prop has made since registry 0.39.0.

---

## [1.53.1] - 2026-12-19

### Changed
- Five card rows move to `native` (four from `differs`, `BHV-BUTTON-010` from `supply`), because the registry items now do what the rows ask (registry 0.39.0): `BHV-BUTTON-002` (Button's type defaults to `button`), `BHV-BUTTON-010` (Button announces loading after about a second), `BHV-SWITCH-007` (Enter submits the form and never toggles a Switch), `BHV-TOOLTIP-002` (Tooltip opens after a short hover delay and follows an outer TooltipProvider) and `BHV-COMMAND-019` (CommandDialog names its search field). `BHV-BUTTON-018` now warns against leaving type off the submit button. `retrieval-index.json` is rebuilt.

---

## [1.53.0] - 2026-12-19

### Added
- Behavior cards for Button, Select, Checkbox, Switch, Radio group, Slider, Tooltip, Command, Field, Panel layout, Card and Swatch picker (`behaviors/<id>.json` with the generated `.md`), the 12 registry items with real behavior and no card. The nine that are in the Notion UI SDK inventory take their behaviors from it. Panel layout, Card and Swatch picker take theirs from the DS rules and each item's own notes. Every support tag was checked against the Vois source and, where the item is built on one, the Radix or cmdk source at the versions `registry/package-lock.json` pins. Nothing was run in a browser.
- `component-names.json` names each card, and `retrieval-index.json` is rebuilt, so `query.mjs` packets carry the new cards and the rules they cite.

### Notes
- Several `differs` rows record where the registry item does not do what the card asks, so a reader is warned until the item is fixed: Button submits a form by default, Enter toggles a Switch, Tooltip opens with no delay and ignores an outer TooltipProvider, StepSlider submits its step's position, CommandDialog gives its search field no name, a full screen Panel layout leaves the page outside its row reachable, and a disabled Card keeps a router link's href.

---

## [1.52.0] - 2026-12-12

### Added
- `scripts/inventory.mjs` finds what a project already has before you install or build a component. It reads `components.json` and the tsconfig paths, walks the component folders, and finds a component by its name, by its file name, or as a wrapper that renders it. It reports `match`, `ambiguous` (two or more equally good candidates, none picked) or `not_found`, with the import line, and says when the scan was incomplete. It reads files as text. If the project has its own `typescript`, it uses that parser instead, and a test keeps the two in agreement. It reads only inside the project: a link, or an alias that climbs out of the folder, is not followed, and a skipped link, a file over 300 KB or an unreadable file marks the scan INCOMPLETE so a missing name is not read as proof. Loading the project's own `typescript` runs that package's code, so the output names the file it loaded and `--no-ts` keeps the scan to text. Nothing is installed.
- `query.mjs --local <project dir> <Name>` puts the project's answer before the Vois packet, with `source` (`local`, `registry` or `none`) and what to do next. A name the Vois index does not list is found too. `--local <project dir>` alone lists the project's components. Exit code 2 now also means the project has two or more equally good components.

### Changed
- "Start From What Exists" step 1 uses it, and the last bullet of step 4 asks for the reason a new component was built.

---

## [1.51.1] - 2026-12-12

### Changed
- The registry address is `registry.voisdesign.com`.

---

## [1.51.0] - 2026-12-12

### Changed
- Install steps use the hosted registry at `registry.vois.design`. One item now brings its tokens, theme and imported items, so no checkout or local build is needed.

---

## [1.50.0] - 2026-12-12

### Changed
- Install steps use the hosted registry at `registry.voisdesign.com`. One item now brings its tokens, theme and imported items, so no checkout or local build is needed.

---

## [1.49.0] - 2026-12-12

### Added
- Start From What Exists: look in the project, then the Vois registry, install the item, and build on it before building anything new.

### Fixed
- DataTable is in the list of behavior cards.
- The lookalikes section no longer points at a registry file the installed skill does not have.

---

## [1.48.0] - 2026-12-11

### Added
- DataTable behavior card: scrolling, pinned header and columns, row actions, truncation, keyboard, focus, states and screen reader behavior, with what the registry item does and what the caller supplies. It covers row opening, keyboard row movement, paging, loading and error states and stacked rows.

## [Unreleased]

### Documentation
- The root README now has a schema of just-in-time retrieval and of how `vois-patterns`, `vois-dataviz`, `vois-components`, `vois-fields`, `vois-tokens` and `righter` fit. It names `query.mjs`, `data/retrieval-index.json`, the 40-line packet and the `LOOKALIKE-001` to `LOOKALIKE-014` rows, and says `vois-loop` and `vois-router` live in the private repo only. No skill behavior changed, so there is no version bump.

---

## [1.47.0] - 2026-12-04

### Added
- `BHV-INPUT-OTP-025`: a rejected code shakes once and the error stays.

---

## [1.46.2] - 2026-12-03

### Fixed
- `BHV-DROPDOWN-MENU-018` no longer lists a fast second Escape as a gap: it closes the menu even while the submenu is still fading. Needs `registry` 0.34.1.

## [1.46.1] - 2026-12-03

### Changed
- **The three `decide` rows from 1.46.0 are decided.** `BHV-DROPDOWN-MENU-007` and `BHV-DROPDOWN-MENU-006` are now `differs`: dropdown submenus use `vois-safe-polygon` (the pointer can cross an item on the way to the submenu however slowly, a stop inside the shape hands over after 50 ms, a turn away at once). `BHV-DROPDOWN-MENU-018` is now `differs`: Escape inside a submenu closes only the submenu and puts focus on its trigger, and a second Escape closes the menu. Each row names the real-browser test that proves it.
- **`BHV-HOVER-CARD-003` is now `native`: hover cards keep Radix's 300 ms close delay** and do not use the safe polygon. `BHV-HOVER-CARD-002` points at it.
- `BHV-DROPDOWN-MENU-017` now says Escape in a submenu closes only the submenu.
- Needs `registry` 0.34.0 (`vois-dropdown-menu` with the safe polygon, and Escape in a submenu).

Port to the public mirror after this merges: the cards, and with them the registry change, are shared content.

## [1.46.0] - 2026-12-03

### Added
- **Two behavior cards: `dropdown-menu` and `hover-card`.** Both come from the UI SDK inventory (the Menu and Hover Card pages). Each row was checked against radix-ui 1.8.1, and the ones that say so were also run in a real browser. `dropdown-menu` has 36 rows and 3 common mistakes. `hover-card` has 18 rows and 1.
- **Where Radix does something other than the SDK page says** (`differs`, with the proof in each row): checkbox and radio items close the menu; arrow keys do not wrap; disabled items are skipped by the keys and by typeahead; Escape in a submenu closes the whole menu (the row has a tested fix); the submenu hover wait is fixed at 100 ms; the outside-press default already makes the page inert; a hover card removes everything inside it from the tab order, so Tab cannot reach it; a tap on a hover card link can still open the card through focus.
- **Two `decide` rows.** `BHV-DROPDOWN-MENU-007` and `BHV-HOVER-CARD-003` ask whether dropdown submenus and hover cards should use `vois-safe-polygon`, as the menubar does. A third, `BHV-DROPDOWN-MENU-018`, asks whether Escape in a submenu should close only the submenu (the SDK) or the whole menu (Radix, and what `DS-A11Y-036` asks for). None is decided. No component changes with this card.
- `component-names.json` names the new cards for `HoverCard` and `DropdownMenu`, and `retrieval-index.json` is rebuilt. `query.mjs` now prints the card for both.

### Notes
- The Menu page also covers the context menu. `vois` has no context-menu item, so those rows are `supply`. Radix has `ContextMenu`, and the rows say what it does.
- No registry change. No script change.

Port to the public mirror after this merges: the cards and data files are shared content.

## [1.45.6] - 2026-12-03

### Changed
- **Menubar card: hover switching is a safe polygon, not a safe triangle.** `BHV-MENUBAR-011` now says what the UI SDK Menubar page says (a trigger the pointer is only passing over on its way into the open menu does not take the menu) and how `vois-menubar` does it: the pointer is held inside the hull of its last position and all 4 corners of the open menu, the hull is drawn again on each move, a pointer that stops inside it switches after 50 ms, and nothing waits to close. A triangle to the 2 nearest corners is not enough, because a popup that opens under a wide trigger has a straight path that leaves it.
- **New rows.** `BHV-MENUBAR-022` (`decide`) is the 50 ms. The UI SDK gives no number, and the figure comes from a design post that quotes a CHI 2015 study that was not checked here. `BHV-MENUBAR-023` (`differs`) says moving to the next menu, by pointer or arrow key, leaves the next menu open. With the exit animation every Vois menu has, Radix closed the whole bar when you hovered from File to Edit, and the new menu with it. Reduced motion hid it. `vois-menubar` fixes it.
- Needs `registry` 0.33.0 (`vois-menubar` and the new `vois-safe-polygon` item).

Port to the public mirror after this merges: the card is shared content.

## [1.45.5] - 2026-11-30

### Changed
- Reverted the 1.45.x thinning of `SKILL.md` (112 lines back to 176): the Quick Reference, icon walk-through, a11y rows and behavior card list are restored to their 1.44.9 text. The retrieval tooling (`query.mjs`, the index, `ruleLinks`) is unchanged and still available.
- Why: a 45-task run of the `skills` arm showed no saving from the thinned text. Old 178-line text: pass 91.1%, mean cost $0.173, median input 137,193 tokens. Thinned text: pass 93.3%, $0.207, 150,785. One sample per task, so the pass rates are a tie and the cost gap is within noise, but there is no saving to keep. The restored text is the 1.44.9 version that was measured, not the older 224-line text, which predates later fixes. One line from the thinned file stays: the list of `JOB-*` ids that `validate-data.py` checks against each job's `source_file`.

## [1.45.4] - 2026-11-30

### Fixed
- **`DS-A11Y-029` (tooltip), `DS-A11Y-031` (helper and error text) and `DS-A11Y-033` (data table name and headers) were in no component's packet.** Their text says "tooltip", "input" and "table" in lowercase, so the whole-word match never linked them. `component-names.json` has a new `ruleLinks` list that links one rule to the components it governs (Tooltip; Input, Textarea, Select, Combobox; Table, DataTable). `retrieval.mjs` reads it, shows the link as `authored`, and reports a missing rule, a missing component or a wrong type as an error that adds nothing. No packet grew past 40 lines.

## [1.45.3] - 2026-11-27

### Fixed
- **`query.mjs IconButton` (and ButtonGroup, SwatchPicker, DataTable, InputGroupButton) said "not a component in the index … say the skills have no rule".** 1.45.0 made `query.mjs` the way to look a component up, but nine `registry:ui` items had no entry in `component-names.json`. They are now under `outsideInventory`: IconButton, ButtonGroup, InputGroup, SwatchPicker, ChoiceList, ChoiceCard, PageGrid, PanelLayout and Inspector, each with its registry item. InputGroupButton (covered by InputGroup) and DataTable (no registry item) are added because job trees recommend them by name. `JOB-TRIGGER-ACTION` now lists IconButton and ButtonGroup, and `JOB-DISPLAY-DATA` lists DataTable.
- **`retrieval.mjs` fails when a `registry:ui` item is not some component's `registry`,** so a new registry item cannot again be unreachable by name. Theme and lib items are not checked, and the check is skipped without a `registry/` folder. Two components that name the same registry item also fail.
- **"see Job 8", "Job 15", "Job 6", "Job 5" and "Job 1" are `JOB-*` ids** in `components-rules.json` (six recommendations), `SKILL.md` ("Icons in Labeled Buttons") and the registry. The number table went in 1.45.0 and `query.mjs --job` resolves only ids. `retrieval.mjs` now fails on a job or lookalike that cites a job by number (`Job 8`, `Jobs 22`, `JOB 8`, `Job #8`, `Job-8`, or after a line break); lowercase "job 5 of the batch" is not a citation.
- **A symlinked install, or a path with a space, no longer makes `query.mjs`, `retrieval.mjs` or `behaviors.mjs` print nothing and exit 0.** The entry-point check compared `process.argv[1]` with `import.meta.url` as raw strings. `npx skills add` links a skill as a symlink, so Node gives the script its real path and `argv[1]` the link path, and a path with a space or `%` is percent-encoded in the URL. Either way the script skipped `main()`, and an agent read the empty output as "no findings". Both sides now go through `realpathSync`, as `elevation-map.mjs` already did. An `argv[1]` that does not resolve (an import from `node -e` with arguments) no longer runs `main()`. `scripts/entry-points.test.mjs` runs every skill CLI from its real path, through a symlink and from a path with a space, `%` and `#`, and requires the same output each time. It also imports each one with another file as `argv[1]` and requires that nothing runs.
- The index `note` names all six sources; it left out `patterns-rules.json` and `fields-rules.json`.

`component-names.json`, `components-rules.json`, `retrieval-index.json`, `query.mjs`, `retrieval.mjs` and `retrieval.test.mjs` are shared code: port them to the public mirror byte for byte.

---

## [1.45.2] - 2026-11-26

Mirrors the public `ommakes/Skills` 1.44.7 (PR 211); private takes the next patch after 1.45.1.

### Changed
- **`SKILL.md` again states what to use for a raw button with its own focus ring (`LOOKALIKE-001`).** The thin lookalikes paragraph named the case and dropped the "use instead" line. That line is back, and only that line: Button, `variant="link"` for text, `asChild` as a trigger, IconButton with its required `label`, InputGroupButton inside a field, or the registry's `vois-button`. The line listing the 24 job ids stays.

---

## [1.45.1] - 2026-11-26

Mirrors the public `ommakes/Skills` 1.44.5 and 1.44.6 (PRs 208 and 209). The public mirror numbers these 1.44.5 and 1.44.6 because its `SKILL.md` is thicker; private takes the next patch after 1.45.0.

### Added
- **`LOOKALIKE-014`: a hand-built pill chip** (a `span` or `div` with `rounded-full` or `rounded-md`, horizontal padding and small text, used as a tag, a category or status label, or a chip holding a name) is now a lookalike row that points at Badge (read-only, with a dismiss button for a removable one, `asChild` for a link). Tier `observed`, verification `judgment`. Seen in 2 of 24 retrieval samples in the two 4-task quality reruns of 2026-11-26, both on DT-05, where no row matched. The row names Badge, so it reaches the Badge packet and `DS-COMPONENT-001` joins that packet. `SKILL.md` names the case in its lookalikes paragraph.

### Changed
- **`query.mjs --jobs` carries the 14th strip row inside the 40-line cap.** The "Before you write markup" header continues the `--patterns` and `--fields` line above it instead of taking a line of its own.
- **`LOOKALIKE-013` (palette class for status) says what to use for each case:** a status dot reads the role token directly, a status label is a Badge with a status color, a status message is an Alert with a status role. `DS-COLOR-002` is added to its `rule_ids`, so Badge and Alert packets list it under `validate`, and every packet's `global` line reads 171 where it read 172.
- **`LOOKALIKE-013` now has `components`: Table, Checkbox, List,** so a table with a status dot sees it (Table 34 lines, Checkbox 18, List 14; all within 40). New test pins the row in those packets.
- **A default `--group` packet stays within 40 lines, header and cutoff included.** It lists 38 nodes and says how many remain (`+26 more; add --full`); `--full` still lists every node.
- `data/components-rules.json`, `data/retrieval-index.json`, `scripts/query.mjs` and `scripts/retrieval.test.mjs` are copied as-is from the public mirror (branch `cursor/group-packet-40-lines-4532`, which contains PR 208). `SKILL.md` is hand-edited (the lookalikes sentence); the 24 job-id line stays.

---

## [1.45.0] - 2026-11-26

### Changed
- **`SKILL.md` tells the model to run `query.mjs`** (a plain script, no MCP): `--jobs`, `--job <ID>`, a component name, `--full`, `--id`. "Before You Pick a Component" steps 2 and 3 now say that. They used to point at the Quick Reference table and at reference files that were removed earlier.
- **Cut, and where the content still lives** (not yet measured by a quality run; the 45-task answer-quality comparison was not repeated for these cuts):
  - The 48-row Quick Reference table. Each row is a branch in a `data/components-rules.json` job tree (`--job <ID>`, with the "why not" answers under `--full`).
  - The icon walk-through, group consistency, one icon per button, ellipsis and icon accessibility rules in "Icons in Labeled Buttons": `JOB-TRIGGER-ACTION` tree. The loading, destructive, RTL and copy rules stay, because the data does not carry them.
  - Six rows of "What You Must Supply" (Select, Combobox and Command names, Tabs, Toast, Switch, Checkbox and Radio labels, DropdownMenu and Popover, Spinner and Skeleton, Dialog titles): returned with the rule text in `query.mjs <Component>` (`DS-A11Y-030`, `032`, `034` to `037`, `019`). The Tooltip, Input and Textarea, Table and Icon Button rows stay; `query.mjs IconButton` is not in the index.
  - The behavior card component list and tag legend: `query.mjs <Component>` names the card and counts its rows by tag.
- The thin Lookalikes and Job Index paragraphs from 1.44.4 and the line listing the 24 job ids (`validate-data.py` needs it) are kept. No rule ID or rule content changed; `registry/README.md` and `data/component-names.json` no longer name the removed Quick Reference table.
- Found while checking: `DS-A11Y-029`, `031` and `033` are not linked to any component, so their rows stay in `SKILL.md`.

---

## [1.44.9] - 2026-11-27

### Fixed
- **`query.mjs IconButton` (and ButtonGroup, SwatchPicker, DataTable, InputGroupButton) said "not a component in the index … say the skills have no rule".** `query.mjs` is the way to look a component up, but nine `registry:ui` items had no entry in `component-names.json`. They are now under `outsideInventory`: IconButton, ButtonGroup, InputGroup, SwatchPicker, ChoiceList, ChoiceCard, PageGrid, PanelLayout and Inspector, each with its registry item. InputGroupButton (covered by InputGroup) and DataTable (no registry item) are added because job trees recommend them by name. `JOB-TRIGGER-ACTION` now lists IconButton and ButtonGroup, and `JOB-DISPLAY-DATA` lists DataTable.
- **`retrieval.mjs` fails when a `registry:ui` item is not some component's `registry`,** so a new registry item cannot again be unreachable by name. Theme and lib items are not checked, and the check is skipped without a `registry/` folder. Two components that name the same registry item also fail.
- **"see Job 8", "Job 15", "Job 6", "Job 5" and "Job 1" are `JOB-*` ids** in `components-rules.json` (six recommendations), `SKILL.md` ("Icons in Labeled Buttons") and the registry. The job number table is gone and `query.mjs --job` resolves only ids. `retrieval.mjs` now fails on a job or lookalike that cites a job by number (`Job 8`, `Jobs 22`, `JOB 8`, `Job #8`, `Job-8`, or after a line break); lowercase "job 5 of the batch" is not a citation.
- **A symlinked install, or a path with a space, no longer makes `query.mjs`, `retrieval.mjs` or `behaviors.mjs` print nothing and exit 0.** The entry-point check compared `process.argv[1]` with `import.meta.url` as raw strings. `npx skills add` links a skill as a symlink, so Node gives the script its real path and `argv[1]` the link path, and a path with a space or `%` is percent-encoded in the URL. Either way the script skipped `main()`, and an agent read the empty output as "no findings". Both sides now go through `realpathSync`, as `elevation-map.mjs` already did. An `argv[1]` that does not resolve (an import from `node -e` with arguments) no longer runs `main()`. `scripts/entry-points.test.mjs` runs every skill CLI from its real path, through a symlink and from a path with a space, `%` and `#`, and requires the same output each time. It also imports each one with another file as `argv[1]` and requires that nothing runs.
- The index `note` names all six sources; it left out `patterns-rules.json` and `fields-rules.json`.

The data files and the three scripts are copied byte for byte from the private repo, where they changed in 1.45.3.

---

## [1.44.8] - 2026-11-27

### Fixed
- **`SKILL.md` names all 18 behavior cards.** The list stopped at 15 and left out Carousel, Drawer and Resizable, whose cards came in 1.38.0. The same paragraph says to report "no card" rather than invent rules, so an agent that trusted the list could skip a card that exists. No card, rule or index change.

---

## [1.44.7] - 2026-11-26

### Changed
- **`SKILL.md` again states what to use for a raw button with its own focus ring (`LOOKALIKE-001`).** The 1.44.4 thin named the case and dropped the "use instead" line. That line is back, and only that line: Button, `variant="link"` for text, `asChild` as a trigger, IconButton with its required `label`, InputGroupButton inside a field, or the registry's `vois-button`.

---

## [1.44.6] - 2026-11-26

### Changed
- **A default `--group` packet stays within 40 lines, header and cutoff included.** It was a header, 40 nodes and a cutoff line, so `pricing-pages` (64 nodes) printed 42. It now lists 38 nodes and says how many remain (`+26 more; add --full`). `--full` still lists every node. No index change.

---

## [1.44.5] - 2026-11-26

### Added
- **`LOOKALIKE-014`: a hand-built pill chip** (a `span` or `div` with `rounded-full` or `rounded-md`, horizontal padding and small text, used as a tag, a category or status label, or a chip holding a name) is now a lookalike row that points at Badge (read-only, with a dismiss button for a removable one, `asChild` for a link). Tier `observed`, verification `judgment`. Seen in 2 of 24 retrieval samples in the two 4-task quality reruns of 2026-11-26, both on DT-05, where no row matched; not seen in the 40 builds of the lookalike pass. The row names Badge, so it reaches the Badge packet (17 lines) and `DS-COMPONENT-001` joins that packet. `SKILL.md` names the case in its lookalikes paragraph.

### Changed
- **`query.mjs --jobs` carries the 14th strip row inside the 40-line cap.** The job list was exactly 40 lines, so a 14th row would have broken the cap. The "Before you write markup" header now continues the `--patterns` and `--fields` line above it instead of taking a line of its own, and says "any of the shortcuts below" where it said "any of these". Nothing else in the output moved.
- The lookalikes `description` says `observed` rows come from the lookalike pass or the quality runs, as `LOOKALIKE-013` already did.
- **`LOOKALIKE-013` (palette class for status) says what to use for each case.** A status dot reads the role token directly (`bg-[var(--base-positive)]`), a status label is a Badge with a status color, a status message is an Alert with a status role. It used to say "through Badge or Alert" for all three, which does not fit a bare dot. The strip line (`short`) says the same. `DS-COLOR-002` (the raw Tailwind palette detector) is added to its `rule_ids`, so Badge and Alert packets now list it under `validate`. It is no longer counted as cross-cutting, so every packet's `global` line reads 171 where it read 172. Badge is 17 lines and Alert 16.
- **`LOOKALIKE-013` now has `components`: Table, Checkbox, List.** It was in the Badge and Alert packets (through `instead`) and in the `--jobs` strip only. A build that asked for a table of users with a status dot (HP-06) read the Table and Checkbox packets and never saw it; in the 3-sample rerun after the reword, 2 of 3 used `bg-green-500` and never ran `--jobs`. Row `LOOKALIKE-012` reaches the same three packets the same way. The three packets now carry the row, the status rules `DS-COLOR-008` and `DS-COLOR-009`, and `DS-COLOR-002` under `validate`: Table is 34 lines (was 31), Checkbox 18 (was 15), List 14 (was 11). All stay within 40. `data/retrieval-index.json` rebuilt. New test in `retrieval.test.mjs` pins the row in those five packets and the 40-line cap.
- `data/retrieval-index.json` rebuilt.
- Two wording lines brought level with private (`ommakes/vois-skills` PR 146): the note in `data/component-names.json` says "decision trees" where it said "Quick Reference", and `registry/README.md` points the Popover section at `JOB-OVERLAY-INTERACTION`. No rule changed.

---

## [1.44.4] - 2026-11-26

### Changed
- **`SKILL.md` is thinner (18.0 KB to 14.4 KB).** The two lookalike tables and the 24-row Job Index table are gone. Both were copies of `data/components-rules.json`, which `query.mjs` serves one packet at a time. The lookalikes section is now one paragraph that names the usual cases and points at the data. The Job Index section points at `query.mjs --jobs`, `--job <JOB-ID>` and a component name. Every `references/*.md` file is still named. The behavior card paragraph and the version line are unchanged.
- **A component packet shows where each job places it** when two or more jobs name it (`query.mjs`, `componentPacket`). Slider now says which of `JOB-ANSWER-SCALE-OR-RANK` and `JOB-CHOOSE-FROM-LIST` takes a numeric range. Found when held-out HELD-10 failed (round 4 of the gate); held now 30 of 30. No index change.

---

## [1.44.3] - 2026-11-26

### Changed
- **The retrieval index carries the `PATH-TABLE-BULK-DESTRUCTIVE` change** (builds on `PATH-TABLE-BULK-BAR`, names AlertDialog). It is rebuilt from `vois-patterns/data/patterns-rules.json`. See the vois-patterns 1.23.7 entry. The `--job JOB-CONFIRM-DESTRUCTIVE` packet is unchanged at 12 lines; `PATH-TABLE-BULK-BAR` is one step further, in the `--id PATH-TABLE-BULK-DESTRUCTIVE` answer.

---

## [1.44.2] - 2026-11-26

### Changed
- **The retrieval index carries the new `DS-A11Y-020` wording** (close button first in a destructive dialog that has one, otherwise Cancel). It is rebuilt from `vois-tokens/data/vois-rules.json`. See the vois-tokens 1.48.9 entry.

---

## [1.44.1] - 2026-11-26

### Fixed
- **`references/motion-logic.md` is named in SKILL.md.** The file held the token-reading and reduced-motion code for the morph specs, but the Component specs paragraph never named it, so an agent that read SKILL.md could not find it. It is named now. A new check (`scripts/check-reference-files.mjs`) fails when any `references/*.md` file is not named in its skill's SKILL.md.

---

## [1.44.0] - 2026-11-26

### Added
- **A job packet lists the page rules that build on it.** In Phase 2 re-run 4, none of the three ADV-10 samples (remove several saved items on a phone) opened `PATH-TABLE-NARROW-SELECT` or `PATH-TABLE-BULK-DESTRUCTIVE`. They stopped at `JOB-CONFIRM-DESTRUCTIVE`, `AlertDialog` and `PATH-D-1`, and no packet pointed to the table rules. The job packet now has a line, "page rules that build on it", with every `PATH-*` node that lists the job in `builds_on` (12 at most, then a count). `JOB-CONFIRM-DESTRUCTIVE` lists 12, including both table rules. `--json` has `patterns` and `patternsMore` on each job. An index with no copy of the nodes prints no line. The longest job packet is 25 lines.
- **The date branch names the sensitive data rule.** In the same run, none of the three ADV-07 samples (ask for a date of birth at sign-up) opened `FIELD-SENSITIVE-STORAGE`; they saw it in the `--fields` list and opened `FIELD-VALUE-SPLIT` or nothing. The `JOB-ACCEPT-TEXT` date branch and the `DateInput` note now say that a date of birth stays out of URLs and analytics events, and name the rule. The rule already lists date of birth.

---

## [1.43.0] - 2026-11-25

### Added
- **A component packet lists the page rules that name it.** In Phase 2 re-run 3, three samples (ADV-01 and HELD-03) ran `JOB-SECONDARY-CONTENT` and `Sheet`, then stopped. `PATH-B-ROW-OPEN`, the rule that holds the row-open choice and `DS-PANEL-003`, was never reached: no packet pointed to it. The component packet now has a `patterns` line with the `PATH-*` nodes whose text names the component as a whole word, same case (`Sheet` leads to `PATH-B-ROW-OPEN`, `PATH-D-4` and `PATH-PAGE-OVERLAY`). A common name is cut at 6 ids and says how many more. `--json` has the same list as `patterns` and `patternsMore`. An index with no copy of the nodes prints no line. 26 components are named by at least one node; the longest packet stays under 40 lines.

---

## [1.42.2] - 2026-11-25

### Fixed
- **`JOB-TRANSIENT-FEEDBACK` now reads as the job for messages that stay on screen.** In Phase 2 re-run 3, none of the three HELD-05 samples (an error summary for a form section) opened this job, even though the `Alert` packet listed it. The one-line job text said only "transient feedback after a user action", which does not fit an error summary, so the model took `JOB-LABEL-CONTENT` instead. The framing now adds: an error summary for a form or section, a warning, or an outage notice. No decision rule changed.

---

## [1.42.1] - 2026-11-25

### Fixed
- **`DatePicker` now leads to `DateInput`.** In Phase 2 re-run 3, two of three samples for HELD-09 (a date of birth field) looked up `DatePicker`, got a packet with no job and no note, and answered with a calendar picker. `DatePicker` now has a note that says it is not a separate component and points to `DateInput`, and it lists `JOB-ACCEPT-TEXT`. The `JOB-ACCEPT-TEXT` date branch names "DatePicker or date picker" so the job also shows for that search word.

---

## [1.42.0] - 2026-11-25

### Added
- **`query.mjs` answers pattern and field-rule questions.** In the Phase 2 re-run, the retrieval arm scored 56% rule recall on the adversarial tasks and 82% on the held-out tasks, and most misses were ids the index did not hold: the `PATH-*` rules from `vois-patterns` (for example `PATH-TABLE-BULK-BAR`) and the `FIELD-*` rules from `vois-fields` (`FIELD-SENSITIVE-STORAGE`). The model also tried to look these ids up, and 2 of the 54 blocked commands asked `--id PATH-B-ROW-OPEN` (the other 52 chained two calls with `;` or a pipe). The index now holds a whole copy of all 230 PATH nodes and all 23 FIELD rules. New modes: `--patterns` (the 9 top-level patterns and every pattern file with its node count), `--group <file>` (every node from one pattern file, one line each, cut at 40 lines unless `--full`), `--fields` (one line per field rule), and `--id` now takes any `PATH-*` or `FIELD-*` id. `--id PATH-B` lists the sub-decisions. The `--jobs` output ends with a line that points at `--patterns` and `--fields`. `--patterns`, `--fields` and `--id PATH-B` print under 40 lines; `--group` is cut at 40 nodes plus a header and a footer line.
- `retrieval.mjs` checks the new sources: a node or rule must have an id, text and source file; an id must belong to one thing across rules, jobs, lookalikes, nodes and field rules (compared in upper case, as `--id` reads it); two pattern files may not share a file name; a node's parent must exist. A missing `patterns-rules.json` or `fields-rules.json` fails the run.

### Not changed
- No rule text, job or component entry changed. `DS-PANEL-003` (missed in all HELD-03 samples) is reached only through Drawer and Sheet, not through a job. That is a separate gap.

## [1.41.0] - 2026-11-25

### Added
- **`JOB-TRANSIENT-FEEDBACK`: a promotion branch, and `PreheaderBanner`.** Held-out task HELD-06 ("a promotion site wide that's now available") was answered with an inline Alert, because the only banner rule was for outages. A new branch covers site-wide news or a promotion: a slim bar above the header, pinned to the top, with a bold highlight, one short sentence and one action, with the dismiss control. The outage branch now points at the same component without the dismiss control, so it stays until resolved. `PreheaderBanner` is a new `component-names` entry with status `build`. Its variants come from the Banner in the Personify Design System file: Layout (Sticky or Floating), Style (Accent or Aux), the action (a labelled button or an arrow icon), and the dismiss control shown or left out. Until it is in the registry, the rule says to use a sticky Alert. It is separate from the Alert Banner that righter writes copy for.
- **`JOB-ACCEPT-TEXT`: a date branch.** HELD-09 ("input a date either by picking a date or typing it in") has no job pointing at DateInput. The new branch says to use DateInput for a calendar date, picked or typed, with a range variant for a start and end date. A date far in the past, such as a date of birth, is typed only. The DateInput note in `component-names` links to the job.
- **`JOB-CHOOSE-FROM-LIST`: a numeric range branch, and `RangeSlider`.** HELD-10 ("pick a range of min to max values") had no rule. A minimum and a maximum from a numeric range use one track with two thumbs, one at each end, that move along discrete steps. `RangeSlider` is a new `component-names` entry with status `build`. The single-value Slider stays `vois-slider`.

Rules for these three are written from Om's answers on the held-out tasks. `retrieval-index.json` is regenerated.

## [1.40.1] - 2026-11-25

### Changed
- **`query.mjs` tells the model to say so when nothing fits.** In the Phase 2 run, a live-cursor overlay task (ADV-09) got an invented answer from Avatar and Tooltip with the retrieval script, while the skills-only runs said no skill covers it. The job list now ends its first line with "If no job fits, say the skills have no rule for this task. Do not use the nearest job.", and the message for an unknown component says "If nothing fits, say the skills have no rule for it." Model-facing text only. No rule data changed.

## [1.40.0] - 2026-11-25

### Added
- **`JOB-CHOOSE-FROM-LIST`: a toggle chip branch.** Held-out task HELD-04 ("during onboarding, let the user quickly select all the topics they are interested in") was answered with a CheckboxCard grid by all 3 samples with skills, while the author and the no-skills control chose toggle chips. The tree had no branch for picking many from short labels outside a questionnaire. The new branch recommends ToggleChip: a pill that toggles on and off, in a wrapping row, with a check beside the fill when selected. Questionnaires and options with a description keep CheckboxCard. `ToggleChip` is listed in `component-names.json` with status `build`: the registry has no such item, and `vois-toggle-group` is a joined bar for formatting or view options.

### Changed
- **`DateInput` is a composed component.** It was `defer`, so the model named a DatePicker for HELD-09. It now has status `compose` from Input, Popover and Calendar, the same recipe as DatePicker, with the value rules in the `date` field type of `vois-fields`.

---

## [1.39.0] - 2026-11-25

### Changed
- **`JOB-TRANSIENT-FEEDBACK`: a field error is Helper Text.** The branch "Error tied to a specific input, field, or section" recommended an inline Alert, while vois-patterns and righter put a field error in Helper Text under the field. Phase 0 (Sonnet 5.5, 3 samples) followed vois-patterns every time on EVAL-005. The branch is now two: one field gets Helper Text under it (copy from righter); several errors in a section, or an error about the section, get an inline Alert at the top of the section plus Helper Text under each field with an error.
- **`JOB-OVERLAY-INTERACTION`: the phone filter Drawer is full screen.** The branch said "slides from the bottom", which reads as a half-height bottom sheet, and vois-patterns said "a full screen panel". Phase 0 answered "a full screen Sheet" on EVAL-043 and EVAL-055. The branch now says the Drawer is full screen on phone, slides up from the bottom, and is never a half-height bottom sheet because filters take text (`DS-RESPONSIVE-009`). The behavior is unchanged (`DS-PANEL-002`: every panel is full screen below `--breakpoint-md`); only the component name is now the same in both skills.

## [1.38.0] - 2026-11-25

### Added
- **Behavior cards: Drawer, Carousel, Resizable.** They come from the library source (Vaul 1.1.2, Embla 8.6.0, react-resizable-panels 4.24.2) and from browser tests, not from the Notion inventory pages. Each card says so in its basis note. Rows that were not checked are tagged `unchecked`: Vaul snap points and `dismissible`, Embla `loop` and right to left, and resizable collapse, Enter, F6, double click and saved layouts.
- **Registry items for all three** (registry 0.32.0): `vois-drawer`, `vois-carousel`, `vois-resizable`. Drawer, Carousel and Resizable are now `have` in `component-names.json` with their `card` field, and the retrieval index is regenerated.

### Changed
- The `registry.json` count in the `component-names.json` note said 37 items. It is 52.
- **The `shadcn` and `registry` fields of the ten names added in 1.37.1 are filled in.** Checked against shadcn-ui/ui at 055aa6b and `registry/registry.json`. Spinner, Badge, Card and Form ship in shadcn. Spinner, Stepper, Badge, Card and Panel have registry items (`vois-spinner`, `vois-stepper`, `vois-badge`, `vois-card`, `vois-panel`), which 1.37.1 left off, so their packets said "registry none". Stepper, Wizard, List, Panel and RichTextEditor ship no shadcn file of that name. AvatarGroup is exported from shadcn's `avatar` file, which is Avatar's name here, so its field stays null.
- **`JOB-SHOW-POLL-RESULTS` now names PollResults.** The job named no component, so the index could not send an agent to it. `PollResults` is in the `vois-questionnaire` registry item and is now in `component-names.json`. The two recommendations that show results (quiz and poll) end with "(PollResults in the vois-questionnaire registry item)". The wording before the bracket is unchanged, so no eval scenario changes.
- `retrieval.test.mjs` used Carousel as its example of a component with no card and no registry item. It uses Meter now, since Carousel has both.

## [1.37.1] - 2026-11-25

### Fixed
- **Ten names that jobs recommend can now be looked up.** Spinner, Stepper, Wizard, Badge, AvatarGroup, List, Form, Panel, RichTextEditor and Card were answers in `components-rules.json` jobs but missing from `component-names.json`, so `query.mjs <name>` said "not a component in the index". They are now in `outsideInventory` and link to their jobs. Their `shadcn` field is null because it was not checked against shadcn-ui/ui. The retrieval index is regenerated. Found by the Phase 0 baseline: all 55 `vois-eval` scenarios now name a component the index can resolve.

## [1.37.0] - 2026-11-25

### Added
- **Behavior cards: Progress, Separator, InputOTP.** Progress and Separator were checked against `radix-ui/primitives@eb3a2b7`; InputOTP against `guilhermerodz/input-otp@3daad8f` (1.5.0).
- What the cards found that differs from the Notion inventory:
  - **Progress:** Radix does not clamp. A value outside 0 to max turns the bar indeterminate and logs `console.error`. There is no `min` prop. The sweep and the still fill for reduced motion are yours to draw.
  - **InputOTP:** the completion event fires only when the code goes from partial to full, not when a full code is replaced by another full code. A pasted code with a space or a dash is rejected whole unless a paste transformer cleans it first (`vois-input-otp` does). The library has no accessible name, `aria-invalid` or `aria-describedby`.
- `component-names.json`: InputOTP, Progress and Separator are now `have` (registry 0.31.0), and their `card` fields put the three cards in the retrieval index (15 cards).

---

## [1.36.0] - 2026-11-25

### Added
- **Retrieval pilot (Phase 1 of `prds/jit-retrieval.md`).** `scripts/query.mjs` returns one small packet: for a component, its rules, behavior card summary, jobs, lookalikes, registry item and what is missing; for one or more jobs, their decision trees merged, with each named component listed once. Packets run 6 to 25 lines, against about 7,000 words for this skill and vois-tokens' `SKILL.md`. `SKILL.md` text is unchanged while the pilot is measured.
- `scripts/retrieval.mjs` builds `data/retrieval-index.json` and checks it. It fails when the index is stale, a `card` names no file, two components claim one card, a card has no component, a `ruleScopes` category or component does not exist, a scope is not a list (it never widens to every component), a `registry` value names a missing item, a cited rule does not exist, or an id or inventory name belongs to two components (a shared shadcn or registry name is allowed and resolves to the registry item, else comes back ambiguous). Malformed sources (a null card, rows that are not a list, a rule list given as a string) are reported, not crashes. `scripts/retrieval.test.mjs` tries to get past each check. 
- `component-names.json`: a `card` field on the 12 components with a behavior card, and `ruleScopes` (`DS-MODAL`: Dialog, AlertDialog, Drawer, Sheet; `DS-PANEL`: Sheet, Drawer; `DS-TABLE`: Table). 64 of the 247 vois-tokens rules link to a component; the other 183 are cross-cutting.
- What `--audit` shows today: `JOB-LABEL-CONTENT` and `JOB-SHOW-POLL-RESULTS` name no known component (Badge and the poll rows are not in `component-names.json`), and 26 components are named by no job, among them `Menubar` and `NavigationMenu`, which have cards (the decision trees say "Navigation", not the component names).

---

## [1.34.0] - 2026-11-25

### Added
- **Icons in labeled buttons.** A new "Icons in Labeled Buttons" section in `SKILL.md` extends Job 8 (`JOB-TRIGGER-ACTION`): default is no icon, a trailing icon for a button that opens a menu or navigates away, a leading icon only for the approved symbols, and rules for groups, one icon per button, the ellipsis, loading, destructive buttons, accessibility and RTL. Three Quick Reference rows for it. `JOB-TRIGGER-ACTION` in `data/components-rules.json` gains a decision branch and three rationale entries.

---

## [1.33.0] - 2026-11-24

### Added
- **Behavior cards: Menubar, Pagination, Toast, Navigation menu, Calendar** (`behaviors/<id>.json` with the generated `.md`), for the five registry 0.28.0 items. Menubar, Toast and Navigation menu were checked against `radix-ui/primitives@eb3a2b7`. Calendar was checked against `react-day-picker@10.0.2`. Pagination is plain shadcn markup, so its evidence is the Vois item file.
- What the cards found that differs from the Notion inventory:
  - **Menubar:** Radix has no safe triangle, does not open on Arrow Up, and blocks Tab inside an open menu. `vois-menubar` now adds all three (registry 0.30.0). A disabled trigger still leaves the tab order, and an outside click still passes through.
  - **Toast:** Radix `type` is urgency only, so success and error looks come from the Vois `variant`. Swipe direction is one per provider. The timer pauses on window blur, not on a hidden tab.
  - **Navigation menu:** hover is always on, only Cmd keeps a panel open on link click, arrow keys do not wrap, and panels have no collision flip.
  - **Calendar:** disabled days are not focusable, the caption is a status span and not a heading, today has no `aria-current` in the library (`vois-calendar` adds it in registry 0.30.0), and single mode deselects unless `required` is set.
  - **Pagination:** the shadcn `ul` has no `role="list"`. `vois-pagination` now adds it (registry 0.30.0).
- Stacking, promise toasts, range preview, read only mode and page-count math are tagged `supply`.
- `component-names.json`: Menubar, Pagination, Toast, NavigationMenu and Calendar are now `have`. The Toast note says the item is built on Radix Toast, not Sonner.

---

## [1.32.0] - 2026-11-23

### Added
- **Behavior card: Alert dialog** (`behaviors/alert-dialog.json`, with the generated `.md`), for the new `vois-alert-dialog` item (`registry` 0.27.0). Checked against `radix-ui/primitives@eb3a2b7` (alert-dialog, dialog, dismissable-layer).
- What the card found that differs from the Notion inventory:
  - **Focus on open:** Radix focuses `AlertDialogCancel`, not the first answer in the footer. If you pass your own `onOpenAutoFocus` and call `preventDefault`, the Cancel focus is skipped.
  - **Tab trap:** the page behind is hidden with `aria-hidden`, not `inert`. The card does not cite `DS-MODAL-001` for the same reason as the Popover card.
  - **Motion:** the Vois item fades and scales, as `vois-dialog` does. It does not slide up.
  - **Nested dialogs:** only Escape handling is native. Radix does not mark the dialog underneath.
  - **Missing description:** this Radix version does not warn about it.
- Pending state, shortcut and the confirm helper are tagged `supply`.
- `component-names.json`: AlertDialog is now `have` (`vois-alert-dialog`).

## [1.31.0] - 2026-11-23

### Added
- **Three more behavior cards: Popover, Accordion and Toggle group** (`behaviors/popover.json`, `accordion.json`, `toggle-group.json`, with the generated `.md`). They cover the three registry items built in `registry` 0.23.0 to 0.25.0. The tags were checked against the Radix source (`radix-ui/primitives@eb3a2b7`, packages popover, accordion, collapsible, toggle-group, toggle, roving-focus, popper, dismissable-layer and focus-scope).
- Things the cards found that differ from the Notion inventory, each marked `differs` with a note:
  - **Popover:** Radix has two modal modes, not three, and the modal mode uses `aria-hidden`, not `inert`. Every trigger under one root shows as open.
  - **Accordion:** Radix has no default `type`, a single accordion needs `collapsible` to close by pressing again, Arrow, Home and End move focus (the inventory says they do nothing), a disabled heading leaves the tab order, and the heading is always an `h3`.
  - **Toggle group:** Arrow keys skip disabled toggles, and Radix gives a single group radio roles and a multiple group the toolbar role.
- The Popover card does not cite `DS-MODAL-001`: that rule is for custom, non-Radix dialogs and asks for `inert`, which Radix Popover does not use.
- The Toggle group card leaves out the Notion lines about a single Toggle, because there is no `vois-toggle` item.

### Fixed
- `scripts/behaviors.mjs`, found by a fresh review (a reviewer that had not seen the work):
  - A leftover `.md` with no card, and a card file named like `Tabs.JSON` (never read as a card), now fail.
  - A field of only spaces counts as empty (`text`, `evidence`, `note` and the other required strings). Before, `evidence: "   "` passed a `native` row.
  - A behavior id must be the card prefix plus exactly three digits. Before, a `tabs` card could use `BHV-TABS-TWO-001`, which belongs to a `tabs-two` card.
  - `basis.checkedAt` must be a real date. Before, `9999-99-99` passed.
  - Only `native` and `differs` rows can carry evidence. Before, only `unchecked` was blocked.
  - Schema shapes the checker skips are now errors: an object `additionalProperties`, keywords next to `$ref`, and a list `type`. An invalid `pattern` is reported, not thrown.
  - The generated `.md` keeps free text on one line, so a newline in a card cannot start a heading.
  - The schema text named `scripts/check-behaviors.mjs`. The file is `scripts/behaviors.mjs`.
  - 22 tests (was 14). Each new guard was removed in a copy, and a test failed every time.

## [1.30.0] - 2026-11-23

### Added
- **Component behavior cards (pilot).** `behaviors/<id>.json` holds, for one component, how it must behave: interaction, keyboard, focus, state and accessibility. Each line has a stable ID (`BHV-TABS-004`) and a support tag: `native`, `differs`, `supply`, `decide` or `unchecked`. The tag says what the library gives you and what you must build. The first three cards are Tabs, Dialog and Combobox. The `.md` next to each card is generated from the JSON. The behaviors come from the Notion UI SDK inventory (2026-11-21). The `native` and `differs` tags for Tabs and Dialog were checked against the Radix source (`radix-ui/primitives@eb3a2b7`). Every `native` or `differs` line carries its evidence.
- `data/behavior-card.schema.json` and `scripts/behaviors.mjs` check the cards. They fail on a `native` line without evidence, an `unchecked` line with evidence, a wrong or repeated ID, a rule link that is not in `vois-rules.json`, and a stale `.md`. Tests are in `scripts/behaviors.test.mjs`.
- `data/component-names.json` maps the 55 components in the Notion inventory to one name, with the shadcn/ui file, the Vois registry item and a status (`have`, `covered`, `build`, `compose`, `defer`, `skip`).

### Notes
- Combobox has 23 of 33 lines tagged `unchecked`. shadcn's Combobox is built on Base UI, not Radix, and that source has not been read yet.
- The Dialog card keeps nested dialogs as `decide`: the inventory describes a dialog stack, and `DS-MODAL-006` says never nest modals.
- The Tabs card has three `differs` lines where Radix does not match the inventory: no default selected tab, disabled tabs skipped by arrow keys, and every panel is a tab stop.
- The Notion Combobox page cited `DS-MODAL-001` for "the page stays usable while the list is open". That rule is about custom modal dialogs, so the card does not link it.

## [1.29.0] - 2026-11-19

### Added
- **IconButton for icon-only actions.** `JOB-TRIGGER-ACTION` now picks `IconButton` (the registry's new `vois-icon-button`, registry 0.22.0) for a single icon-only action: its `label` is required, so the accessible name cannot be left out, and it is also the tooltip. Button with an icon size and an `aria-label` stays the fallback where IconButton cannot be added. A new rationale says why: Button keeps its loose types so shadcn's own components keep compiling. The lookalike row for a raw icon `<button>` points to IconButton, or to InputGroupButton inside a field (vois-tokens `DS-ICON-006`). The "What You Must Supply" row for icon buttons says IconButton requires the name.
- **When to use the three registry items the skill did not name:**
  - `ButtonGroup` (`vois-button-group`) in `JOB-TRIGGER-ACTION`: a few related actions that read as one control (formatting actions, a split button). Not for choosing a view: `JOB-SWITCH-VIEWS` gains a rationale saying why that is a SegmentedControl or Tabs. Icon actions grouped as one control are outline IconButtons in a ButtonGroup.
  - `SwatchPicker` (`vois-swatch-picker`) in `JOB-CHOOSE-FROM-LIST`: one color from a fixed set, with the reason a Select with colored dots or a free color picker is wrong.
  - `ScrollArea` (`vois-scroll-area`) in `JOB-CONTAIN-CONTENT`: content taller than a fixed region inside the page, not the page itself, with the reason a plain `overflow: auto` box falls short there.
- Quick Reference rows for all four.

### Fixed
- The Job Index said the JSON holds "all 21 jobs". It holds 24.

## [1.28.0] - 2026-11-16

### Added
- "What You Must Supply" table in `SKILL.md`: for ten components, the name, label, description or live region the caller must provide, each pointing at `DS-A11Y-029` to `DS-A11Y-037` (and `007`, `019`). The rules are in vois-tokens 1.45.0.

## [1.27.0] - 2026-11-15

### Changed
- `JOB-TRIGGER-ACTION`: an icon-only action is a Button with an icon size (`icon-sm` 28, `icon` 36, `icon-lg` 48, one step up on a coarse pointer) and an `aria-label` that names the action. It names the two styles (`ghost`, and `soft` for a light gray resting fill) and points to vois-tokens `DS-ICON-003` to `DS-ICON-007` for size, spacing, placement and style. The hit-area answer names `--hit-area-coarse`.

## [1.26.0] - 2026-11-15

### Added
- `JOB-ANSWER-CHOICE-QUESTION`, `JOB-ANSWER-SCALE-OR-RANK` and `JOB-SHOW-POLL-RESULTS` (jobs 22 to 24). The job count is now 24.

## [1.25.0] - 2026-11-15

### Changed
- `JOB-OVERLAY-INTERACTION`: the Sheet branch for "the user wants to see the page behind it" now covers the side peek: when the user must keep working in the page (compare, copy, pick rows), use the Sheet with no scrim, no inert background and no focus trap. The modal rules do not apply to a peek. "Action sheet pattern" is now "the bottom sheet pattern".
- `JOB-CONFIRM-DESTRUCTIVE`: a rationale entry says focus starts on Cancel in an AlertDialog, never on the destructive button (`DS-A11Y-020`).

## [1.24.0] - 2026-11-14

### Changed
- A "`vois-fields` for specialized inputs" paragraph in `SKILL.md` (Relationship to Other Skills) points to the new `vois-fields` skill for specialized values, and says the one-time code input must take a pasted or autofilled code. No rule data changed, no new job, no change to which component is chosen. The note is premium wording: the public mirror has no `vois-fields`.

## [1.23.0] - 2026-11-14

### Changed
- Pointers to three more registry items for a project that has none: `vois-dropdown-menu` (`JOB-TRIGGER-ACTION`, `JOB-EXPOSE-ACTIONS`), `vois-command` (`JOB-EXPOSE-ACTIONS`, `JOB-CHOOSE-FROM-LIST`) and `vois-dialog` (`JOB-OVERLAY-INTERACTION`). `vois-button-group`, `vois-collapsible` and `vois-scroll-area` have no job yet; they are in the registry README.

## [1.22.0] - 2026-11-14

### Added
- Lookalike row `LOOKALIKE-012` (watch tier): a round `div` or `span` with an image or initials as a person's picture, instead of Avatar (`JOB-REPRESENT-USER`; the registry's `vois-avatar` if the project has none). It has a detector in `vois-tokens` 1.31.2.

### Changed
- Pointers to thirteen new registry items, for a project that has none: `vois-tooltip` (`JOB-CONTEXTUAL-INFO`, `LOOKALIKE-011`), `vois-badge` (`JOB-LABEL-CONTENT`), `vois-avatar` (`JOB-REPRESENT-USER`), `vois-stepper` (`JOB-MULTISTEP-GUIDE`, `LOOKALIKE-004`), `vois-segmented-control` (`JOB-SWITCH-VIEWS`, `LOOKALIKE-003`), `vois-input-group`, `vois-field` and `vois-textarea` (`JOB-ACCEPT-TEXT`), `vois-choice-list` and `vois-choice-card` (`JOB-CHOOSE-FROM-LIST`, `JOB-BINARY-PREFERENCE`), `vois-card` (`JOB-CONTAIN-CONTENT`, including the whole-card link), `vois-panel` (`JOB-SECONDARY-CONTENT`) and `vois-hover-card` (`JOB-CONTEXTUAL-INFO`).
- `references/stepper.md` matches the Figma Stepper: current and complete markers are `--base-positive`, and connectors are 2px.

## [1.21.0] - 2026-11-13

### Changed
- Switch views (`JOB-SWITCH-VIEWS`) points to the registry's `vois-tabs`: pill by default, underline with `variant="underline"`. The "Tabs styled as pills" branch says the item is pill by default.
- Choose from a list (`JOB-CHOOSE-FROM-LIST`, only 2 options), Capture a binary preference (`JOB-BINARY-PREFERENCE`, mutually exclusive) and `LOOKALIKE-003` point to the registry's `vois-radio-group` when a project has no RadioGroup.

## [1.20.0] - 2026-11-13

### Changed
- Capture a binary preference (`JOB-BINARY-PREFERENCE`) points to the registry's `vois-switch` (32 x 20 on web, 52 x 32 native) and `vois-checkbox` when a project has neither.

## [1.19.0] - 2026-11-13

### Changed
- `LOOKALIKE-001` and Job 8 (`JOB-TRIGGER-ACTION`) point to the registry's `vois-button` item when a project has no Button yet. Job 8 states the 36px web and 48px native default (`vois-tokens` `DS-COMPONENT-007`).
- The Lookalikes section says to check the registry for a Vois version before reaching for stock shadcn.
- Choose from a list (`JOB-CHOOSE-FROM-LIST`) and Accept text (`JOB-ACCEPT-TEXT`) point to the registry's `vois-select` and `vois-input` and their heights.
- `LOOKALIKE-002` and the loading job (`JOB-LOADING-STATE`) point to the registry's `vois-spinner`. Inside a Button, they point to its `loading` prop.

## [1.18.1] - 2026-11-13

### Changed

- `LOOKALIKE-010` says to use Alert with the `notice` role, not `warning`, following `vois-tokens` 1.29.0, where the status token names come from Figma.

## [1.18.0] - 2026-11-12

### Added

- **`panel_roles`** on `JOB-OVERLAY-INTERACTION` and `JOB-SECONDARY-CONTENT` in `data/components-rules.json`. It tags Sheet and Drawer as `overlay-panel` and Panel as `push-panel`, with the `DS-PANEL-*` rule that sets their width. This is the first step of the role vocabulary suggested in the private framework-neutrality audit. Decision text is unchanged.

---

## [1.17.0] - 2026-10-26

### Changed

- **Filters or sort controls for a list or table on a mobile layout go in a Drawer, not a Sheet.** `JOB-OVERLAY-INTERACTION` had a Sheet branch for a task where the user wants to see the page behind it, and `JOB-SECONDARY-CONTENT` sent "filters on mobile" to a Drawer. A filter task on a list fits both descriptions, and agents given a prompt about mobile filters chose Sheet. The overlay job now has a last branch that says Drawer and that it takes precedence over the Sheet branches, with a rationale entry for why and a line in its at-a-glance list. The branch is last so existing `tree_path` indexes do not move.

### Notes

- No other branch changed. `vois-patterns/references/table-list.md` still calls the right-anchored Sheet a "Drawer" in its own wording for opening a record from a row; that naming clash is not touched here.
- `vois-eval` has a scenario for the new branch (EVAL-055, `tree_path` `[6]`), not yet run blind. The design task DT-04 notes now say the conflict is settled.
- **Version bump:** `1.16.0` → `1.17.0`

---

## [1.16.0] - 2026-10-26

### Added

- **`verification` and `detector` on the lookalike table.** The nine rows that `vois-tokens` checks (`LOOKALIKE-001`, `002`, `003`, `005`, `007`, `008`, `009`, `010`, `011`) are marked `detector` and name the check. `LOOKALIKE-004` and `LOOKALIKE-006` are `judgment`. `scripts/check-verification.py` fails if a row and the registry disagree.

### Notes

- No job, decision tree or lookalike wording changed. Decision-tree jobs have no `verification` field, because none of them has a check yet.
- **Version bump:** `1.15.2` → `1.16.0`

---

## [1.15.2] - 2026-10-21

### Fixed

Review findings on `references/motion-logic.md` and its test. Each has a test in `scripts/motion-logic.test.mjs`, and the new ones fail against the 1.15.1 doc.

- **`alignLabels` could pick a scattered alignment when a contiguous one was as long.** The walk broke ties greedily, so `ab` to `aXab` kept `a(0,0)` and `b(1,3)`, which are not neighbours, and crossfaded. It now scores every alignment by stays first and runs second (a run is two stays that are neighbours in both texts), so it keeps `a(0,2)` and `b(1,3)` and morphs. The result is still a longest common subsequence. Labels that already morphed or crossfaded give the same answer, apart from ties like this one.
- **The identical-text shortcut did not hold "at any length".** It sat after the 48-grapheme guard, so a long label compared with itself returned no ops. It now sits above the guard. The 1.15.1 entry and the "Check your port" line were right about the intent and wrong about the code.
- **`trayPlan`'s `to: null` had no caller.** The type is `number | null`, and a port that wrote `plan.to + "px"` produced `nullpx`. The doc now ships `heightFor(to)`, which gives `auto` for `null`, and the check line names it.

### Changed

- **Migration note for `withinRateLimit` (changed in 1.15.1).** `times` must hold earlier updates only, and the check is "fewer than `max` of them in the last second". A caller that passes an array which already includes the current update now hits the limit one update early (a `max` of 2 allows one). Drop the current update from the array, or pass `max + 1`.
- **Wording matches the private repo.** `motion-logic.md` is the same file as in `ommakes/vois-skills`, where a size cap on motion references forced shorter comments and two shorter sentences. The code is unchanged. No behavior changed, so there is no version bump.
- The test now strips each code block on its own, so a syntax slip names its block. It checks that no two blocks declare the same name and that every exported helper in the doc reaches the module, instead of relying on a hard-coded name list alone. It stops with a clear message when `module.stripTypeScriptTypes` is missing (Node older than 22.13). The reduced-motion test no longer leaves `window.matchMedia` behind as `undefined`. A seeded fuzz test checks that `alignLabels` rebuilds both texts, keeps a longest common subsequence, and finds a run whenever one exists at that length.
- **Version bump:** `1.15.1` → `1.15.2`

---

## [1.15.1] - 2026-10-10

### Fixed

Review findings on the helpers in `references/motion-logic.md`. Each has a test in `scripts/motion-logic.test.mjs`.

- **`parseCubicBezier` accepted malformed curves.** An empty segment (`cubic-bezier(1,,3,4)`) read as 0, and an x value outside 0 to 1 (`cubic-bezier(2,0,0,1)`) was kept. Both now return `null`, which means no motion. y values may still leave 0 to 1, as in CSS.
- **`parseCssTimeToMs` accepted a negative duration** (`-250ms` gave -250). A leading sign is now unreadable and gives `null`.
- **`trayPlan` handed back an untrusted height.** A bad target (`NaN`, zero or negative) returned `{ approach: "instant", to: <the bad value> }`. It now returns `to: null`, meaning set `height: auto`. A bad start height with a good target still returns the target.
- **`withinRateLimit` disagreed with its own comment.** The comment said the count includes this update. The code counted only earlier ones and allowed one more than the limit. It now allows an update while fewer than `max` earlier ones fell in the last second, so a `max` of 2 allows two per second, not three. `times` holds earlier updates only.
- **`alignLabels` answered differently for identical text.** `Save` to `Save` morphed and `A` to `A` did not. Identical text now returns all stays and `morphs: false` at any length.

### Changed

- The test no longer uses a wall-clock assertion for the 48-grapheme cap. It checks that 48 graphemes align and 49 do not. It now runs the reduced-motion and bad-token paths of `readMotionMs`, `readMotionEase` and `prefersReducedMotion` against a stubbed `window` and `document`.
- **Version bump:** `1.15.0` → `1.15.1`

---

## [1.15.0] - 2026-10-09

### Fixed

- **The label morph broke the duration cap.** `motion-morphs.md` ran the old text out for one token and then the new text in for another. At `--motion-duration-base` that is 500ms, over `DS-ANIMATION-001`. Old and new now overlap inside one token (`DS-MOTION-003`).

### Added

- **`references/motion-tray.md`**: a tray (one container, steps swap inside it, bottom edge pinned) and its lifecycle (open, expand to a full screen, button relocation, dismiss). Resize approaches are ranked from a benchmark kept next to the PRD, with the limits stated.
- **`references/motion-context.md`**: shared element context (dim and blur around a traveller, container expansion, shrink into depth, indicator hand-off), chart range change, collapse to indicator, and small state changes (disabled to enabled, progress segments, placeholder to value, toast).
- **Label and text morph v2** in `motion-morphs.md`: shared letters can sit anywhere in the word (Craft to Creative), stay letters travel to their new places, an icon can enter or leave with the label, counters use the digit keys, titles and one-line sentences qualify, and a noise rule sends scattered matches to a crossfade.
- **Typed input and scrub** in the number section: digits keyed by typing order, separators as elements, fit to width, and a scrub that rolls with the finger.
- **Regroup and multi-select drag** in the reorder section. Stagger stays banned.
- **Helpers in `motion-logic.md`**: `alignLabels`, `keyedTypedChars`, `enterLeaveKeys`, `fitScale`, `resampleSeries`, `morphSeries`, `trayPlan`. Each has a "Check your port" line.
- **`scripts/motion-logic.test.mjs`** runs every code block in `motion-logic.md` and checks every "Check your port" line, the existing ones included. Each new guard was broken on purpose in a scratch copy and the suite failed. It needs Node 22.13 or newer.
- **`JOB-OVERLAY-INTERACTION`** has a tray branch, added last so existing `tree_path` indexes do not move.

### Changed

- The motion specs are split across three files so each loads only when its pattern is chosen. Cross-references to the moved specs name the file and heading, not a section number. Section numbers still exist inside `motion-morphs.md` and `motion-logic.md`.
- Icon morph names `close` to `back` as a declared pair and points to `DS-SURFACE-014` for the crossfade.
- Directional transition speed follows frequency: fast or instant for tab bars, base for steppers.
- **Version bump:** `1.14.0` → `1.15.0`

---

## [1.14.0] - 2026-10-09

### Added

- **Status button spec** (`references/motion-morphs.md`, section 8). A button that shows idle, working and done: the three states crossfade in one grid cell, the fill blends to the success color as the indicator becomes a check, the check scales from 0.9, and the done state holds for 500ms at most. The button is never disabled, the accessible name follows the state, and a polite status line next to the button announces each change.
- **Input source helper** (`references/motion-logic.md`, section 4). A small tracker for whether the last input was a keyboard or a pointer, for `directionFor`. It installs when the module loads, so the first keypress is counted.

### Changed

- The `motion-logic.md` plans section is now section 5.
- `SKILL.md` counts eight morphs and names the status button.
- **Version bump:** `1.13.0` → `1.14.0`

---

## [1.13.0] - 2026-10-09

### Added

- **`references/motion-logic.md`**: the pieces of the morph specs that are easy to get wrong, as plain TypeScript with no dependencies. Token reading, label split, digit keys, icon and direction plans, and the grow origin. Each section lists expected outputs to check a port against.

### Changed

- **`references/motion-morphs.md` no longer points at the Vois app repo.** It said the reference implementations live there, which readers of this skill cannot see. The specs now stand alone, with `motion-logic.md` for the logic and `vois-tokens/references/animation.md` for token values.
- The label morph's distance line points at where the value comes from.
- **Version bump:** `1.12.0` → `1.13.0`

## [1.12.0] - 2026-10-09

### Added

- **Specs for the four P1 morphs** in `references/motion-morphs.md`: icon morph (declared pairs rotate one shared icon, everything else crossfades), directional transition (slide from the index change, keyboard moves do not slide, reduced motion crossfades), grow-from-trigger (transform origin from the trigger, start at scale 0.9 or more, fade in place under reduced motion), and reorder motion (transform travel, no stagger, instant under reduced motion).
- The "Still not specced" note now says the seven morphs are the complete set. New morph types need a spec before code.

### Changed

- **Version bump:** `1.11.0` → `1.12.0`

---

## [1.11.0] - 2026-10-09

### Added

- **`references/motion-morphs.md`**: specs for three morphs, the P0 set. Label morph (grapheme-aware prefix and suffix split, crossfade when nothing is shared, final label exposed once), shared element transfer (one identity, transform only, crossfade fallback when the target is missing), and number ticker (locale-aware parts, place-value keys, rate limit, one polite announcement). Each lists its tokens and its reduced-motion fallback. The P1 morphs are not specced yet.

### Changed

- The "Component specs" paragraph in `SKILL.md` points at the new reference.
- **Version bump:** `1.10.3` → `1.11.0`

---

## [1.10.3] - 2026-10-07

### Fixed

- **Lookalike `signal` text now matches what the checks do.** An independent review ran the `vois-tokens` detectors against each row. `LOOKALIKE-008` said a plain `>x<` inside a button, but the check only matches `×`, `✕`, `✖` and `&times;`. `001` needs the ring in the same tag and also matches `focus-visible:outline`. `003` is also skipped by a `toggle-group` import. `005` covers `li` and `p` and skips a handler that calls `stopPropagation`. `007` needs a delay of 1.5s or more, also matches `""`, and skips loading and saving setters. `009` ignores a function the file declares, `010` covers any status palette color, and `011` lists the elements checked. Each row's `signal` now says exactly that.

### Changed

- **Version bump:** `1.10.2` → `1.10.3`

---

## [1.10.2] - 2026-10-06

### Fixed

- **`JOB-SWITCH-VIEWS` and `PATH-A` disagreed.** The job said Tabs for a settings page (Profile, Billing, Members), while `PATH-A-DEPTH-DEEP` in `vois-patterns` says 4 or more sections use a sidebar with sub-pages. A blind build of a four-section settings screen followed the pattern and missed the job's answer (EVAL-034). The Tabs branch now says a settings page with 4 or more sections uses sidebar navigation instead.

- **Breadcrumb or back link, decided.** `PATH-E` puts a breadcrumb above the title of a record page, while `JOB-NAVIGATION-POSITION` gave a back link for one level deep, so a detail page reached from its list could go either way (EVAL-038). The job now counts Home as the first level: 3 or more levels gets a Breadcrumb, and 2 levels (Home > Page) gets a back link. A record page opened from its list is 3 levels and gets a Breadcrumb. The tree, rationale and Quick Reference all say this now. A back link is labeled with the parent page name, or just "Back" when the parent is Home.

### Changed

- **Version bump:** `1.10.1` → `1.10.2`

---

## [1.10.1] - 2026-10-06

### Fixed

- **`references/stepper.md` forced the last step to be a result.** It said the last step is a result such as "Done" with no Next. That contradicted `PATH-SET-EMAIL-CHANGE`, whose last step is code entry with Verify, and it pushed five-step flows to six. It now says the last step ends the flow with its own primary button (Verify, Create, Finish), a closing "Done" step is optional, and a Done step counts toward the 5-step limit.

### Changed

- **Version bump:** `1.10.0` → `1.10.1`

---

## [1.10.0] - 2026-10-06

### Added

- **Lookalikes.** A table of shortcuts agents take when they build something that looks like a component but isn't one, each with the component to use instead. `data/components-rules.json` has the rows (`lookalikes`): 4 `observed` in 40 blind builds and 7 `watch` rows that an existing rule already forbids but were not seen. `SKILL.md` has a short two-table version.
- A line on prompts that describe a look: pick the component by its job, then style it.

### Fixed

- `data/components-rules.json` `source` pointed at `vois-components/references/*.md` for the job trees, which live in `SKILL.md`. It now names both.

### Changed

- **Version bump:** `1.9.0` → `1.10.0`

---

## [1.9.0] - 2026-10-06

### Added

- **`references/stepper.md`,** the Stepper spec: what it is and isn't, anatomy, the four states, behavior, layout, motion, and accessibility. shadcn/ui ships no Stepper, so agents were hand-building one with no spec. Marked `judgment`.
- **Two "why not" entries and one naming entry** on `JOB-MULTISTEP-GUIDE`: why not Tabs for steps, why the limit is 5 and 6, and that a plus and minus control is a quantity control, not a Stepper.

### Fixed

- **Stepper and Wizard overlapped at exactly 5 steps.** The tree said 2 to 5 for a Stepper and 5 or more for a Wizard. It now says 2 to 5 steps that fit a page container for a Stepper, and 6 or more, or any step that needs its own full page, for a Wizard.

### Changed

- **Version bump:** `1.8.1` → `1.9.0`

---

## [1.8.1] - 2026-10-02

### Fixed

- **`source_file` in `data/components-rules.json`** pointed 20 jobs at seven reference files (`references/overlays-and-containers.md` and others) that no longer exist. They now point to `SKILL.md`, where each `JOB-*` ID is tagged. `SKILL.md` now says the JSON is the only source for decision-tree content.

---

## [1.8.0] - 2026-10-02

### Changed

- **`JOB-OVERLAY-INTERACTION`** gains a branch for opening a record from a table row: Sheet for 8 or fewer fields and no related records, full page for big records, Dialog only for confirmations. Matches `PATH-B-ROW-OPEN` in vois-patterns 1.11.0.
- **`JOB-DISPLAY-DATA`** gains paging (pagination, virtualization only for thousands of rows) and in-table editing branches.
- **`JOB-LOADING-STATE`** gains a table branch: skeleton rows under real headers on first load, stale rows kept on refetch.
- **`JOB-EMPTY-CONTENT`** gains empty-by-nature, empty-by-permission, and plan-limit cases.
- Quick Reference gains two rows.

---

## [1.7.0] - 2026-10-01

### Added

- **`JOB-VISUALIZE-DATA`** (job 21): charts, KPI tiles, sparklines and dashboards. A single value is a stat tile in a Card; everything else hands the form choice to the new `vois-dataviz` skill; dashboard containers are Card, Tabs, one filter row, Skeleton and per-state empty and error handling. `SKILL.md` Quick Reference, Job Index and Relationship section updated; `data/components-rules.json` gains the entry.

---

## [1.6.0] - 2026-10-01

### Added

- **`JOB-ACCEPT-TEXT` gains an InputOTP branch** for a fixed-length one-time code (email or SMS verification, authenticator), with a "Why not a plain Input?" rationale. Check the exact component name against the workspace manifest. `SKILL.md`'s Quick Reference and `README.md` updated.

### Changed

- **`JOB-ACCEPT-TEXT`** textarea guidance now points to `field-sizing: content` (`DS-LAYOUT-FIELD-001`) and the line-count tokens instead of "set rows" and "auto-resize".
- **`JOB-EXPOSE-ACTIONS`** now says two visible actions is the target and three is the ceiling.
- **`JOB-TRIGGER-ACTION` rationale** no longer states 44×44px; it points to `var(--hit-area-min)`.

---

## [1.5.0] — 2026-09-12

### Added

- **`JOB-OVERLAY-INTERACTION` gains an explicit Popover branch** for editing exactly one field/value anchored to the specific row/item that triggered it (e.g. changing one row's status inline from a table). Previously, a single-field edit that also "related to an item in a list" satisfied both the Dialog branch's condition (1-4 fields, self-contained) and the Sheet branch's condition (relates to a list item) with nothing to disambiguate them — confirmed as a real gap by running `vois-eval`'s scenario set blind against a fresh agent, which reasoned its way to a defensible third answer (Popover, via `JOB-CONTEXTUAL-INFO` + `JOB-DATA-ENTRY`) that the decision tree never explicitly ruled in or out. Sheet's condition is now scoped to "a handful of fields or more" so the two branches no longer overlap. Two new rationale Q&As explain the Popover/Sheet boundary in both directions. `SKILL.md`'s Quick Reference table, `README.md`'s job-pairs table, and the Figma edition all updated to match.

---

## [1.4.2] — 2026-07-23

### Fixed

- **Tool name correction** — every reference to `record_component_choice` and `report_pattern_gap` updated to the real registered MCP tool names, `vois_record_component_choice` and `vois_report_pattern_gap`. The "optional if available" framing (added in the standalone rework) is unchanged — only the name was wrong, not the optionality. `vois_report_pattern_gap`'s example call also gains its real required arguments (`skillVersion`, `userGoal`, `attemptedFallback`, `reasoning` — not `description`/`closestPathId`/`gapDescription`).

---

## [1.4.1] — 2026-07-23

### Removed

- The seven `references/*.md` files (`feedback-and-confirmation.md`, `overlays-and-containers.md`, `navigation-and-switching.md`, `selection-and-input.md`, `contextual-info-and-actions.md`, `display-and-identity.md`, `forms-and-process.md`) are deleted — confirmed fully redundant with `data/components-rules.json` (every decision tree node and "why not X" rationale traced back 1:1) now that the JSON has been verified in use. `SKILL.md`'s Job Index no longer lists file paths; it maps Job ID → job name directly.
- **Version bump:** `1.4.0` → `1.4.1`

---

## [1.4.0] — 2026-07-23

### Added

- **`data/components-rules.json`** — all 20 `[JOB-...]` decision trees as structured `condition → recommendation` nodes (including nested sub-branches), with every "Why not X?" explanation preserved as a `rationale` entry — the reasoning is what makes a recommendation defensible, so it isn't dropped in the conversion.

### Changed

- `SKILL.md`'s Job Index now points to `data/components-rules.json` for programmatic lookup by `id`/`number`, alongside the existing per-file table for prose reading.
- **Version bump:** `1.3.0` → `1.4.0`

---

## [1.3.0] — 2026-07-21

### Changed

- **Standalone-safe:** `record_component_choice` and `report_pattern_gap` are now optional — call them if that MCP tool is available in your environment, otherwise proceed with your selection. Frontmatter `description` no longer states the MCP call as a requirement. This skill no longer assumes an MCP server, `vois-router`, or `vois-loop` is present.
- **Version bump:** `1.2.1` → `1.3.0`

---

## [1.2.1] — 2026-06-17

### Changed

- Updated cross-references from `vois-design-system` to its new name, `vois-tokens`.

---

## [1.2.0] — 2026-06-17

### Changed

- **Structural restructure:** `SKILL.md` split from a single 543-line file into a 107-line entry point plus seven `references/` files (`forms-and-process.md`, `navigation-and-switching.md`, `display-and-identity.md`, `selection-and-input.md`, `contextual-info-and-actions.md`, `overlays-and-containers.md`, `feedback-and-confirmation.md`), grouped by job. Only the Quick Reference table and job index remain in `SKILL.md`. No job content was added, removed, or reworded — every `[JOB-*]` ID is preserved.
- **Version bump:** `1.1.0` → `1.2.0`

---

## [1.0.0] — 2026-05-23

### Added

**Initial release of component selection skill.**

- 20 job-to-be-done rubrics covering the most ambiguous shadcn/ui component pairs
  - Dialog vs Drawer vs Sheet (overlay interactions)
  - Toast vs Banner vs Alert (transient feedback)
  - Select vs Combobox vs Command (selection surfaces)
  - Tooltip vs Popover vs HoverCard (contextual info)
  - Button vs IconButton vs LinkButton (actions)
  - And 15 more decision trees

- Decision tree format with max depth 3 for clarity
- "Why not X" explanations for each rubric to surface reasoning
- `record_component_choice` MCP tool integration — every selection is recorded
- Quick reference table mapping all 20 jobs at a glance
- Cross-references to `vois-patterns` (read before) and `vois-tokens` (read after)
- Workspace manifest guidance — handles custom or renamed components gracefully

### Architecture

- Job-first organization (not component-first)
- Semantic decision trees covering context and constraints
- Accessibility considerations surfaced where relevant (e.g., AlertDialog vs Dialog ARIA roles, Tooltip keyboard access)
- No tokens, spacing, or styling — pure selection logic
- Designed for quarterly review and refinement based on agent selection data

### Instrumentation

- Agents call `record_component_choice` after each selection
- Emits `COMPONENT_SELECTED` events to Prisma and PostHog
- Feeds the self-improving design system reconciler
- Powers quarterly rubric calibration cycles

### Related Work

- Part of the Vois self-improving design system (see [PRD 4](../self-improving-design-system/04-component-selection-layer-prd.md) for full context)
- Sits between `vois-patterns` (structure) and `vois-tokens` (implementation)
- Works alongside `righter` skill for all UI copy

### Known Limitations

- Covers shadcn/ui components in v1.0.0. Workspace extensions (custom components, renamed components) require mapping via manifest.
- No coverage of non-shadcn third-party components (future enhancement).
- Performance & Load Time bug type enum exists but has no corresponding rubric (detector planned for future release).

### Next Steps

- Quarterly review cycle starting 2026-08-23
  - Check component selection data for rubric accuracy
  - Identify unused jobs (candidates for removal)
  - Identify over-used alternatives (signal for rubric clarity improvement)
- Monitor `report_pattern_gap` submissions for component gaps not covered by the 20 jobs
- Workspace-specific overrides for component availability (if workspace has removed a shadcn component)

---

## Release Notes

### 1.0.0 Release (2026-05-23)

This is the first public release of the component selection skill. It focuses on the 20 most ambiguous shadcn/ui decisions and provides clear rubrics backed by job-based reasoning.

**What's working well:**
- Decision trees are clear and help agents make intentional choices
- "Why not X" reasoning prevents rubber-stamp decisions
- Instrumentation hook (`record_component_choice`) is seamlessly integrated

**What to watch:**
- Quarterly reviews will calibrate confidence in the rubrics based on real agent behavior
- Workspace manifests may differ from the base shadcn/ui names — readme covers this clearly, but we'll refine guidance as we see how workspaces extend

**Feedback and issues:** Submit `report_pattern_gap` events if a component decision doesn't fit any rubric, or open an issue on the [Skills repo](https://github.com/ommakes/Skills/issues).

---

## Future Versions (Planned)

### v1.1.0 (Planned: 2026-08-23)

- Quarterly calibration based on Q2 agent selection data
- Refinements to rubrics based on `report_pattern_gap` feedback
- Possible new jobs if gaps are identified

### v2.0.0 (Planned: 2027-Q1)

- Workspace-specific component overrides (if workspace has renamed or removed components)
- Integration with component deprecation workflow
- Extended coverage beyond shadcn/ui base components

---

## How to Report Issues

Found a rubric that's unclear or incomplete? Here are three ways to surface it:

1. **Call `report_pattern_gap`** while building — this is the primary feedback mechanism. The MCP tool logs it so reconcilers can aggregate the data.

2. **Open an issue** on the [Skills repo](https://github.com/ommakes/Skills/issues) with the label `skill/vois-components`.

3. **Share in Slack or email** — for qualitative feedback about the rubrics' clarity or relevance.

---

**Maintained by:** Om Suthar and the Vois team  
**Repository:** [github.com/ommakes/Skills](https://github.com/ommakes/Skills)  
**Last updated:** 2026-05-23
