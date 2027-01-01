## [1.38.0] - 2027-01-01

### Changed
- `references/motion.md` starts with a contents list. The decision test now holds everything the "Use when" column repeated, and one paragraph replaces the "Reduced motion" column: every type crossfades in place, and it names the three that add to that.
- The MOTION level follows the kind of product when nothing sets it: 7 for a consumer app, 4 for a marketplace, 3 for B2B software, 2 for an internal tool or an API platform. It stays 4 when the kind isn't known.
- Two anti-patterns that repeated earlier rules are gone: motion for its own sake (the opening and the remove-the-motion test say it) and delight that gates the task (`DS-MOTION-007`, under Delight tiers).

---

## [1.37.0] - 2027-01-01

### Changed
- `references/motion.md` is opened on every new screen, form, dialog or flow. It used to wait for a request that changes something in place, and builds skipped it.
- The table of extra skills has a row for surveys, with both guides, and says that an ordinary form is not one. The pricing and upgrade rows name `data/conversion-rules.json`, not only the skill.

---

## [1.36.0] - 2026-12-31

### Changed
- A dashboard or chart opens `vois-dataviz` and runs its chart guide, one command that prints the branch it needs. It used to send every agent to the whole decision tree.

---

## [1.35.0] - 2026-12-31

### Changed
- The route: open `righter` only after the code is saved. The lookup runs as one plain command, with `vois-components` as the fallback when it can't run.
- Words are drafted while you build and checked by `righter` once the code is saved. Step 5 and `microcopy-routing.md` used to send every word there first.
- A dashboard or chart also opens `vois-dataviz/references/decision-tree.md`.

---

## [1.34.0] - 2026-12-31

### Changed
- The build route, near the top: five skills in order, with `vois-components` as the next one. The old steps went straight to `vois-tokens` and skipped it.
- A table of the extra skills and files a request can need, picked right after the path: dashboards, onboarding, landing pages, pricing, payment and motion.
- `PATH-COMPOSITION-INVENT-LAST`: when nothing fits, stop and ask before inventing new structure. It used to say build it and name the gap.
- Each path file says to read `SKILL.md` first, for agents that open the file on its own.
- The description covers short requests, down to one form or dialog, and questions about which container fits.

---

## [1.33.0] - 2026-12-30

### Added
- Payment rules (`PATH-PAY-*`, `references/payments.md`).
- `PATH-PAGE-FIRST-SCREEN`: answer the main question first, detail in a drill-down.

## [1.32.0] - 2026-12-28

### Changed
- `PATH-B-ROW-ACTIONS-REVEAL` and `PATH-TABLE-NARROW-SELECT`: an Open button leads the floating row actions where the row opens a record.
- The same rules: two buttons at most, then a more button whose menu lists every action and is a bottom tray on a phone. One selected row shows no bulk bar.

---

## [1.31.0] - 2026-12-28

### Changed
- `PATH-TABLE-NARROW-SELECT` and `PATH-B-ROW-ACTIONS-REVEAL`: on a phone a tap selects the row and its actions float on it. No Select button or checkbox column.
- `PATH-TABLE-FILTER-SIMPLE` and `PATH-PAGE-SORT-FILTER`: on a phone Filter is an icon button.

---

## [1.30.0] - 2026-12-28

### Added
- `PATH-TABLE-SELECT-FILTERED`: selected rows stay selected through search and filters. The bulk bar counts the hidden ones, and they are listed before an action sends, changes or exports.

### Changed
- `PATH-TABLE-FILTER-SIMPLE` and `PATH-PAGE-SORT-FILTER`: each filter gets its own button. One Filter button is for widths where they do not fit.
- `PATH-TABLE-FILTER-BUILDER` and `PATH-B-COMPLEX`: the builder is only for queries the buttons cannot say.
- `PATH-TABLE-NARROW-SELECT` and `PATH-B-NARROW`: a narrow table that scrolls sideways shows no checkboxes until Select.

---

## [1.29.0] - 2026-12-28

### Changed
- `PATH-B-ROW-ACTIONS-REVEAL` and `PATH-B-NARROW`: a narrow table that scrolls sideways pins only the first column. More floats above the row at the trailing edge instead of sitting in a second pinned column, and filtered or sorted columns come right after the first. Two pinned columns left too little room to read data on a phone.

---

## [1.28.0] - 2026-12-28

### Added
- `references/marketing-sections.md`: how to build each landing page section (`PATH-G-SEC-*`, 8 rules), with links to real sites on Mobbin. Existing `PATH-G` rules win where sites differ.

### Changed
- `PATH-G-FOOTER`: footer links use the `small` text style, not h2 size.
- `PATH-G-DETAIL` and `PATH-G-SEC-FAQ`: a page that sells a paid product may show up to 6 questions. Other homepages still show 3.

---

## [1.26.3] - 2026-12-28

### Changed
- Stacked fields are spaced by `--space-v-between-inputs` (12), not `gap-6` (24), in `forms.md`, `form-field-groups.md` and `data/patterns-rules.json` (`PATH-C-SIMPLE`, `PATH-C-MEDIUM`, `PATH-FIELD-COLUMN-GAP`). This matches the token and the registry `FieldGroup`. Column and section gaps do not change.
- Button gaps are `--space-h-between-actions` (16), not 20.
- `PATH-D-SIZE`: a small dialog is 360 to 480 wide, a large one is 640, and a large one is a full page below `--breakpoint-md`.
- The `SKILL.md` spacing quick reference no longer gives a flat 24px between heading and body. Related text uses `--space-v-between-text` (8), and text to a field or other component uses `--space-v-text-to-component` (20).

