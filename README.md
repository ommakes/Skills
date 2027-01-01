# Skills
Claude skills for UX and product design workflows.

The Vois design system skills here (`vois-tokens`, `vois-patterns`, `vois-components`, `vois-fields`, `vois-dataviz`, `righter`) are part of **Vois design intelligence**, the name for the whole Vois suite. Skill and folder names do not change.

## Install

### Any agent

```bash
npx skills add ommakes/Skills
```

Then paste the text of [`start/vois-route.md`](./start/vois-route.md) into your project's `AGENTS.md` (or `CLAUDE.md`, or a Cursor rule that always applies). It says which skill to start with, and sends small changes to a quick lookup instead. Replace `<skills>` with the folder your skills are in, for example `.claude/skills` or `.agents/skills`. Without it, agents often open one skill and start building.

### Claude Code

Run this in Claude Code to get the Vois skills and Righter as one plugin:

```
/plugin install vois --marketplace ommakes/Skills
```

Then run `/reload-plugins` or restart Claude Code. This needs Claude Code 2.1.275 or later. The plugin holds `design-ask`, `vois-patterns`, `vois-dataviz`, `vois-components`, `vois-fields`, `vois-tokens` and `righter`, plus the skills they work with: `conversion-patterns`, `onboarding-flow`, `metrics-tagging` and `design-rationale`.

At the start of each session the plugin also gives Claude a few short lines that say which skill to start with. A hook does this by printing [`start/vois-route.md`](./start/vois-route.md). It prints that one file and the full lookup command for your machine, and does nothing else.

**The end check.** When Claude is about to finish, a second hook compares the interface code it just wrote with those lines. If steps were skipped, it lists them and Claude goes back, once. A new screen, form or dialog is checked against the whole route. A small change needs only the lookup, plus `righter` when it writes more than a label. `righter` counts only after the code was written. Motion is checked every time: a screen needs `motion.md`, and a small change needs it only when something changes on screen. The survey, conversion and landing page guides are checked only when the request and the code show one is needed. Backend work, questions, copy fixes and style tweaks pass without a word. When a step doesn't apply, Claude says why and finishes. The check is [`start/end-check.mjs`](./start/end-check.mjs): it needs Node, reads only the session's own transcript, and sends nothing anywhere. To turn it off, set `VOIS_END_CHECK=off`.

The single-skill plugins below have neither.

Every skill in this repo is also a plugin with the skill's own name. To install only Righter:

```
/plugin install righter --marketplace ommakes/Skills
```

- **Updates are off until you turn them on.** Run `/plugin`, open **Marketplaces**, select `personify-labs` and turn on auto-update. To update by hand, run `claude plugin update vois@personify-labs` in a terminal.
- **Install each skill one way.** A plugin does not replace a copy from `npx skills`, your Claude account or another plugin. Both load, and Claude can pick the older one. Remove the other copy first.

The list of plugins is in [`.claude-plugin/marketplace.json`](./.claude-plugin/marketplace.json).

A version of the `vois` plugin for Claude's plugin directory, without the two hooks, is built from [`store/`](./store) and the skill folders onto the `vois-plugin` branch. Nothing is installed from there by hand.

---

## Design System Skills (Read in Order)

These skills work together as a stack, and each one works standalone — no orchestrator or MCP server required. A small change, such as one button, goes to the lookup in vois-components (`scripts/query.mjs`) instead. When you build a new screen, form, dialog or flow, they run in this order: design-ask → vois-patterns → vois-components → vois-tokens → righter. Each one names the next near the top of its `SKILL.md`, under "The build route". Extra skills join where they are needed: vois-dataviz, onboarding-flow and conversion-patterns after vois-patterns, and vois-fields after vois-components. Righter can also be used earlier for a single line, but it always closes the build. Any telemetry tool call a skill mentions (`vois_record_pattern_choice`, `vois_record_component_choice`, `vois_record_rule_usage`, `vois_get_microcopy`) is optional — if the tool isn't available in your environment, the skill degrades gracefully and the instruction is simply skipped.

