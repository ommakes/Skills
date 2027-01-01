---
name: vois-patterns
description: Decides the structure of anything people see or click in an app or site. Use it for any request to build, add, change or design interface, right after design-ask and before any code, from a whole page down to one form or dialog, even when the request is one short line. Also use it when someone asks which container or layout fits. Structural decision trees for container types, form states, table layouts, page-level patterns, landing and pricing pages, and marketing feature media. Leads to vois-components next, then vois-tokens, then righter for the words.
version: 1.37.0
---

# Vois Patterns Skill

You are building the *structure* of pages and containers for a design system. This skill defines the architectural decisions that come *before* implementation (tokens, components, styling).

After you determine structure here, `vois-components` picks the components, and `vois-tokens` covers implementation (spacing, typography, tokens).

All microcopy (button labels, error messages, field descriptions, helper text) is checked with the `righter` skill once the code is saved. Write plain, specific words until then.

---

## The build route

When someone asks you to build, add or change something people will see, take these steps in order. Open each skill when you reach it: load the skill, or read its `SKILL.md`. Seeing it named here does not count, and neither does reading one of its reference files.

1. `design-ask`: what is really being asked, and what you are assuming.
2. `vois-patterns`: the structure, and which extra skills this request needs.
3. `vois-components`: which components, and which of them the project already has.
4. `vois-tokens`: spacing, type, color and motion. Then write the code and save the files.
5. `righter`, only after the files are saved: read every word in them, and fix it there. Do not load it with the others.

**You are at step 2.** If step 1 has not run, open `design-ask` first. Pick the path, open the extra skills it needs (the table under Before You Write Anything), then **open `vois-components`** before you write any code.

**A small change** (one control or component, or a fix on a screen that already exists) does not take this route. Look the component up instead of reading whole skills. From the app's folder, run `node <skills>/vois-components/scripts/query.mjs --local . <Component>`, where `<skills>` is the folder these skills are installed in, and build from the packet it prints. Several names can go in one command: `--local . Dialog Button`. Run it alone, as one plain command with the real path written out: no variables, loops, pipes, or other commands on the line. If it can't run, open `vois-components` instead. Open a skill only for what the packet does not answer, such as `righter` when you write more than a label.

A new screen, form, dialog or flow takes every step. When there is nothing to build (a question, a copy fix, a review), use only the skill that answers it. If `vois-router` or `vois-loop` is running the work, follow its order instead. If a skill is not installed, say so in one line and go on.

---

## Before You Write Anything

1. **What is the user trying to accomplish?** (Dashboard overview? Edit a record? Confirm an action?)
2. **Pick the container type** from the decision tree below.
3. **Read the matching reference file** for full template rules.
4. **If a `vois_record_pattern_choice` tool is available in your environment**, call it once you have picked a path, before writing any code. If it isn't available, this step is optional telemetry, not a gate — proceed to the next step.

   ```
   Tool: vois_record_pattern_choice
   Arguments:
     skillVersion: <this skill's version, from SKILL.md frontmatter>
     pathId: <one of the path IDs listed in the decision tree below, e.g. "PATH-A" or "PATH-C-MEDIUM">
     userGoal: <plain-English description of the user goal this path addresses>
     thresholdInputs: <key decision inputs used to walk the tree, e.g. { "sectionCount": 3, "reversible": false }>
     microcopyUsed: <optional array of contextKeys for any righter microcopy consulted while applying this pattern>
   ```

   There is no `confidence` argument on the real tool — decide fit using the thresholds in the decision tree itself. If no path fits well and a `vois_report_pattern_gap` tool is available, call it instead of forcing a match:

   ```
   Tool: vois_report_pattern_gap
   Arguments:
     skillVersion: <this skill's version, from SKILL.md frontmatter>
     userGoal: <plain-English description of the goal that didn't fit>
     attemptedFallback: <closest path ID used as a fallback, even though it doesn't fit>
     reasoning: <why the available decision tree didn't fit this goal>
   ```

   If neither tool is available, name the gap in your own output. Either way, when no path and no combination of paths fits, stop and ask before you invent new structure `[PATH-COMPOSITION-INVENT-LAST]`.