---

## [1.27.0] - 2026-12-28

### Added
- `references/spacing-relationships.md`: which gap goes between two elements, by relationship, and that gaps inside a group are smaller than gaps between groups.

---

## [1.26.2] - 2026-12-20

### Changed
- `motion.md` decision test: a new first step sends a page or route change to `vois-tokens/references/page-transitions.md` (`DS-MOTION-008` to `012`). The test has thirteen steps now.
- `table-list.md`: date-entry columns take a typed date with a picker beside it (`FIELD-DATE-KIND`), instead of "use date pickers".
- `marketing-feature-media.md`: the owner table names `DS-MKT-009` to `011` for frame width, radius and elevation, and no longer lists `DS-MKT-011` under motion.
- `data/patterns-rules.json` `PATH-PAGE-RECORD`: the properties panel uses the default push panel width, as `page-templates.json` already said, not 300px (`DS-PANEL-008`).

---

## [1.26.1] - 2026-12-20

### Changed
- Table columns (`table-list.md`): date-entry columns point to `vois-fields/references/dates.md` for typed dates and ranges, and a date column keeps one format in every row (`DS-DATE-012` in vois-tokens).

---

## [1.26.0] - 2026-12-20

### Changed
- The morph types table's reduced-motion column follows the new `DS-ANIMATION-004`: no row cuts any more. What would have moved crossfades in place over `--motion-duration-fast`. The accessibility list and the checklist say the fallback is a crossfade, never a cut.

---

## [1.25.2] - 2026-12-12

### Changed
- `PATH-PAGE-NAV`: the pointer to the runnable navigation example is now plain text. The example lives outside the skill folder, so a relative link broke for anyone who installs only the skill.

---

## [1.25.1] - 2026-12-12

This change merged earlier without a version bump.

### Changed
- Edit forms with user data: the final Cancel or Delete confirmation is a centered AlertDialog on desktop and a bottom sheet on phones (`PATH-D-1`). It says what data will be lost.

---

## [1.25.0] - 2026-12-11

### Added
- `PATH-TABLE-TRUNCATE`: cut table text in the middle.
- `PATH-TABLE-STRIPE` and `PATH-TABLE-CELL-PREVIEW`: when to stripe rows, and hover cards on cells.

### Changed
- `PATH-B-ROW-ACTIONS-REVEAL`: row actions are always shown, pinned to the trailing edge. A narrow table shows only More.
- `PATH-TABLE-BULK-BAR`: a floating bar stays within the table, wraps on narrow screens and returns focus to the header checkbox on clear.

## [1.24.1] - 2026-11-30

### Changed
- Reverted the 1.24.0 thinning of `SKILL.md` (143 lines back to 204): the checklist, telemetry call bodies, relationship section and long reference-table cells are restored to their 1.23.10 text. No rule, path ID or reference file changed.
- Why: thinning `vois-components` `SKILL.md` showed no cost or token saving on the `skills` arm (see `vois-components` 1.45.5), and no held-out tasks exist to measure this one.

## [1.24.0] - 2026-11-30

### Changed
- Thinned `SKILL.md` (204 to about 143 lines) as Phase 4 of the JIT retrieval plan. Removed the "Quick Checklist Before Implementation" (it repeated "Before You Write Anything" and the reference table), compressed the telemetry call bodies (`vois-loop` lists every argument), turned "Relationship to Other Skills" into one line per skill, and shortened the longest "Covers" cells in the reference table. No rule, path ID or reference file changed.
- Not yet measured. The Phase 2 and 3 gate (required-rule recall, eval score, packet size) has no held-out task set for `vois-patterns`, so this change is a draft until one exists.

## [1.23.10] - 2026-11-30

### Fixed
- PATH-M data and doc were out of sync after the 1.23.9 rewrite. Tagged the doc sections for PATH-M-BUILDS-G, STATE-VS-FLOW, EVIDENCE, RESPONSIVE and REDUCED-MOTION, and added the missing PATH-M-VIDEO rule. No rule wording changed.

## [1.23.9] - 2026-11-27

### Changed
- Revised PATH-M marketing feature media guidance into an explicit treatment-selection decision system: centered, split, triptych, and bento now have best-fit and rejection criteria.
- Separated primary media treatment from composable frame, chrome, blend, focal callout, and behavior rules.
- Added claim-to-evidence guidance, state-vs-flow media selection, shared responsive rules, and clearer performance/accessibility ownership.
- Updated PATH-M routing in SKILL.md and the structured decision index.

# Changelog: vois-patterns

All notable changes to the vois-patterns skill are documented here. This file tracks rule updates, new templates, and improvements based on usage data and feedback.

Format: **Version** | Date | Type | Summary

---

## [1.23.8] - 2026-11-27

### Added
- `references/marketing-feature-media.md` and PATH M (`PATH-M` plus eleven `PATH-M-*` nodes in `data/patterns-rules.json`): treatments (centered, triptych, split, bento), frame, device chrome, backdrop blend, scroll motion, reduced motion, and focal callouts for product media inside marketing feature blocks. Builds on `PATH-G`. Evidence from six Mobbin marketing feature sections. Type values for frames, chrome, and motion route to `vois-tokens` (`DS-MKT-009` to `DS-MKT-011`).

---

## [1.23.7] - 2026-11-26