Each skill's `data/*.json` is the canonical source for its rules — `references/*.md` restates them for readability and worked examples, but the JSON wins on conflict. [`scripts/check-rule-sync.mjs`](./scripts/check-rule-sync.mjs) enforces that the two never silently disagree, and runs in CI alongside [`scripts/check-verification.py`](./scripts/check-verification.py) (every rule in `vois-tokens`, `vois-dataviz` and the `vois-components` lookalike table declares `verification`, and each `detector` it names exists in code and each detector in code is claimed by a rule; it needs `node`) and `vois-tokens`' own detector regression suite (see [`.github/workflows/design-system-checks.yml`](./.github/workflows/design-system-checks.yml)).

### Vois Patterns
Structural decision trees and UI patterns that tell agents *what to build* before implementing it. Covers container types (forms, tables, dialogs, settings pages, pricing pages), state management (view/edit), and routing to righter skill for all microcopy. Marketing pages (landing pages, homepages) have their own taste rules: one idea per section, three blocks max, detail behind a link, no dividers. Tables cover simple vs complex, how a row opens (drawer by default, full page for big records), where editing happens, selection and bulk actions, and loading, empty, and error states. 

**Read first** to determine the structure and architecture of what you're building.

**Use when:** building a new page, form, table, modal, or feature and need to decide on the container type and layout pattern before writing code.

Ships as `SKILL.md` plus a `references/` folder split by pattern (detail pages, forms, dialogs, settings pages, etc.) — `SKILL.md` is the decision tree and index, references hold the full path detail.

→ [`vois-patterns/`](./vois-patterns)

---

### Vois Components
Component selection rubrics organized by job-to-be-done. Covers the high-ambiguity component choices (Dialog vs Drawer, Toast vs Banner, Select vs Combobox, etc.) with decision trees and "why not X" reasoning.

**Read second** (after vois-patterns determines structure) to pick the right specific component for each job.

**Use when:** you need to decide between similar components — which one actually fits what you're building? Optionally calls `vois_record_component_choice` after selecting, if that tool is available.

Ships as `SKILL.md` (the quick-reference table, the job index and the lookalike rules), `data/components-rules.json` (the decision trees and "why not X" answers for all 25 jobs), behavior cards in `behaviors/`, component specs in `references/` (Stepper and the motion morphs), and `scripts/query.mjs`, which answers one component, job or rule id with a small packet so an agent never reads the whole rule file.

→ [`vois-components/`](./vois-components)

---

### Vois Dataviz
Data visualization and dashboard guidance, usable for both building and reviewing. A chart-selection decision tree (12 viewer jobs to 49 results), do's and don'ts for 14 principles, 117 checkable rules, a 48-form chart catalog covering the 23 families in the UX Magazine data viz playbook, six dashboard templates, and 57 pieces of Mobbin evidence marked adopt or watch-out. Everything is machine-readable JSON, with a chart spec checker, a code detector for Recharts and shadcn chart code, and a review protocol so agents can audit and improve existing dashboards.

**Read after** vois-patterns decides the screen is a dashboard or contains charts, and before vois-components.

**Use when:** building or reviewing a chart, KPI tile, sparkline, heatmap, dashboard, date-range or filter row, or the loading, empty and error states of any of them. Optionally calls `vois_record_component_choice` and `vois_record_rule_usage`, if those tools are available.

Ships as `SKILL.md` plus `data/*.json` (canonical), generated `references/*.md`, and `scripts/` with tests.

→ [`vois-dataviz/`](./vois-dataviz)

---

### Vois Fields
Rules for specialized input fields: which keyboard, autofill, stored format, check timing and privacy handling each kind of field needs (email, phone, URL, postal code, name, VIN, driver's license, SSN, money, percent, date, one-time code). Also covers prefilled values, type-ahead pickers and sensitive data.

**Read after** vois-components has picked the input component, and before vois-tokens. Skip it when the screen has no specialized field.

**Use when:** a form asks for any of the values above, prefills a value, or picks a record by typing.

Ships as `SKILL.md` plus `data/field-types.json` (12 field types), `data/fields-rules.json` (23 `FIELD-*` rules), three `references/` files, and `scripts/check-fields.mjs` with tests.

→ [`vois-fields/`](./vois-fields)

---

### Vois Tokens
A skill for AI coding agents (Cursor, Claude Code, v0) that encodes design system rules — spacing, typography, color tokens, component patterns, animation, and accessibility — so agents produce consistent UI without guessing.

**Read third** (after patterns and components are locked in) to implement with the correct tokens, spacing, and styling rules.

**Use when:** building components or pages that should conform to a design system using shadcn/ui, Tailwind v4 or StyleX, and Motion.

Tunes within the design system's guardrails using taste dials (VARIANCE/MOTION/DENSITY, 1–10, with defaults when none are supplied; MOTION's depends on the kind of product) — dials adjust degree, never override safety, accessibility, or hard token rules. Flags DS-SLOP-* anti-tells (centered-hero, AI-gradient backgrounds, uniform three-card grids, eyebrow overuse, zigzag sections, spec-sheet tables) as advisory warnings, and enforces the redesign no-silent-changes contract when working on existing UI.