5. **Write plain, specific words as you build**, never placeholder text. `righter` checks all of them once the code is saved, at step 5 of the route. See `references/microcopy-routing.md` for the full list of what counts as copy.
6. **Open `references/motion.md`, every time**, and run its decision test on everything that will open, close, save, load, move or change in place. "Nothing moves here" is a fine answer, but it comes from the test. For a small change, the lookup prints a short motion check instead, and says when to open this file.

   **Then open only the extra skills this request needs**, before you pick components. Skip every row that doesn't fit:

   | The request involves | Also open |
   |---|---|
   | A dashboard, a chart, or figures people compare | `vois-dataviz`, and run the chart guide it names before you pick a form |
   | Onboarding: sign-up, setup or a first run | `onboarding-flow`, and `conversion-patterns` |
   | A website landing page or homepage | `references/marketing-pages.md` and `references/marketing-sections.md` now, `references/marketing-feature-media.md` when a block shows the product, then `vois-tokens/references/marketing-type-and-spacing.md` at step 4 and `righter/references/marketing-copy.md` at step 5 |
   | A pricing page | `references/pricing-pages.md`, `conversion-patterns` and `conversion-patterns/data/conversion-rules.json` |
   | Paying, upgrading, a plan limit, a trial, checkout, a referral, or bringing people back | `conversion-patterns`, and the rules that fit in `conversion-patterns/data/conversion-rules.json` |
   | A survey, questionnaire, quiz, poll, or a feedback or intake form with several questions. Not an ordinary form, where people fill in their own details | `references/questionnaires.md` now, then `vois-tokens/references/questionnaire-ui.md` at step 4 |

7. **Open `vois-components`** and pick the components. Run its lookup for them: one plain command, with all the names in it.
8. **Open `vois-tokens`** for tokens, spacing and motion values, write the code and save it. Only then open `righter` and check the words in those files.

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
      └─ then, per section, references/marketing-sections.md [PATH-G-SEC-*]
      └─ IF: feature block needs screenshot, chrome, motion, or non-flat media
         → read references/marketing-feature-media.md         [PATH-M]
         → choose one primary media treatment from claim/media structure
         → apply composable media treatment(s)
         → choose static/motion behavior
         → open vois-components, then vois-tokens, for implementation

├─ PATH M: Compose product media inside a marketing feature block (screenshot, photo, illustration, device mockup)
│  └─ → read references/marketing-feature-media.md           [PATH-M]

├─ PATH H: Someone answers a series of questions written by someone else (survey, intake, assessment, quiz, poll)
│  └─ → read references/questionnaires.md                    [PATH-H]

PAYMENT: The screen shows an amount due or takes a payment
   └─ → also read references/payments.md                     [PATH-PAY-*]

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
| `references/table-interactions.md` | Selection and bulk actions, sort, filters, columns, density, saved views, URL state, keyboard, inline edit and save model, loading, empty and error states, partial failures | `PATH-TABLE-*` rules (see `data/patterns-rules.json`) |
| `references/forms.md` | Create/edit forms by complexity tier, validation, save behavior | `[PATH-C]` |
| `references/form-field-groups.md` | Field widths, columns, spacing, name, address, phone, email, one-time code, auto-growing textareas, AI chat input | rules for form field groups (see `data/patterns-rules.json`) |
| `references/dialogs-and-action-sheets.md` | Modal vs bottom sheet by breakpoint, the container ladder (confirm, form dialog, large dialog, side peek, page), confirmation/selection dialogs | `[PATH-D]` `[PATH-D-SIZE]` `[PATH-D-1]` `[PATH-D-2]` `[PATH-D-3]` `[PATH-D-4]` `[PATH-D-5]` |
| `references/detail-pages.md` | Read-only single-record views | `[PATH-E]` |
| `references/pricing-pages.md` | Pricing pages by billing model (flat, seat, usage, hybrid, consumer) and tier count (1 to 4), calculators, comparison tables, trial timelines | `[PATH-F]` `[PATH-PRICE-U1]` to `[PATH-PRICE-C11]` |
| `references/marketing-pages.md` | Landing pages and homepages: one idea per section, three blocks max, detail behind a link, image tiles, no dividers, one primary button. Taste rules for marketing surfaces only | `[PATH-G]` `[PATH-G-*]` |
| `references/marketing-sections.md` | How each landing page section is built, with real site examples: hero, feature blocks, social proof, how it works, pricing teaser, FAQ, closing call to action, footer | `[PATH-G-SEC-*]` |
| `references/marketing-feature-media.md` | Marketing feature blocks: explicit centered/split/triptych/bento treatment selection plus composable media, evidence, behavior, responsive, accessibility, and performance rules. Builds on PATH-G | `[PATH-M]` `[PATH-M-*]` |
| `references/questionnaires.md` | Surveys, intake forms, quizzes and polls: one question per screen, component per question type, Likert, rank by drag, multi-select limit, progress, required and errors, prefill, poll and quiz results | `[PATH-H]` |
| `references/permissions-and-conditional-logic.md` | Hide vs disable by role, personal data (mask, reveal, keep out of URLs), parent/child input dependencies, accordions | `[PATH-PERM-*]` `[PATH-COND-*]` (cross-cutting) |
| `references/composition.md` | A brief doesn't name a container type directly, or seems to need more than one at once | `[PATH-COMPOSITION-*]` (cross-cutting) |
| `references/motion.md` | A state change should move: status button, collapse to indicator, label morph, shared element, icon morph, number ticker, typed input, directional, tray, grow-from-trigger, reorder and regroup, chart range change, small state changes. Decision test, morph types, worked examples, frequency and delight tiers, accessibility, anti-patterns, remove-the-motion review. Timing values are in `vois-tokens/references/animation.md` | — (cross-cutting; rules in `vois-tokens` `[DS-MOTION-*]` and `[DS-ANIMATION-*]`) |
| `references/page-templates.md` | Whole-page skeletons by level (Entry, Hub, Index, Detail, Utility) for consumer and SaaS products: regions, navigation by width, density by width, overlays, button order, view to edit, sort and filter position, onboarding steps. Full entries in `data/page-templates.json` | `[PATH-PAGE]` `[PATH-PAGE-*]` |
| `references/spacing-relationships.md` | Which gap goes between two elements, by how they relate, and how grouping uses space | `[PATH-SPACE-*]` (cross-cutting) |
| `references/content-density.md` | Deciding how much breathing room a screen should have — admin grid vs. everyday form vs. onboarding/confirmation moment, and the product setting (`workbench` or `relaxed`) | `[PATH-DENSITY-*]` (cross-cutting) |
| `references/native-behavior.md` | Phone sheets (modal or nonmodal), form sheets, dismiss, swipe on rows, back and close, pull to refresh. Android not observed | `[PATH-NATIVE-*]` (cross-cutting) |
| `references/payments.md` | Amount due, what it includes, saved method and autopay, pay and schedule actions, pay button states, deadline alerts | `[PATH-PAY-*]` (cross-cutting) |
| `references/microcopy-routing.md` | Full list of what counts as UI copy and must route to righter | — (cross-cutting) |