### Changed
- **`PATH-TABLE-BULK-DESTRUCTIVE` builds on `PATH-TABLE-BULK-BAR`, and names AlertDialog.** In the Phase 2 adversarial retrieval run, ADV-02 (bulk delete from a table) missed `PATH-TABLE-BULK-BAR` in 3 of 3 samples, because the rule was not reachable from `JOB-CONFIRM-DESTRUCTIVE`. The rule now lists it in `Builds on`, so `query.mjs --id PATH-TABLE-BULK-DESTRUCTIVE` points at it. The rule also said "Use a Dialog (see JOB-CONFIRM-DESTRUCTIVE)", which conflicted with that job, which picks AlertDialog for an irreversible action. It now says AlertDialog.

---

## [1.23.6] - 2026-11-25

### Changed
- **`PATH-B-ROW-OPEN`: the row drawer pushes or overlays by width.** The rule said only that the table stays visible. Held-out task HELD-03 expected a side panel that is inline on desktop and overlays on narrower windows. The rule now says it pushes the table aside from `--breakpoint-md` when `DS-PANEL-003` passes, overlays it otherwise, and is full screen below `--breakpoint-md` (`DS-PANEL-002`). No token changed: the push and overlay logic was already in `DS-PANEL-002`, `DS-PANEL-003` and `DS-PANEL-006`.

---

## [1.23.5] - 2026-11-25

### Changed
- `PATH-PAGE-OVERLAY`, `PATH-PAGE-SORT-FILTER`, the Collection table template and `references/page-templates.md` name the component for filters on a phone: a full screen Drawer (vois-components `JOB-OVERLAY-INTERACTION`), where they said "a full screen panel" and vois-components said "slides from the bottom". Behavior is unchanged (every panel is full screen on a phone, `DS-PANEL-002`). A row edit or preview is still a right Sheet on tablet and desktop, now stated with its name. Found by Phase 0, where the models answered "a full screen Sheet" for filters on EVAL-043 and EVAL-055.

## [1.23.4] - 2026-11-16

### Changed
- `references/dialogs-and-action-sheets.md`: the footer is two buttons on the right, and a third is an optional ghost or link button on the left, only when the dialog is wider than 400px. The file said both "optional tertiary on the left" and "at most two buttons"; it now says one thing, the same as `DS-MODAL-005` in vois-tokens 1.43.0.

## [1.23.3] - 2026-11-16

### Fixed
- `scripts/check-questions.mjs` treated an empty array or empty object as present, so a copy entry with `rules: []`, `path_ids: []` or `examples: {}` passed. Each copy field now has a type (string, list of strings, list, object) and must hold something. A wrong type fails, and so do blank strings (zero-width characters count as blank), `[""]`, `{}`, `NaN` and `null`. Self-tested on those inputs, and by breaking real entries in a copy.

## [1.23.2] - 2026-11-16

### Changed
- The nine questionnaire copy entries leave `righter/data/components.json` (righter 1.12.0) and live in `data/questionnaire-copy.json`, next to the `vois-questionnaire` registry item. Content is unchanged. `scripts/check-questions.mjs` reads the new file and still checks shape, ids and em dashes. `references/questionnaires.md` points to it. The standalone questionnaire repo is dropped, since registry items hold only code files.

## [1.23.1] - 2026-11-16

### Added
- `references/questionnaires.md` points to the new `vois-questionnaire` registry item (registry 0.19.0), so the components for `PATH-H` can be installed instead of hand-built.
- `scripts/check-questions.mjs` fails if `registry/vois/questionnaire/question-engine.js` is missing or differs from `scripts/question-engine.mjs`.

## [1.23.0] - 2026-11-15

### Added
- `PATH-H` (7 nodes) and `references/questionnaires.md`: surveys, intake forms, quizzes and polls. One question per screen, component per question type, Likert, rank by drag, multi-select limit, progress, required and errors, prefill, poll and quiz results.
- `data/question.schema.json`, `examples/survey-good.json`, `scripts/question-engine.mjs` and `scripts/check-questions.mjs` (checks the schema, the example, the engine, the PATH-H nodes, the tokens and the righter copy ids).
- `docs/questionnaire-explainer.html`, an interactive explainer.

## [1.22.0] - 2026-11-15

### Added
- `PATH-D-1` to `PATH-D-5`, the container ladder in `references/dialogs-and-action-sheets.md`: confirm, form dialog, large dialog, side peek, page. Walk them in order and take the first that fits. The field counts follow `vois-components` `JOB-OVERLAY-INTERACTION` (four for a Dialog, eight for a Sheet), not the 7 in the gap plan. A flow with steps is a page, and dialogs are never stacked.

### Changed
- "Action sheet" is now "bottom sheet" where it means the mobile container (`PATH-D`, `PATH-PAGE-OVERLAY`, the confirmation and discard text). "Action sheet" stays for a short list of choices that ends in a separate Cancel. The file keeps its name, `dialogs-and-action-sheets.md`.
- `PATH-D` points to the build rules in vois-tokens `references/overlays.md`: a bottom sheet is at most 90dvh, and a dialog that takes text is a full-screen form on a phone.

## [1.21.0] - 2026-11-13

### Added

- **`PATH-DENSITY-PRODUCT`** (`references/content-density.md`): a product sets `workbench` or `relaxed`. Workbench moves Standard pages to Dense. Relaxed moves Dense pages to Standard. Spacious never moves. A product that sets nothing keeps the template tier. The touch rule applies after it.
- **`references/native-behavior.md`** with six rules: `PATH-NATIVE-SHEET-KIND`, `-FORM-SHEET`, `-DISMISS`, `-SWIPE-ROW`, `-BACK`, `-REFRESH`. Written from iOS screens and flows on Mobbin, each with its links. Android is not observed: Mobbin has no Android filter, so the file lists Android guidance as notes only.
- `SKILL.md` routes PATH D to the new file for phones.