Ships as `SKILL.md` plus a `references/` folder split by topic (spacing, color, typography, components, accessibility, animation, CSS architecture, data tables, anti-slop, etc.) — read only the reference file(s) relevant to what you're building instead of the whole skill. Marketing surfaces get their own type scale and spacing ratios (`references/marketing-type-and-spacing.md`). Also ships a zero-dependency `scripts/` detector that mechanically checks the regex-verifiable subset of the rules (including DS-SLOP-002 and the table-wrapper check DS-TABLE-001) and can run as a per-edit hook in Claude Code, Cursor, or Codex — complementary to, not a replacement for, the GitHub-integrated token-drift app.

→ [`vois-tokens/`](./vois-tokens)

---

### Righter
UX writing skill. Reviews existing UI copy or writes new copy from scratch applying a defined set of principles. Covers UI components, error messages, microcopy, and transactional product emails. If a `vois_get_microcopy` MCP tool is available, calls it first to check workspace-specific overrides before writing. Otherwise it applies the skill's principles directly.

Every principle and error-message rule carries a stable `id` for cross-referencing from other skills. The reading target adapts to the audience through three tiers (`consumer` is the default at ARI 6 or lower, `professional` at 10, `technical` at 12), and only the reading target changes: every other principle still applies. Principle 18, `accessible-copy`, covers labels, link text, and status that work without the visuals. `data/components.json` adds `empty-state` and `permission-prompt` for non-error surfaces. Reference files cover tone by context, a voice chart template, and a Figma review workflow, and load only when relevant. Ships with `scripts/ari.mjs` (deterministic ARI/reading-level scoring with an optional `--target`, in place of computing the formula by hand), `data/rhetorical-devices.json` (9 literary/rhetorical devices scoped to copy that's allowed personality: marketing surfaces, taglines, empty states, feature names, never error messages or system copy), and `evals/cases.json` (a fixed regression corpus for checking that edits to principles or data files don't silently change what the skill flags). See [`righter/CHANGELOG.md`](./righter/CHANGELOG.md) for version history.

**Read throughout.** Vois Patterns and Vois Components route to this skill for all copy: button labels, error messages, field descriptions, helper text, status labels, empty states, toasts, confirmations.

**Use when:** writing, reviewing, or improving any UI copy, error messages, button labels, tooltips, empty states, onboarding copy, form text, product emails, or marketing-page copy. Marketing slots (hero, section head, card, button) have word limits in `data/marketing-limits.json`, checked by `scripts/check-slots.mjs`.

→ [`righter/`](./righter)

---

## Auxiliary Skills

### Metrics Tagging
Analyzes UI mockups or screenshots and generates a complete analytics event taxonomy table for handoff to a tag implementation team — including task-level flow completion events (start/end event pairs linked by a shared `flow_id`), cascading and high-impact input flagging, and coverage gaps across screen states.

**Use when:** planning what to track in a flow, creating a tagging spec for handoff, tagging a multi-step create/edit/delete task, or auditing a screen for analytics coverage.

Ships as `SKILL.md` plus a `references/event-registry.md` starter template — a project-local ledger the skill reads from and appends to so event names stay consistent across sessions instead of drifting screen to screen. See [`metrics-tagging/CHANGELOG.md`](./metrics-tagging/CHANGELOG.md) for version history.

→ [`metrics-tagging/`](./metrics-tagging/)

---

