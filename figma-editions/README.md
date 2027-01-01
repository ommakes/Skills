# Figma Community Editions

Flattened, single-file `.md` builds of select skills for upload to Figma's custom skills feature (single-file only — no `scripts/`, `references/`, `assets/`, or `data/` folders).

**GitHub stays the source of truth.** These are build outputs. If the source skill changes, regenerate the file here — don't hand-edit it separately.

**Design Rationale is out of scope** — it depends on `data/principles.json` and doesn't fit Figma's single-file format without permanent, un-synced curation.

## Status

Rebuilt 2026-12-22: `vois-components`, `vois-patterns` and `vois-tokens` are level with their sources again, mainly for the motion work, page transitions, responsive rules, dates, resizable panels and marketing feature media. `righter` 1.12.1, `gtm-positioning` 1.0.0, `design-ask` 1.0.0 and `metrics-tagging` 1.1.0 were already level. `vois-tokens` was rebuilt again on 2026-12-23 for 1.59.0 (the lighter field edge). `vois-components`, `vois-patterns` and `vois-tokens` editions are behind their source versions; the new clipped segmented-control motion and icon treatments need a rebuild. On 2027-01-01 the MOTION level per kind of product went into the `vois-patterns` and `vois-tokens` editions by hand, without a rebuild. `vois-components` names no level. Each edition's frontmatter `version` is the source version it was built from. Figma keeps only the name and description of the frontmatter, so the three Vois editions also state the version in the note under the title. Earlier rebuilds are in the git history of this file, and what each source release changed is in its CHANGELOG.

**The copies in Figma don't follow this folder.** Merging a rebuild here changes nothing in Figma: someone has to paste or upload the new file, and publish it again if the skill is published.

| Edition | Built from | Before this rebuild |
|---|---|---|
| `gtm-positioning.md` | 1.0.0 | In sync, apart from one added sentence about page-fitting copy |
| `design-ask.md` | 1.0.0 (behind: source is 1.1.2; the build route and the short read before a build) | In sync |
| `metrics-tagging.md` | 1.1.0 | 1.0.0: missed the Properties column, task-level events, and the taxonomy-bloat rules |
| `righter.md` | 1.12.1 (behind: source is 1.14.0; the closing pass in a build) | 1.9.0: missed the label-pair gate for motion morphs and the page-title exception in `no-pii-in-copy` |
| `vois-components.md` | 1.74.0 (behind: source is 1.97.1; segmented-control motion, icon treatments, phone table and row menu changes, button types, period picking, Alert, the build route, Table and Chart) | 1.73.2 missed the controls for tuning a value (`JOB-TUNE-VALUE`: SliderField, NumberField, XYPad, AngleField, AnchorPicker, ColorPicker, GradientEditor). Before that, 1.29.0 missed the motion section (shared elements, step-to-step changes, a tray growing from a button or a floating action button, sheet to full page, card stack), the newer components (Resizable, DateInput, AvatarUpload, NumberRoll, Carousel and others), icons in labeled buttons, the spinner timing and two lookalikes |
| `vois-patterns.md` | 1.26.2 (behind: source is 1.38.0; it has the MOTION level per kind of product, and misses the motion check on every build, spacing by relationship, marketing sections, phone tables and filters, payments, the build route) | 1.23.4: missed `PATH-M` (marketing feature media), three table rules (`PATH-TABLE-TRUNCATE`, `-STRIPE`, `-CELL-PREVIEW`), always-visible row actions, settings navigation by width, page changes in the motion test, and reduced motion as a crossfade. It was 90,122 characters, over the limit below, and is now about 56,000 |
| `vois-tokens.md` | 1.59.0 (behind: source is 1.78.0; it has the new token names `--border-interactive` and `--bg-surface`, the error or focus rule and the MOTION level per kind of product, and misses the build route, control aliases, icon treatments, dialog widths, sizing and radius rules, light container borders, button colors, no restyling of a component where it is used) | 1.58.1: missed the lighter edge of a labeled text field (`DS-A11Y-004`) and the active edge while in use (`DS-A11Y-018`). Before that, 1.48.6: missed page transitions (`DS-MOTION-008` to `012`), `DS-SPLIT-*`, `DS-DATE-*`, the error shake, the responsive rules `DS-RESPONSIVE-014` to `018`, first focus in a destructive dialog, reduced motion as a crossfade, and the default values of the grid and panel tokens |