### Changed

- **`PATH-PAGE-DENSITY-TOUCH`** keys on input, not width. Dense becomes Standard when the primary input is not a fine pointer (`(pointer: fine)` does not match), at any width. Unknown input counts as touch. An iPad with a trackpad reports a touch primary input, so it stays at regular rows.
- `PATH-PAGE-DENSITY-MAP` says Dense "with a fine pointer", not "on desktop". The Dashboard density note and the density note in `page-templates.json` say the same.
- `PATH-PAGE-BREAKPOINTS` adds `expanded` (840px) as an extra check for native Android layouts.
- The form-sheet rule says a tall iOS modal sheet counts as the "full screen on phone" overlay in `PATH-PAGE-OVERLAY`. `PATH-PAGE-OVERLAY` itself is unchanged.

---

## [1.20.0] - 2026-11-12

### Added

- **`layout` field on all 21 page templates** in `data/page-templates.json`: `shell` (app or site), `frame` (contained or fill), `regions`, `collections` (with caps per grid class) and `panels` (push, overlay or two-pane). Sizes are token names. `layout_fields` in the same file defines each field. The rules that use it are `DS-GRID-*` and `DS-PANEL-*` in `vois-tokens`.
- `layout_fields` says `from` is the first window class, the same tier the responsive text uses. Panels may have `until` and must have `below`. Caps for narrow and snug refine the phone text: phone text describes narrow, and snug (600px to 767px) may hold more columns.
- `layout_fields` says which values are proposals and not from the template text: overlay panel size tiers, and the marketing logo caps above the phone.
- Dashboard gains a notifications panel. Browse's filter drawer stops at the wide class. Record, Feature and Case study have notes for grids not yet listed in `collections`. Browse says to measure the card area.
- A short "The layout field" section in `references/page-templates.md`.

### Changed

- Tier names in the page width rule are now `roomy` and `wide`, not `md` and `lg`. The four side columns (feed right rail, browse filters, case study company facts, article contents) each use their own token instead of `--region-aside`.
- **Record detail** no longer says "300px". Its properties panel uses `--panel-push-default`.
- **Split view** now starts at an 800px window, because two panes need `--pane-min` each. Between 768px and 799px it behaves like the phone. The tablet text and the layout note say so.
- **`PATH-PAGE-BREAKPOINTS`** says phone splits in two at 600px for grids, so check phone at 360px and 600px.

---

## [1.19.0] - 2026-10-28

### Added

- **Onboarding steps** template (`PATH-PAGE-ONBOARDING`, level 4, both product types, Spacious): a 2 to 5 step setup with a numbered 1-2-3 stepper, one question group per step, Back at the far left and Skip then Next at the right, a sticky Back and Next bar on phone, and a done screen that is not a counted step. Seven Mobbin references (QuickBooks, Calendly, Navattic, Typeform, HubSpot, Remote, Pipedrive).
- **`PATH-PAGE-SORT-FILTER`**: Filter and Sort are pinned to the top right of every table, list and card grid, on the search row, at phone, tablet and desktop. Applied to Collection, Data grid, Browse, Members, Invoices, Report, Customer stories, Blog index and the split-view list.
- Blog post template gains reading time, a newsletter signup and previous and next links.

### Changed

- `PATH-PAGE-ARTICLE` is now named Blog post. The ID is unchanged.
- Browse no longer uses a sticky bottom Filter and Sort bar on phone. The buttons stay top right.
- `PATH-PAGE-BUTTON-ORDER` adds the step-flow case: Back sits alone at the far left.
- `PATH-PAGE-BUTTON-ORDER` also says buttons in a footer or sticky bar are right-aligned with the 20px gap step (16 to 24px allowed) between them, not spread to the edges. The Settings and Record save bars in the wireframes were fixed to match.
- `PATH-TABLE-FILTER-SIMPLE` and `table-list.md` now point at `PATH-PAGE-SORT-FILTER` instead of saying only "beside" the search field or "anchored top right of table".
- **Version bump:** `1.18.0` → `1.19.0`

### Judgment calls to review

- Two compact top-right buttons on phone, instead of a bottom bar, is a call made to keep one position everywhere. A bottom bar is easier to reach with a thumb.
- On a layout with a persistent filter sidebar (Browse on desktop), Filter still sits top right and shows or hides the sidebar.
- The onboarding stepper follows `vois-components/references/stepper.md` (2 to 5 steps, current label only on phone). That spec says no Mobbin evidence was checked. The references above are the first.
- For SaaS, `onboarding-flow` says not to block the product behind a wizard unless the account cannot work without it. Use this template only for those required steps, then drop people on the dashboard with a checklist.

---

## [1.18.0] - 2026-10-28

### Added

- **Page templates** in `references/page-templates.md` and `data/page-templates.json`: 20 whole-page skeletons in five levels (Entry, Hub, Index, Detail, Utility) for consumer and SaaS products, including marketing levels (pricing, feature, customers, blog, case study, article, contact) and app pages with tables (collection, data grid, split view, report, team, invoices). Each entry has purpose, navigation, phone, tablet and desktop behavior, overlays and states, density tier, routed paths and Mobbin references.
- **`PATH-PAGE`** with one `PATH-PAGE-<NAME>` node per template, and nine cross-cutting rules: `PATH-PAGE-BREAKPOINTS`, `PATH-PAGE-LEVELS`, `PATH-PAGE-NAV`, `PATH-PAGE-DENSITY-MAP`, `PATH-PAGE-DENSITY-TOUCH`, `PATH-PAGE-OVERLAY`, `PATH-PAGE-BUTTON-ORDER`, `PATH-PAGE-VIEW-EDIT`, `PATH-PAGE-TABLE-WIDTH`.
- `content-density.md`: a short section saying Dense is for pointers and what changes on touch widths.