### Conversion Patterns
Condition-gated patterns for paywalls, checkout, retention, referral, and pricing-page CTAs, drawn from published A/B test case studies. Every rule is a single result from one company, so the skill makes you name your funnel stage, trust level, and product type before it lets you pick a lever. Two modes: diagnose a new ticket, or audit an existing screen. It always ends by handing structure to `vois-patterns`, copy to `righter`, and a success metric plus kill condition to `metrics-tagging`.

**Use when:** a ticket touches paywalls, trial structure, checkout, upsells, streaks or habit loops, referral flows, or pricing-page CTA and price display. For the layout of a pricing page itself, use `vois-patterns` (PATH-F) alongside it.

Ships as `SKILL.md`, `data/conversion-rules.json` (32 rules across 6 categories), and `scripts/check-rule-sync.mjs` to keep the two in sync. See [`conversion-patterns/CHANGELOG.md`](./conversion-patterns/CHANGELOG.md) for version history.

→ [`conversion-patterns/`](./conversion-patterns/)

---

### Design Ask
Unpacks poorly written Jira or Azure DevOps tickets into design-relevant framing. Identifies what design work is actually being asked for, flags when tickets prescribe a UI solution instead of describing a user need, and produces a ready-to-use list of questions to bring to the PM before starting.

**Use when:** a ticket is unclear, overly prescriptive, missing context, or you need to scope the design work before touching anything.

→ [`design-ask/`](./design-ask)

---

### Onboarding Flow
Designs new onboarding flows or evaluates/critiques existing ones — signup sequences, setup checklists, first-run wizards, personalization quizzes, permission priming, paywalls — for SaaS/web products and consumer/mobile apps. SaaS and consumer onboarding fail for opposite reasons if you cross the patterns, so the skill picks the right shape (companion checklist vs. linear sequence) before designing or evaluating anything, requires naming the product's activation event before sequencing screens, and pulls current visual reference from Mobbin when available. Routes all UI copy to righter and all structure/styling decisions to the vois skills (vois-patterns → vois-components → vois-tokens).

Ships as `SKILL.md` plus two shape-specific `references/` files (`saas-onboarding.md`, `consumer-onboarding.md`), a `data/onboarding-rules.json` canonical rule set (18 rules, each tagged `MUST` or `SHOULD`: 5 universal, 6 SaaS, 7 consumer), its own `scripts/check-rule-sync.mjs` to keep the rules and worked examples in sync — same convention as the repo's `scripts/check-rule-sync.mjs` for vois-tokens and vois-patterns — and an `evals/cases.json` regression corpus of worked flows. See [`onboarding-flow/CHANGELOG.md`](./onboarding-flow/CHANGELOG.md) for version history.

**Use when:** designing a new onboarding flow from scratch, or reviewing/auditing an existing one from screenshots or a description — signup sequences, setup checklists, first-run wizards, personalization quizzes, permission priming, or paywalls.

→ [`onboarding-flow/`](./onboarding-flow)

---

### Designer IC Assessment
Runs a structured behavioral interview to assess an IC designer across five categories and 19 competency areas, including AI fluency. Produces a competency-by-competency narrative, a scores-at-a-glance table, and a CSV export for Notion / FigJam handoff. Supports both designer self-assessment and manager assessment as independent sessions.

**Use when:** running a designer self-assessment, a manager assessment, or preparing for an IC level calibration conversation.

→ [`designer-ic-assessment/`](./designer-ic-assessment)

---

### GTM Positioning
Framework for B2B product positioning, GTM strategy selection, and website messaging. Covers three positioning strategies (mature category, emerging category, new category), five GTM types (Vertical through Platform), page-by-page website messaging guide, persona-based messaging matrix, marketing assets by awareness stage, and value prop variations by awareness stage. Based on the Fletch framework by Anthony Pierri.

**Use when:** positioning a product, choosing a GTM motion, writing homepage or website copy, crafting messaging for different buyer personas, planning content by awareness stage, or writing ads and landing page copy.

→ [`gtm-positioning/`](./gtm-positioning)

---