There is still no build script, and the four Vois and Righter editions are condensed by hand, so they fall behind whenever a source changes. A rule worth keeping: rebuild an edition in the same pass as a source version bump, or note here that it's behind.

**Keeping the ids complete.** `node scripts/check-editions.mjs` (tests: `scripts/check-editions.test.mjs`) fails when an edition whose frontmatter `version` equals its source version leaves out a source rule id. An id counts when it appears as a whole token, so `PATH-PRICE-U1` is not named by `PATH-PRICE-U10`, and a range such as "U1 to U14" names only its two ends. The ids come from `vois-tokens/data/vois-rules.json` (all rules), `vois-patterns/data/patterns-rules.json` (all nodes), `vois-components/data/components-rules.json` (jobs and lookalike rows) and Righter (the `id:` of each `data/components.json` component and of each principle heading in `SKILL.md`). An edition that is behind its source is not checked, so a port does not have to rebuild it: mark it behind here. An edition that claims a newer version than its source fails. To leave an id out on purpose, add it to `figma-editions/omit.json` under the edition name with a reason: `{ "vois-patterns": { "PATH-PRICE-C10": "why" } }`. Righter's ids are plain words (`toast`), so the edition writes them as `id: toast`, the check matches that form, and its omit entries use it too. An entry with no reason, for an id the source does not have, or for an id the edition does name, also fails.

**What the Vois editions leave out.** Only what Figma can't use: detectors, hooks, the CI gate and the ESLint plugin, install and registry steps, code recipes (page transitions in a framework, the motion helper code), the keyboard and behavior cards in `vois-components/behaviors/`, the questionnaire schema and scripts, and the Mobbin references. No rule id is left out, so `omit.json` is empty.

**What is only in an edition.** "Showing these in a Figma prototype" at the end of the Motion section in `vois-components.md` says how to build the moves with Smart animate. It is not in the source skill. It comes from Figma's help pages on [Smart animate](https://help.figma.com/hc/en-us/articles/360039818874) and [easing](https://help.figma.com/hc/en-us/articles/360051748654), so keep it when you rebuild.

**Frontmatter versions.** A `version:` in an edition's frontmatter is the source version it was built from, so it moves only when the edition is rebuilt. When a source bumps and the edition is not rebuilt in the same pass, leave the frontmatter alone and mark the edition as behind in the table above.

## Community listing taglines

Frontmatter `description` fields are written to trigger correctly for an agent. These taglines are for the Figma Community listing itself — what a person scrolling Community actually reads before installing.

**GTM Positioning**
> Position your product, choose a GTM strategy, and write website copy that converts — based on Anthony Pierri's Fletch framework.

**Design Ask**
> A skill for designers who are tired of spending half a sprint figuring out what a ticket is actually asking for.
(Pulled from `design-ask/README.md` — reads better than the frontmatter description.)

**Metrics Tagging**
> Turn any screen or mockup into a ready-to-build analytics tagging plan — event names, IDs, and the business KPI each one maps to.