### Judgment calls to review

- Which template sits in which density tier is a proposal. Pricing and contact are Standard, not Spacious.
- Stacked buttons on phone put primary on top. Side by side order is set; stacked order is not.
- Five slots on the phone tab bar.
- Templates are skeletons. Where a template and a routed rule (`PATH-F`, `PATH-G`, `PATH-B-NARROW`, `PATH-D`) differ, the routed rule wins.

### Changed

- **Version bump:** `1.17.0` → `1.18.0`

---

## [1.17.0] - 2026-10-09

### Added

- **Motion decision test grows to twelve steps** in `references/motion.md`: collapse to indicator, typed input, tray, chart range change and small state changes join the existing patterns. The tray goes before grow-from-trigger.
- **Delight tiers** (T1 detail, T2 moment, T3 occasion) under "Frequency and emphasis", with the rules every tier follows (`DS-MOTION-007`). The router's MOTION dial caps them.
- **Eight worked examples**: shared letters inside a word (Craft to Creative), a label morph with an icon, collapse to indicator, typed input, shared element with context, a tray, regroup and a chart range change.
- **Five anti-patterns**: out then in, a tray that remounts, blur on the traveller, replaying a chart on refetch, delight that gates the task.
- **A "Remove the motion" review**: take the motion out of a flow and see what is lost. If nothing, cut it. If something, name the job.
- Accessibility: an interruption continues from where the motion was, and a tray moves focus after the swap, not during it.

### Changed

- The morph types table has 13 rows. Typed input and the label morph rows are rewritten. The directional row says tab bars move faster than steppers.
- `SKILL.md` lists every motion pattern. Its list named seven and left out the icon morph.
- **Version bump:** `1.16.0` → `1.17.0`

---

## [1.16.0] - 2026-10-09

### Added

- **Status button** in `references/motion.md`: a decision-test step, a row in the morph types table, and a worked example (Book now, spinner, check).

### Changed

- The decision test has a new step 2, so the old steps 2 to 8 are now 3 to 9.
- The slow confirmation anti-pattern names its one exception, the status button's done hold, capped at 500ms.
- **Version bump:** `1.15.0` → `1.16.0`

---

## [1.15.0] - 2026-10-09

### Added

- **`references/motion.md`**: when a state change should travel, morph, or stay still. It covers the decision test (shared element, label morph, icon morph, number ticker, directional, grow-from-trigger, reorder, then crossfade or nothing), a table of morph types with reduced-motion fallbacks, worked examples (Save to Saved, Review order to Submit order, a label with no overlap, a number ticker, an avatar moving into a header, a directional tab change, a confirmation panel), frequency rules, accessibility rules including the keyboard-moves-do-not-slide rule, anti-patterns, and a checklist.
- Timing and easing values stay in `vois-tokens/references/animation.md`. The new reference points there instead of restating numbers.

### Changed

- **Version bump:** `1.14.2` → `1.15.0`

---

## [1.14.2] - 2026-10-06

**Fix** | `PATH-PERM-PII-MASK` said the full value appears only on a detail view, while `PATH-PERM-PII-REVEAL` puts a per-field reveal on the list, card, or header. Both now say the full value reaches only roles that need it, through the reveal control wherever the masked value appears or on a detail view, and a role that never needs it never receives it.

---

## [1.14.1] - 2026-10-06

**Fix** | `PATH-C-SIMPLE`, `PATH-C-MEDIUM` and `PATH-D` in `data/patterns-rules.json` still said `24px (spacing-md in vois-tokens)`, `40px` and `20px`. `spacing-md` doesn't exist, and the 1.9.0 fix to `forms.md` and `dialogs-and-action-sheets.md` never reached the JSON, which wins on conflict. They now name the scale step and the Tailwind class (`gap-6`, `gap-10`, `gap-5`), as the markdown does.

**Fix** | "Stepper" meant two things: the step indicator in `vois-components` and a plus and minus quantity control in the pricing rules. The pricing rules (`PATH-PRICE-S3`, `PATH-PRICE-T1`) and the action-sheet list now say "quantity control". Stepper means only the step indicator. `README.md` version corrected from 1.12.0.

---

## [1.14.0] - 2026-10-06

**Added** | Personal data rules in `references/permissions-and-conditional-logic.md`: `PATH-PERM-PII-MASK` (mask by default, on the server), `PATH-PERM-PII-REVEAL` (per-field reveal, re-mask, log high-risk reveals), and `PATH-PERM-PII-KEEP-OUT` (no personal data in URLs, titles, file names, or analytics). Marked `judgment`: the decision to add them is confirmed, the wording has not been reviewed and no Mobbin evidence was checked. Copy rules live in righter `no-pii-in-copy`.

---

## [1.13.1] - 2026-10-02

**Fix** | `references/form-field-groups.md` pointed to `data/tokens.additions.json`, which does not exist. It now points to the `widths` group in `vois-tokens/data/tokens.json`, where those four tokens live.

---

## [1.13.0] - 2026-10-02