---

# Spacing Rules (Quick Reference)

These are implemented via vois-tokens; listed here for context. For any other pair of elements, use `references/spacing-relationships.md`.

- 8px vertical: between related text, such as heading and body (`--space-v-between-text`)
- 20px vertical: text to a field or other component (`--space-v-text-to-component`)
- 24px horizontal: between two input fields
- 12px vertical: between stacked fields (`--space-v-between-inputs`)
- 40px vertical: body content ↔ primary action button
- 16px horizontal: between primary/secondary buttons (`--space-h-between-actions`, bottom right anchored)
- Use gap tokens on container div instead of margin-bottom on elements

For exact class/style syntax (Tailwind or StyleX) and token values, see vois-tokens.

---

# Quick Checklist Before Implementation

- [ ] Container type selected (settings / table / form / dialog / detail / pricing) — or, if the brief didn't map directly, checked `references/composition.md` for a fit or combination before designing new structure
- [ ] If the task is a whole page: template picked from `data/page-templates.json`, checked at phone, tablet and desktop (`[PATH-PAGE-BREAKPOINTS]`)
- [ ] Content density tier picked deliberately (dense / standard / spacious) — see `references/content-density.md`, not defaulted to whatever the mid-range spacing tokens produce
- [ ] `vois_record_pattern_choice` called with `skillVersion`, `pathId`, `userGoal`, and `thresholdInputs`, if that tool is available
- [ ] Page structure sketched (what sections, what's visible, what's hidden by role)
- [ ] Permissions applied (hide/disable rules — see `references/permissions-and-conditional-logic.md`)
- [ ] All copy in the saved files checked with righter and fixed
- [ ] `vois-components` opened next, then `vois-tokens` for tokens and spacing
- [ ] Mobile breakpoint behavior defined (bottom sheets vs dialogs, sidebar, rail or bottom links, etc.)

---

# Relationship to Other Skills

**This skill ↔ vois-tokens:**

- Read this first (what to build), then vois-components (which pieces), then vois-tokens (how to code it correctly)
- vois-tokens handles tokens, spacing, animation, accessibility
- This skill handles structural decisions and microcopy routing

**This skill ↔ vois-components:**

- After picking a container type here, read vois-components to select specific components
- vois-components resolves ambiguous pairs — Dialog vs Drawer, Toast vs Banner, Select vs Combobox
- If a `vois_record_component_choice` tool is available, call it after selecting; if not, this step is optional telemetry

**This skill ↔ vois-dataviz:**

- If the screen is a dashboard, an analytics view, or contains charts, KPI tiles, sparklines or maps, decide the page structure here, then read vois-dataviz for what goes inside it
- vois-dataviz picks the chart forms, chart colors, filters and data states; it does not decide the page container

**This skill ↔ conversion-patterns:**

- PATH-F decides layout and structure of a pricing page
- Paywall timing, placement, trial-vs-no-trial, and other test-backed conversion questions route to conversion-patterns

**This skill ↔ righter skill:**

- Every word in UI is checked by righter, after the code is saved
- This skill tells you which container type
- Righter skill tells you what words go in that container
- Always check with righter, in the finished files: button labels, error messages, field descriptions, status copy, confirmations
