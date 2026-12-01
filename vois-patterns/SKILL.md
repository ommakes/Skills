---
name: vois-patterns
description: Structural decision trees for container types, form states, table layouts, page-level patterns, and marketing feature media. Use before vois-tokens. Routes to righter skill for all microcopy (labels, errors, buttons, helpers). Use when building pages, forms, features, workflows.
version: 1.24.0
---

# Vois Patterns Skill

You are building the *structure* of pages and containers for a design system. This skill defines the architectural decisions that come *before* implementation (tokens, components, styling).

**Read this skill first.** After you determine structure here, read `vois-tokens` for implementation details (spacing, typography, components, tokens).

This skill routes to `righter` skill for all microcopy (button labels, error messages, field descriptions, helper text). Don't guess at words—follow the righter skill.

---

## Before You Write Anything

1. **What is the user trying to accomplish?** (Dashboard overview? Edit a record? Confirm an action?)
2. **Pick the container type** from the decision tree below.
3. **Read the matching reference file** for full template rules.
4. **If a `vois_record_pattern_choice` tool is available**, call it once you have picked a path, before writing code (`skillVersion`, `pathId`, `userGoal`, `thresholdInputs`; `vois-loop` lists every argument). If no path fits and `vois_report_pattern_gap` is available, call it instead of forcing a match. If neither tool is available, skip this step and note low confidence in your own output. It is telemetry, not a gate.

5. **For every word that appears in UI**, check `righter` skill. See `references/microcopy-routing.md` for the full list of what counts as copy.
6. Then read `vois-tokens` for implementation (tokens, spacing, components).

---

## Decision Tree: What Container Type Should I Build?

```
START: What is the user trying to accomplish?

├─ PATH A: Manage settings or account preferences
│  └─ → read references/settings-pages.md, then references/settings-interactions.md
│     ├─ IF: 2–3 sections only      → [PATH-A-DEPTH-SHALLOW]
│     └─ IF: 4+ sections            → [PATH-A-DEPTH-DEEP]
│
├─ PATH B: View, filter, and act on a list of items
│  └─ → read references/table-list.md, then references/table-interactions.md   [PATH-B]
│
├─ PATH C: Create a new item OR edit an existing item
│  └─ → read references/forms.md, then references/form-field-groups.md
│     ├─ IF: 1–6 fields             → [PATH-C-SIMPLE]
│     ├─ IF: 7–15 fields            → [PATH-C-MEDIUM]
│     └─ IF: 15+ fields / complex   → [PATH-C-COMPLEX]
│
├─ PATH D: Quick input, confirmation, or selection
│  └─ → read references/dialogs-and-action-sheets.md         [PATH-D]
│     └─ on a phone, also read references/native-behavior.md   [PATH-NATIVE-*]
│
├─ PATH E: View details of a single item (read-only or view state)
│  └─ → read references/detail-pages.md                      [PATH-E]
│
├─ PATH F: Show what it costs and help someone choose a plan
│  └─ → read references/pricing-pages.md
│     ├─ IF: flat, one plan                    → [PATH-F-FLAT-1]
│     ├─ IF: seat-based, 1 / 2-3 / 4 plans     → [PATH-F-SEAT-1] / [PATH-F-SEAT-3] / [PATH-F-SEAT-4]
│     ├─ IF: usage-based, 1 plan / tiered / PAYG → [PATH-F-USAGE-1] / [PATH-F-USAGE-TIERED] / [PATH-F-USAGE-PAYG]
│     ├─ IF: seat fee + included usage         → [PATH-F-HYBRID]
│     └─ IF: consumer subscription             → [PATH-F-CONSUMER-WEB] / [PATH-F-CONSUMER-PAYWALL]
│
└─ PATH G: Show what a product or business offers to people not yet using it (landing page, homepage)
   └─ → read references/marketing-pages.md                   [PATH-G]
      └─ IF: feature block needs screenshot, chrome, motion, or non-flat media
         → read references/marketing-feature-media.md         [PATH-M]
         → choose one primary media treatment from claim/media structure
         → apply composable media treatment(s)
         → choose static/motion behavior
         → read vois-components and vois-tokens for implementation

├─ PATH M: Compose product media inside a marketing feature block (screenshot, photo, illustration, device mockup)
│  └─ → read references/marketing-feature-media.md           [PATH-M]

├─ PATH H: Someone answers a series of questions written by someone else (survey, intake, assessment, quiz, poll)
│  └─ → read references/questionnaires.md                    [PATH-H]

PAGE: The task is a whole page or screen layout, not one container (regions, order, behavior at each width)
   └─ → read references/page-templates.md, then your page's entry in data/page-templates.json   [PATH-PAGE]
      Use it together with the path the template routes to. The routed path wins on content.
```

Read the reference file for the path you picked. Paths A and C each have a companion file. Read the companion when the work involves it.

**If the brief doesn't name a container type directly** (it names a
product-specific feature instead — "approval queue," "impersonate a user,"
"bulk edit"), read `references/composition.md` before assuming it needs new
structure. Most of those translate to a direct fit or a combination of two
existing paths.

**Structured lookup:** `data/patterns-rules.json` holds every tagged `[PATH-X]`/`[PATH-X-Y]` node from the tree above as `{ id, condition, outcome, source_file }` (nodes may also carry optional `pattern_name`, `builds_on`, `basis`, `basis_note`, and `evidence`) — useful for a quick condition/outcome check by `pathId` without reading a whole file. It doesn't replace the reference files: worked examples, righter-routing call-outs, and untagged conditional branches (e.g. table-list.md's table-or-list choice) only exist in the `.md` files.