**Add** | New `references/marketing-pages.md` and PATH G (`PATH-G` plus eight `PATH-G-*` rules in `data/patterns-rules.json`): one idea per section, three blocks max in a row or stack, detail behind a link, image tile first, no dividers, left-align by default, one primary button per view and at most two repeats, footer at heading scale. These are taste rules for marketing surfaces only. Type scale and spacing live in `vois-tokens` (`DS-MKT`), word limits in `righter`.

**Note** | The numbers behind these rules come from one reference site and one mockup. The rules say so in the file.

---

## [1.12.0] - 2026-10-02

**Add** | Three narrow-screen rules in `references/table-interactions.md`: `PATH-TABLE-NARROW-ROW` (stacked row anatomy), `PATH-TABLE-NARROW-OPEN` (full-width drawer with a back control), `PATH-TABLE-NARROW-SELECT` (selection as a mode, with a bottom bulk bar). From a Mobbin pass on iOS list and selection screens.

**Note** | The 4-column cutoff in `PATH-B-NARROW` is unchanged. Mobbin showed phone apps using list rows, not shrunken tables, and had no narrow web table to test the cutoff against. `PATH-TABLE-NARROW-OPEN` is judgment, not observed.

---

## [1.11.0] - 2026-10-02

**Add** | New `references/table-interactions.md` (companion to PATH-B): selection and bulk actions, sort, filters, columns, density, saved views, URL state, keyboard, inline edit and save model, loading, empty, and error states, partial failures. 32 `PATH-TABLE-*` rules.

**Add** | `PATH-B-SIMPLE`, `PATH-B-COMPLEX`, `PATH-B-ROW-OPEN`, and `PATH-B-EDIT` in `references/table-list.md`. Simple tables scroll vertically only and stick the header to the page. Complex tables own both scroll axes, scroll one axis per gesture, and get a density toggle.

**Change** | Row detail container. The `PATH-B` outcome used to say: quick edit uses a right sidebar, view-first uses a modal. Now: a drawer by default for both, with an Open action that escalates to a full page when the record has tabs, a timeline, related records, or a long form. A dialog is for confirmations only. Mobbin showed a side panel for row detail in every example found, including view-first ones. Set by Om. This changes existing guidance, which is why it is a minor version.

**Change** | `PATH-B-NARROW` is unchanged, but `table-list.md` now says a table in the narrow scroll layout follows the complex-table scroll rules.

**Change** | `design-previews/patterns/table-with-sidebar-detail.html` copy updated to match.

---

## [1.10.1] - 2026-10-01

**Change** | Relationship section points data screens (dashboards, analytics views, anything with charts or KPI tiles) to the new `vois-dataviz` skill after the page structure is decided. No rule changes.

---

## [1.10.0] - 2026-10-01

**Add** | New `references/settings-interactions.md` (companion to PATH-A): save model (instant vs explicit), preference rows, notification matrix, members, integrations, typed removal, danger zone, and the email-change flow with one-time-code verification. 23 `PATH-SET-*` rules.

**Add** | New `references/form-field-groups.md` (companion to PATH-C): field widths, columns and wrap, column gap, name, address, phone, email, one-time code, auto-growing textareas, and the AI chat input. 15 `PATH-FIELD-*` rules.

**Add** | Four sub-decisions on existing paths: `PATH-D-SIZE` (dialog size tier by layout need), `PATH-B-ROW-ACTIONS`, `PATH-B-ROW-ACTIONS-REVEAL` (always visible on touch, hover reveal only where hover exists), and `PATH-B-NARROW` (stack at 4 or fewer columns, scroll with a pinned first column above that). 42 new nodes in `data/patterns-rules.json`, each with a `Builds on` list and a `basis` tag. New optional node fields: `pattern_name`, `builds_on`, `basis`, `basis_note`, `evidence`.

**Change** | `forms.md`: raw px values and a reference to the nonexistent `spacing-md` replaced with scale steps and width tokens; type-scale numbers removed in favor of style names; error and confirmation copy examples replaced with pointers to righter; field errors aligned to righter's Helper Text. `settings-pages.md` view-then-edit now points to the new save rules. `table-list.md` quick actions are 2 preferred, 3 max, matching `JOB-EXPOSE-ACTIONS`. `PATH-C-MEDIUM` points to `PATH-FIELD-COLUMNS` and `PATH-FIELD-WRAP`. `microcopy-routing.md` gains a slot for verification-code copy.

**Change** | `SKILL.md`: PATH A and PATH C read their companion file, the "read only one file" sentence is replaced, and the Reference Files table has two new rows plus the new sub-decision IDs.

---

## [1.9.0] - 2026-09-30

**Add** | New template `references/pricing-pages.md` (PATH-F): decision tree for pricing pages by billing model (flat, seat, usage, hybrid, consumer) and tier count (1 to 4), plus 53 tagged rules (`PATH-PRICE-U1` to `PATH-PRICE-C11`, grouped U, T, S, X, H, C), a don'ts list, and a pre-implementation checklist. Based on pattern review of about 45 Mobbin screens (SaaS web, consumer web, iOS paywalls). Observational only, no conversion data; a few rules are marked as design judgment. Added matching entries to `data/patterns-rules.json` (1 top-level pattern, 10 sub-decisions, 53 `cross_cutting_rule` nodes). Paywall timing and placement routes to `conversion-patterns`.

**Change** | `SKILL.md` gains PATH F in the decision tree, a Reference Files row, a "pricing" option in the container-type checklist item, and a `conversion-patterns` entry under Relationship to Other Skills. `patterns-rules.json`'s top-level `description` now mentions `pricing-pages.md` and the `PATH-PRICE-U1` to `PATH-PRICE-C11` groups.