**Righter**
> Turn any UI copy into clear, human-sounding text — active voice, fifth-grade reading level, and a checklist that catches hedging words before they ship. (This edition doesn't cover transactional email copy — see the full version for that module.)

**Vois Components**
> Stop guessing between Dialog and Drawer, Toast and Banner — a job-to-be-done rubric for picking the right UI component every time.

**Vois Patterns**
> Structural decision trees for settings pages, forms, tables, and dialogs — the page architecture calls to make before you touch a single component.

**Vois Tokens (Rules & Values Edition)**
> A full design system reference — spacing, type scale, color, elevation, motion, and accessibility rules — presented as an adoptable reference implementation, not a live code-lookup.

## Source files

| Flattened file | Source | Lines | Dependencies found |
|---|---|---|---|
| `gtm-positioning.md` | `gtm-positioning/SKILL.md` | 222 (source) | None. One sentence that named the reference files of `righter` and `vois-patterns` now names the skills only |
| `design-ask.md` | `design-ask/SKILL.md` | 155 (source) | None (`README.md` alongside it is human-facing only, not uploaded) |
| `metrics-tagging.md` | `metrics-tagging/SKILL.md` | 272 (source, v1.1.0) | None. The source points at a project-specific `event-registry.md` ledger that lives in the user's own workspace, not in this skill (`README` alongside it is human-facing only, not uploaded) |
| `righter.md` | `righter/SKILL.md` | 519 (source, v1.12.0) | `data/components.json` (8 entries, inlined as condensed rules), `data/weakeners.json` (11 categories, inlined as a table), `data/rhetorical-devices.json` (9 devices, inlined as a table), `data/marketing-limits.json` and `references/marketing-copy.md` (slot limits, puffery list and the `mkt-*` rules, inlined as a Marketing Copy section), `references/accessibility.md` (kept as the `accessible-copy` principle only), `data/phonaesthetics.json` (inline condensed fallback kept), `scripts/ari.mjs` and `scripts/check-slots.mjs` (cut: the ARI formula and slot limits are inline), `references/email.md` + `data/email-benchmarks.json` (cut: specialized sub-case, noted with a link back), `references/tone.md`, `references/voice-chart.md`, `references/figma.md` (cut: not needed in Figma), `evals/cases.json` (cut: maintainer-only regression corpus). Em dashes removed from the prose to match `no-em-dashes`. Since the 2026-11-12 rebuild this adds the Label Pairs for Motion Morphs section |
| `vois-components.md` | `vois-components/SKILL.md` | 248 (source, v1.74.0) | `data/components-rules.json` (all 25 jobs and the 14 lookalikes, condensed by category), `references/motion-morphs.md`, `motion-tray.md` and `motion-context.md` (condensed into the Motion section), `references/stepper.md` (Stepper spec), and the "What You Must Supply" table. `vois-dataviz` and `vois-fields` are named, not inlined |
| `vois-patterns.md` | `vois-patterns/SKILL.md` | 204 (source, v1.26.2) | All `references/*.md` files and `data/patterns-rules.json`, condensed, with every `PATH-*` id kept, and the page templates of `data/page-templates.json` (without the `layout` data and the Mobbin links). The routing to Righter falls back to plain copy conventions when Righter isn't installed |
| `vois-tokens.md` | `vois-tokens/SKILL.md` | 394 (source, v1.59.0) | The rule-bearing `references/*.md` files, `data/vois-rules.json` and the values in `data/tokens.json`, condensed, with every `DS-*` id kept. Dialog widths follow the Figma variables and the registry (344 and 560) |

`gtm-positioning`, `design-ask`, and `metrics-tagging` are self-contained with no `scripts/`, `references/`, `data/`, or environment-specific MCP tool calls, so each is a direct port of its `SKILL.md` plus one link line. The other four need real rework. See the Dependencies column above for what was cut, inlined, or rewritten in each.

## Validation checklist (per file)

- [x] The body (everything under the frontmatter) is at most 65,536 characters, and the description at most 1,024. Those are the limits of the skill tools in Figma's own MCP server; [Figma's help page](https://help.figma.com/hc/en-us/articles/40283639496599-Create-and-manage-custom-skills-in-Figma) gives no size limit for an upload. `vois-tokens.md` is about 62,400, `vois-patterns.md` 56,400 and `vois-components.md` 38,300
- [x] At most ~500 lines. `righter.md` is 492, `vois-components.md` 459, `vois-patterns.md` 428, `vois-tokens.md` 416, `metrics-tagging.md` 274, and the rest are under 225
- [x] Stands alone: the three Vois editions name no file, script or private service that the reader must have. The only pointer is the link to the full version under the title
- [x] No MCP tool calls that a random Figma user won't have, except Righter's `vois_get_microcopy`, which already degrades gracefully ("if available... else apply the principles in this skill") and was kept as-is, matching how the skill was already built
- [x] Frontmatter description kept (agent-trigger language); human tagline drafted above for the Community listing
- [x] One line near the top pointing back to the GitHub repo for the full version