### Longform
Applies a consistent persona and voice to long-form writing: essays, blog posts, LinkedIn and newsletter pieces, and the narrative sections of a GTM page. Built on Nancy Duarte's storytelling structure (contrast, audience-as-hero, "what is" to "what could be") fused with Wes Kao's operator-voice frameworks (BLUF, Minimum Viable Backstory, signposting, Most Obvious Objection, named frameworks). A third reference file maps rhetorical devices (metaphor, anaphora, epithet, etc.) onto those structural beats and extends phonaesthetics from word-level sound (Righter's job) to sentence- and paragraph-level rhythm. See [`longform/README.md`](./longform/README.md) for the full breakdown and [`longform/CHANGELOG.md`](./longform/CHANGELOG.md) for version history.

Three-layer split with the other writing skills: **gtm-positioning** owns page/asset structure, **this skill** owns how the argument builds, **Righter** owns sentence mechanics. Hands the finished draft to Righter's `scripts/ari.mjs` and `data/weakeners.json` check before calling a piece done.

**Use when:** writing, drafting, editing, or reviewing an essay, blog post, thought leadership piece, LinkedIn article, or newsletter, or writing the Problem/Benefit sections of a GTM page. For social posts and short LinkedIn posts, use `shortform`.

→ [`longform/`](./longform)

---

### Shortform
The post-scale sibling of `longform`: applies the same persona and voice to social posts (Threads and X posts and threads, LinkedIn posts up to about 300 words, single-claim opinions, experiment verdicts, teardowns, and question posts), re-sized for feed conditions. BLUF becomes the hook (line one is the whole audition), minimum viable backstory tightens to zero backstory, Duarte's contrast compresses to adjacent lines, framework names must carry unassisted, and the Most Obvious Objection gets invited and answered in the replies. Rhetoric restraint tightens to one device per post, maximum. New post-scale devices: `one-claim`, `thread-architecture`, `quotable-line`, `reply-surface`, and `profile-signal` (written for the non-follower). Works with your own persona and voice files or a five-question setup, runs a mechanics pass through `righter` (weakeners, no em dashes, channel length), and ships before and after examples per post type, Threads and LinkedIn reference files, and known-answer eval cases. See [`shortform/README.md`](./shortform/README.md) for the full breakdown and [`shortform/CHANGELOG.md`](./shortform/CHANGELOG.md) for version history.

**Use when:** drafting, tightening, or reviewing a social post, LinkedIn post, thread, or hook, or turning an idea into a post. Escalates to `longform` when an idea outgrows a post.

→ [`shortform/`](./shortform)

---

### Case Study
Writes or reviews portfolio case study teasers. Write mode asks one multiple choice question at a time (recommended option first) and builds a teaser with a plain headline, a proof line with a baseline, first-person contributions and a regret line, with no generic section labels. Review mode critiques an existing teaser or full case study and returns edits with the principle behind each. Routes to `righter` for sentence mechanics only. Optionally reads persona.md, voice.md and rhetoric-and-rhythm.md (the `longform` skill has all three) so drafts sound like you, and offers a five-question setup if you have none. See [`case-study/CHANGELOG.md`](./case-study/CHANGELOG.md) for version history.

**Use when:** writing a case study teaser for a role, reviewing or tightening an existing case study, or checking that a result actually proves its goal.

→ [`case-study/`](./case-study)

---

### Changelog Writer
Writes external-facing changelog and release note entries in a pithy, tastefully sassy, occasionally clever voice that makes software updates fun to read without burying what actually shipped. Modeled on what Slack, Basecamp, Linear, Raycast, and Tumblr do well. Ships with `check-all.mjs` and friends — scripts that check every draft for structure, sass budget, voice, length, and cadence before it's published.

**This skill is for external/end-user changelogs** — if the audience is internal engineering or the changelog needs to double as a searchable technical record, skip this skill and use a precise, Stripe-style format instead.

**Use when:** writing, drafting, or reviewing a changelog entry, release notes, "what's new" post, or product update announcement for end users, or turning a raw list of shipped features/fixes into public-facing copy.

→ [`changelog-writer/`](./changelog-writer)

---

### Design Rationale
Help designers articulate their design decisions using cognitive science, behavioral psychology, and platform standards as the language — not intuition or preference. Includes a comprehensive library of 28+ named principles across three tiers (cognitive/behavioral laws, platform standards, applied patterns) and 15+ real-world product precedents organized by moment type (onboarding, navigation, conversion, errors, empty states, offboarding).

**Use when:** explaining a design decision in a critique or design review, preparing to defend a design choice against pushback, auditing a screen for principle alignment, or evaluating whether a decision is truly irreversible.

→ [`design-rationale/`](./design-rationale)

---

### Storyboard
Turns job stories (When / I want to / So I can) into a visual storyboard of up to six beats, from Context to Relief. It labels what you supplied and what it assumed, and gets your approval on captions and style before it draws the rest. The default style is a loose pencil sketch with candid poses and clear depth. Works with different agents, including in Figma, and falls back to simple vector frames or a text storyboard when image tools are missing. Image tools without reference image input can change how a character looks between frames. See [`storyboard/CHANGELOG.md`](./storyboard/CHANGELOG.md) for version history.

**Use when:** you want to storyboard, sketch or visualize a job story or Jobs to Be Done scenario. Not for writing job stories from scratch or designing UI screens.

→ [`storyboard/`](./storyboard)

---

## UX Research Skills

Four skills that work together as a research team — programming
surveys, synthesizing quant + qual feedback, and writing stakeholder
reports — plus a router that orchestrates the loop between them. Unlike
the design system stack below, this one includes an actual orchestrator
skill (`research-loop`) that can route backward when a downstream skill
can't proceed cleanly, not just forward.

Full breakdown, the file structure it maintains, and testing
instructions: [`ux-research/README.md`](./ux-research/README.md).
Version history: [`ux-research/CHANGELOG.md`](./ux-research/CHANGELOG.md).

- [`ux-research/survey-architect/`](./ux-research/survey-architect) — turns a research question into a validated, deploy-ready survey
- [`ux-research/feedback-synthesizer/`](./ux-research/feedback-synthesizer) — scores + confidence intervals + significance testing + qualitative theming, cross-referenced
- [`ux-research/research-reporter/`](./ux-research/research-reporter) — audience-formatted stakeholder report
- [`ux-research/research-loop/`](./ux-research/research-loop) — the orchestrator; **use this as the entry point**

**Use when:** programming a survey, making sense of raw survey/feedback
data, or writing up UX research findings for stakeholders.

---

## Retrieval and the stack

An agent building UI reads `vois-patterns` first. That skill decides the structure. When the screen shows data, `vois-dataviz` comes next, before `vois-components`. `vois-components` picks the component for each job. `vois-fields` follows that pick when the screen has a specialized input, and `vois-tokens` then applies spacing, type, color, motion and accessibility. `righter` is consulted throughout for the words. Each of the six works on its own. `vois-loop` and `vois-router` live in the private repo only.

One question gets one packet. A component lookup starts with a short motion check, and names the survey or conversion guides when they fit. The agent names a component in any spelling (`Dialog`, `alert-dialog`, `Alert Dialog`), or a job or rule id, and [`vois-components/scripts/query.mjs`](./vois-components/scripts/query.mjs) answers from [`vois-components/data/retrieval-index.json`](./vois-components/data/retrieval-index.json). It also reads the job trees from [`vois-components/data/components-rules.json`](./vois-components/data/components-rules.json), and opens a behavior card when the packet asks for one. [`vois-components/scripts/retrieval.mjs`](./vois-components/scripts/retrieval.mjs) builds the index from that rules file (the 24 jobs and the lookalike rows) together with the component names, the behavior cards, and the pattern, field and token rules a packet quotes. A default text packet stays within 40 lines, with the motion check and any guides above it in up to 7 more. `--full` adds the card rows, the job rationale, and the rest of a long pattern group. Lookalike rows `LOOKALIKE-001` to `LOOKALIKE-014` map a piece of hand-built markup to the component to use instead.

```mermaid
flowchart TD
  subgraph order [Reading order]
    patterns["vois-patterns, read first"] -->|screen shows data| dataviz["vois-dataviz"]
    patterns --> components["vois-components"]
    dataviz --> components
    components -->|specialized input| fields["vois-fields"]
    components --> tokens["vois-tokens"]
    fields --> tokens
  end
  righter["righter, throughout"]
  patterns -.-> righter
  components -.-> righter
  tokens -.-> righter
  subgraph lookup [Just-in-time retrieval]
    rules["components-rules.json"] --> index["retrieval-index.json"]
    index --> query["query.mjs"]
    ask["a component, job or rule"] --> query
    query --> packet["one packet, 40 lines"]
  end
  components -.-> query
```

## The Design System Stack

The reading order and the retrieval packet are in [Retrieval and the stack](#retrieval-and-the-stack). Each skill works standalone.

- **Patterns** answers "what structure am I building?"
- **Dataviz** answers "which chart or dashboard?" when the screen shows data.
- **Components** answers "which component for this job?"
- **Fields** answers "how does this specialized input behave?" when the screen has one.
- **Tokens** answers "how do I implement this correctly?"
- **Righter** answers "what words go here?" (consulted at every step)

### Where each layer lives

The skills are the unit you install, so the folders follow the skills. This map shows where each layer of the design system is in them:

| Layer | What it holds | Where |
|---|---|---|
| Tokens | Color, spacing, type, surface, elevation, motion, layout | `vois-tokens/data/vois-rules.json`, `vois-tokens/references/` |
| Components | Which component for which job, and what not to hand-build | `vois-components/data/components-rules.json` (jobs, lookalikes), `vois-components/references/` (specs) |
| Fields | Keyboard, autofill, stored format, check timing and privacy for a specialized input | `vois-fields/data/fields-rules.json`, `vois-fields/data/field-types.json` |
| Patterns | How one container behaves: a settings page, a table with details, a form, a dialog | `vois-patterns/data/patterns-rules.json` (`PATH-A` to `PATH-G`) |
| Templates | Which containers a page holds, in what order, at each width | `vois-patterns/data/page-templates.json` (`PATH-PAGE-*`) |
| Charts | Chart form, color and dashboard rules | `vois-dataviz/data/` |
| Words | All UI copy | `righter/` |
| Evidence | Why a rule exists: product research, eval runs, known failures | [`EVIDENCE.md`](./EVIDENCE.md) |

A pattern says how one container behaves. A template says which containers a page holds and how they move at each width. For example, `PATH-A` says how the settings container works, and `PATH-PAGE-SETTINGS` places it on a page with its navigation. See `vois-patterns/references/page-templates.md`.

---

## Design Previews (for Claude Design)

[`design-previews/`](./design-previews) is a rendered, static HTML/CSS companion to the four design system skills: self-contained preview files (foundations, highest-confusion component pairs, page-level patterns, and anti-pattern demonstrations) built for **Claude Design** (claude.ai/design), a visual design-system browser, not a coding agent. Run `design-previews/scripts/validate-previews.sh` for the current per-folder counts rather than trusting this prose as file counts change.

**This is not a skill.** It has no `SKILL.md` and isn't listed in `skills.json` or installed via `npx skills add` — it's a rendered artifact derived from the skill content above, kept in this repo because it's versioned alongside it. See [`design-previews/README.md`](./design-previews/README.md) for what's sourced directly from the skills vs. invented to fill a documented gap, and how to sync it into a live Claude Design project.

---

## Evaluation Harness

[`vois-eval/`](./vois-eval) is a set of scenarios for checking whether a screen an agent generates with these skills actually followed the decision layer — `vois-components`' job trees and `vois-patterns`' path trees — not just whether it used the right tokens. Each scenario is drawn from an existing decision tree's condition/recommendation rather than a new invented format; the 55 scenarios are checked by hand, and score categories are defined without weights until they have been run enough to know where drift concentrates. A separate runner, `vois-eval/run/run.mjs`, builds screens with the `claude` CLI with the skills on and off and scores them with scripts; CI checks its committed results for a drop in the skills-on pass rate. See [`vois-eval/README.md`](./vois-eval/README.md).

[`vois-teams/`](./vois-teams) is how a team changes the base rules for itself without forking them. A team override file can add a rule, tighten a limit the base marks as tunable, or choose a value inside a range the base leaves open. It cannot loosen anything. A change every team should inherit goes through a base-change proposal instead. There is a validator and tests, and the `vois-tokens` hook applies a team's tightened limits for the tunables it checks. See [`vois-teams/README.md`](./vois-teams/README.md).

**This is also not a skill**, for the same reason `design-previews/` isn't — it's a testing artifact for the skills above, not instructions an agent reads mid-build.

---

## Quick Links

- **Issues & Feedback:** [GitHub Issues](https://github.com/ommakes/Skills/issues)
- **Vois platform:** [vois.app](https://vois.app)

---

**Maintained by:** Om Suthar