---

## [1.8.0] - 2026-09-12

**Add** | New `references/content-density.md`: a three-tier framework (dense / standard / spacious) for how much breathing room a screen should have, picked from who's using it and how often rather than defaulted to the mid-range spacing tokens everywhere. `PATH-DENSITY-DENSE` (admin grids, comparison-heavy scanning), `PATH-DENSITY-STANDARD` (the default — forms, settings, everyday detail views), `PATH-DENSITY-SPACIOUS` (onboarding, empty states, destructive confirmations, marketing) — added to `data/patterns-rules.json` as `cross_cutting_rule` nodes. Explicitly distinguished from `[DS-SLOP-010]` (card-ification is a container-choice anti-pattern; density is a spacing/information-per-screen decision, independent of it) and related to `vois-tokens`' `DENSITY` taste dial (the dial tunes within a tier, it doesn't pick the tier). `SKILL.md` gains a Reference Files row and checklist item.

**Why now** | Confirmed via the same gap-check as `composition.md` (1.7.0): `forms.md` and `table-list.md` set fixed thresholds for their own template, but nothing in the 7 reference files offered a reusable density framework independent of the card anti-pattern.

---

## [1.7.0] - 2026-09-12

**Add** | New `references/composition.md`: a cross-cutting rule set for briefs that name a product-specific feature ("approval queue", "impersonate a user") instead of one of the five container types. `PATH-COMPOSITION-CHECK-FIRST` (translate the brief into a job and re-check the decision tree), `PATH-COMPOSITION-COMBINE` (compose two existing paths before inventing a third, with worked examples), and `PATH-COMPOSITION-INVENT-LAST` (invent new structure only as a last resort, and say what didn't fit) — added to `data/patterns-rules.json` as `cross_cutting_rule` nodes, same shape as the existing permissions/conditional-logic rules. `SKILL.md` gains a pointer to this file right after the decision tree, a Reference Files row, and a checklist item.

**Why now** | Confirmed via a gap-check read of all 7 `references/*.md` files before writing anything: no existing file states a general "compose before inventing" principle. The closest analogue, `vois-components`' `JOB-CONTAIN-CONTENT` ("why not wrap everything in a Card?"), is narrower and component-level, not page-composition guidance — `composition.md` cross-references it rather than restating it.

---

## [1.6.1] - 2026-08-29

**Change** | The "For exact Tailwind class names and token values, see vois-tokens" pointer now reads "For exact class/style syntax (Tailwind or StyleX) and token values, see vois-tokens" — vois-tokens added StyleX as a second implementation engine alongside Tailwind v4 in its own `1.12.0`; this file's structural decision trees were already engine-agnostic and needed only this wording fix.

---

## [1.6.0] - 2026-08-09

**Add** | Tagged `references/permissions-and-conditional-logic.md`'s ~6 binary, checkable rules with stable IDs (`PATH-PERM-HIDE-BY-ROLE`, `PATH-PERM-DISABLE-BY-CONDITION`, `PATH-COND-PARENT-CHILD`, `PATH-COND-PRIMARY-BUTTON`, `PATH-COND-ACCORDION-EXCLUSIVE`, `PATH-COND-CALC-TABLE-ROWS`) and added matching entries to `data/patterns-rules.json`. This file previously carried no PATH- tags at all — rules like "never stack more than 4 rows" and "primary button disabled until all required fields are valid" existed only as prose, invisible to anything querying the corpus by ID. A new `node_type: "cross_cutting_rule"` distinguishes these from the per-template decision-tree nodes (`top_level_pattern`/`sub_decision`): they apply across templates rather than nesting under one PATH, so `parent` is `null`, same as a top-level pattern.

**Add** | Source-of-truth note in `SKILL.md`: `data/patterns-rules.json` is canonical for a path's condition/outcome, `references/*.md` may restate for readability, JSON wins on conflict — now enforced in CI by the new repo-level `scripts/check-rule-sync.mjs`.

**Change** | `patterns-rules.json`'s top-level `description` updated (previously said `permissions-and-conditional-logic.md` "carries no PATH- tags at all... not represented here" — no longer accurate). `microcopy-routing.md` stays untagged — it's a routing checklist to righter, not a testable requirement. `SKILL.md`'s reference-file table row for `permissions-and-conditional-logic.md` now lists its Path IDs instead of "— (cross-cutting)".

---

## [1.5.1] - 2026-07-23

**Fix** | Corrected `record_pattern_decision` → `vois_record_pattern_choice` and `report_pattern_gap` → `vois_report_pattern_gap` (the real registered MCP tool names) across SKILL.md, README.md, and references/microcopy-routing.md. Also fixed the example call's argument shape — the real tool takes `skillVersion`/`pathId`/`userGoal`/`thresholdInputs`, not `pathId`/`confidence`/`reasoning` (`confidence` doesn't exist on the real tool). The "optional if available" framing is unchanged.

---

## [1.5.0] - 2026-07-23

### Added

- **`data/patterns-rules.json`** — every `[PATH-X]`/`[PATH-X-Y]` tagged decision node (10 total) as `{ id, condition, outcome, source_file }`, for a quick lookup without reading a whole reference file. Only 10 of this skill's decision points carry an explicit tag (unlike vois-tokens' `DS-*` corpus, which tags nearly every rule) — the untagged IF/THEN branches, worked examples, and righter-routing call-outs stay in `references/*.md`.

### Changed

- `SKILL.md` notes the structured lookup alongside the existing decision tree and reference file table.
- **Version bump:** `1.4.0` → `1.5.0`