**Source of truth:** `data/patterns-rules.json` is canonical for a path's `condition`/`outcome`. `references/*.md` may restate a path for readability and carries the worked examples JSON doesn't — but if the two ever disagree, the JSON wins. `scripts/check-rule-sync.mjs` (repo root) checks in CI that every `[PATH-*]` tag cited in `references/*.md` resolves to a real entry in `patterns-rules.json` and vice versa.

---

## Reference Files

| File | Covers | Path ID(s) |
|---|---|---|
| `references/settings-pages.md` | Profile, workspace, billing, notifications, members sections; view/edit state | `[PATH-A]` |
| `references/settings-interactions.md` | Save model, notifications, members, integrations, removal, danger zone, email change with one-time code | rules for settings interactions (see `data/patterns-rules.json`) |
| `references/table-list.md` | Table or list, simple vs complex, row open (drawer, full page, dialog), where editing happens, pagination, narrow layout | `[PATH-B]` `[PATH-B-SIMPLE]` `[PATH-B-COMPLEX]` `[PATH-B-ROW-OPEN]` `[PATH-B-EDIT]` `[PATH-B-ROW-ACTIONS]` `[PATH-B-ROW-ACTIONS-REVEAL]` `[PATH-B-NARROW]` |
| `references/table-interactions.md` | Selection, bulk actions, sort, filters, columns, saved views, inline edit, loading, empty and error states | `PATH-TABLE-*` rules (see `data/patterns-rules.json`) |
| `references/forms.md` | Create/edit forms by complexity tier, validation, save behavior | `[PATH-C]` |
| `references/form-field-groups.md` | Field widths, columns, spacing, name, address, phone, email, one-time code, auto-growing textareas, AI chat input | rules for form field groups (see `data/patterns-rules.json`) |
| `references/dialogs-and-action-sheets.md` | Modal vs bottom sheet by breakpoint, the container ladder (confirm, form dialog, large dialog, side peek, page), confirmation/selection dialogs | `[PATH-D]` `[PATH-D-SIZE]` `[PATH-D-1]` `[PATH-D-2]` `[PATH-D-3]` `[PATH-D-4]` `[PATH-D-5]` |
| `references/detail-pages.md` | Read-only single-record views | `[PATH-E]` |
| `references/pricing-pages.md` | Pricing pages by billing model and tier count, calculators, comparison tables | `[PATH-F]` `[PATH-PRICE-U1]` to `[PATH-PRICE-C11]` |
| `references/marketing-pages.md` | Landing pages and homepages: taste rules for marketing surfaces only | `[PATH-G]` `[PATH-G-*]` |
| `references/marketing-feature-media.md` | Marketing feature blocks: treatment choice (centered, split, triptych, bento), media, evidence, video, motion. Builds on PATH-G | `[PATH-M]` `[PATH-M-*]` |
| `references/questionnaires.md` | Surveys, intake forms, quizzes and polls | `[PATH-H]` |
| `references/permissions-and-conditional-logic.md` | Hide vs disable by role, personal data (mask, reveal, keep out of URLs), parent/child input dependencies, accordions | `[PATH-PERM-*]` `[PATH-COND-*]` (cross-cutting) |
| `references/composition.md` | A brief doesn't name a container type directly, or seems to need more than one at once | `[PATH-COMPOSITION-*]` (cross-cutting) |
| `references/motion.md` | A state change should move: decision test, morph types, worked examples, accessibility, anti-patterns. Timing values are in `vois-tokens/references/animation.md` | — (cross-cutting; rules in `vois-tokens` `[DS-MOTION-*]` and `[DS-ANIMATION-*]`) |
| `references/page-templates.md` | Whole-page skeletons by level (Entry, Hub, Index, Detail, Utility). Full entries in `data/page-templates.json` | `[PATH-PAGE]` `[PATH-PAGE-*]` |
| `references/content-density.md` | Deciding how much breathing room a screen should have — admin grid vs. everyday form vs. onboarding/confirmation moment, and the product setting (`workbench` or `relaxed`) | `[PATH-DENSITY-*]` (cross-cutting) |
| `references/native-behavior.md` | Phone sheets (modal or nonmodal), form sheets, dismiss, swipe on rows, back and close, pull to refresh. Android not observed | `[PATH-NATIVE-*]` (cross-cutting) |
| `references/microcopy-routing.md` | Full list of what counts as UI copy and must route to righter | — (cross-cutting) |

---

# Spacing Rules (Quick Reference)

These are implemented via vois-tokens; listed here for context.

- 24px vertical: heading ↔ body text
- 24px horizontal: between two input fields
- 40px vertical: body content ↔ primary action button
- 20px horizontal: between primary/secondary buttons (bottom right anchored)
- Use gap tokens on container div instead of margin-bottom on elements

For exact class/style syntax (Tailwind or StyleX) and token values, see vois-tokens.

---

# Relationship to Other Skills

- **vois-components** comes next: it picks the specific components (Dialog vs Drawer, Toast vs Banner). If `vois_record_component_choice` is available, call it after choosing.
- **vois-tokens** comes last: tokens, spacing, components, animation, accessibility.
- **vois-dataviz**: for dashboards, charts, KPI tiles, sparklines or maps, decide the page structure here, then read vois-dataviz for what goes inside it.
- **conversion-patterns**: PATH-F decides pricing page layout. Paywall timing, placement and trial questions route to conversion-patterns.
- **righter**: every word in UI comes from righter (labels, errors, helper text, status copy, confirmations). This skill picks the container; righter picks the words.