---

## [1.4.0] - 2026-07-21

### Changed

- **Standalone-safe:** `record_pattern_decision`, `report_pattern_gap`, and the reference to `record_component_choice` are now framed as optional — call them if that MCP tool is available in your environment, otherwise skip and proceed. This skill no longer assumes an MCP server, `vois-router`, or `vois-loop` is present.
- **Version bump:** `1.3.1` → `1.4.0`

---

## [1.3.1] - 2026-06-17

### Changed

- Updated cross-references from `vois-design-system` to its new name, `vois-tokens`.

---

## [1.3.0] - 2026-06-17

### Changed

- **Structural restructure:** `SKILL.md` split from a single 776-line file into a 137-line entry point plus seven `references/` files (`detail-pages.md`, `microcopy-routing.md`, `table-list.md`, `dialogs-and-action-sheets.md`, `permissions-and-conditional-logic.md`, `settings-pages.md`, `forms.md`). No path content was added, removed, or reworded — every path ID (`[PATH-A]` through `[PATH-E]` and their sub-paths) is preserved. `record_pattern_decision` still only ever gets called with the specific sub-path IDs that existed before.
- **Version bump:** `1.2.0` → `1.3.0`

---

## [1.0.0] - 2026-05-12

### Initial Release

First public version of vois-patterns skill. Consolidates structural decision trees and UI patterns used across Vois projects.

#### Added
- **5 core templates**
  - Settings Page template (sidebar nav and tabbed variants)
  - Table/List with Details template (sidebar vs modal selection)
  - Form (Create/Edit) template (view/edit states, complexity tiers)
  - Dialog/Action Sheet template (breakpoint-based behavior)
  - Detail Page template (read-only view)

- **Macro decision trees**
  - Container type selection (what should I build?)
  - Settings depth (sidebar vs tabs)
  - Form complexity (1-6 fields → 7-15 → 15+)
  - Table details container (sidebar vs modal)
  - Permissions rules (hide vs disable)
  - Form states (view vs edit)

- **Micro patterns**
  - Spacing tokens and rules (24px, 40px, 20px standards)
  - Typography/color tokens (text-primary, text-secondary, text-instruction)
  - Form validation and error messaging
  - Accordion/expandable item rules
  - Conditional logic (parent/child inputs)
  - Binary choice handling (radio vs dropdown)

- **Righter skill integration**
  - Every microcopy decision routes to righter skill
  - Explicit list of copy elements to write with righter
  - Examples of wrong → right copy patterns
  - Routing for: labels, helpers, errors, buttons, status, confirmations

- **Permission rules**
  - Hide elements user can't see (role-based)
  - Disable (but show) elements user can't edit (condition-based)
  - Visual cause/effect mapping for disabled states

- **Mobile & breakpoint rules**
  - Dialogs → action sheets on mobile
  - Dropdowns → action sheets on mobile
  - Sidebars → hamburger menus on mobile
  - Active input visibility on mobile keyboards

#### Documentation
- SKILL.md with full template details and decision trees
- README.md with quick start, examples, and FAQ
- CHANGELOG.md (this file)

#### Known Limitations
- Rules based on Vois/Personify experience; may need adjustment for other design systems
- Assumes shadcn/ui New York style components
- Assumes Next.js App Router patterns
- PostHog integration not yet implemented (planned for 1.1.0)

#### Breaking Changes
None (initial release)

---

## [1.1.0] - TBD (Planned)

### PostHog Integration & First Data-Driven Updates

Planned improvements based on agentic usage and QA validation.

#### Planned Additions
- PostHog event instrumentation (pattern_used, rule_deviations, qa_results)
- Weekly analysis loop (Claude analyzes build logs and suggests rule updates)
- Rule effectiveness dashboard
- A/B testing framework for rule changes
- Versioning support in agent loading

#### Planned Changes (TBD after data collection)
- Spacing rules for 10+ field forms (if data shows deviations)
- Clarification on "group related inputs" rule (if ambiguity persists)
- Additional section grouping examples
- Mobile action sheet edge cases documentation

#### Planned Removals
None yet

---

## How This Changelog Works

Each version documents:
1. **What changed** (Added, Changed, Removed, Fixed)
2. **Why it changed** (data, feedback, or new understanding)
3. **Evidence** (if data-driven)

### When Rules Are Updated

After 20-30 agent builds using vois-patterns, we:
1. Analyze PostHog data for deviations and failures
2. Ask Claude to identify patterns in the data
3. Document findings and proposed changes
4. Review and decide on updates
5. Implement changes in new version
6. Document the change here with evidence link

### Before You Use a New Version

Check this changelog to understand:
- Which rules were updated and why
- When the version was released
- What problems it solves

---

## Feedback & Contributions

If you notice:
- A rule that doesn't work → file an issue with evidence
- A pattern not covered → propose a new template
- Ambiguity in language → suggest clarification
- A rule that needs updating → suggest with reasoning

All feedback feeds into the analysis loop for the next version.

---

## Version Status

| Version | Status | Stability | Last Updated |
|---------|--------|-----------|--------------|
| 1.9.0 | Active | Stable | 2026-09-30 |

---

**Legend:**
- **Added** = new templates, rules, or guidance
- **Changed** = existing rules updated with rationale
- **Removed** = deprecated rules or templates
- **Fixed** = clarifications or corrections to existing rules
- **Planned** = upcoming improvements (not yet released)

---

**Last updated:** 2026-09-30  
**Current version:** 1.9.0
