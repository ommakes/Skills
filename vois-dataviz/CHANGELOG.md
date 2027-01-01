# Changelog

All notable changes to the `vois-dataviz` skill will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.8.0] - 2027-01-01

### Changed
- Vois has chart colors. `references/implementation.md` no longer tells agents to ask for them or to make do with `--icon-accent` and `--icon-subtle`. It names the eight series colors, says how many series each form can take before it needs labels, and how to tell an app with an older token file, where `--chart-1` to `--chart-5` are still shadcn's.

---

## [1.7.0] - 2026-12-31

### Added
- The chart guide is a command. `check-spec.mjs --tree single time` prints the questions, results and gates for the jobs you name, about a quarter of the length of the full tree. It used to print form names only, and `--tree` with no job said "Unknown job 'undefined'".

### Changed
- The table of jobs no longer has a "Default form" column. Agents took the form from it and never opened the tree. It now lists all 12 jobs, by the name the command takes.
- `references/implementation.md` builds on the registry's new Chart (`vois-chart`): `label` for the text alternative, `format` and `dashed` in the config, `ChartTable`, `ChartSkeleton` and `ChartMessage`. It says which chart colors Vois doesn't have yet.
- The detector skips a hex inside an attribute selector, such as `[stroke='#ccc']`.
- Numbers in a table are in the mono font at medium weight, as `DS-TYPOGRAPHY-003` in `vois-tokens` asks. The text named only `tabular-nums`. A large figure on a tile stays in the body font (`DV-CLARITY-009`).

---

## [1.6.0] - 2026-12-31

### Changed
- Open `references/decision-tree.md` before picking a form. The table in `SKILL.md` was called the decision tree, so agents stopped there. It is now "Which branch of the decision tree", and says what it leaves out.
- The route: open `righter` only after the code is saved. The lookup runs as one plain command, with `vois-components` as the fallback when it can't run.

---

## [1.5.0] - 2026-12-31

### Changed
- The build route, near the top: this skill joins after `vois-patterns` and leads to `vois-components`.
- When no chart form fits, ask before building a new one.

---

## [1.4.0] - 2026-12-30

### Added
- `DV-FORM-011` stacked bar with an interactive legend, `DV-CLARITY-010` prominent amounts and names, `DV-CONTEXT-008` sign, icon and color on every change.

## [1.3.1] - 2026-12-21

### Added
- `review-checklist.json`: the vois-loop checklist gains an auto-checked item for dashed gridlines (`DV-CLARITY-002`). The `dashed-grid` detector already reported it, but no item named it, so the loop had nowhere to count the finding.

---

## [1.3.0] - 2026-12-20

### Changed

- **`DV-A11Y-008` and `DV-IMPL-005`: under reduced motion the plot crossfades instead of morphing.** They said chart animation is off, which cut the change and contradicted `DS-ANIMATION-004`, the rule they cite. The implementation notes, the review checklist and the detector's message say the same now.
- `DASH-DATE-RANGE` points to `vois-fields/references/dates.md` for the grid, preview, typed ends and summary, and says why the dashboard picker still commits on Apply and always shows the zone.

---

## [1.2.2] - 2026-11-27

### Fixed

- **`detect.mjs --strict` passed a file it could not read.** `--strict /nonexistent.tsx` exited 0, so a typo in a CI path was a green gate. Under `--strict` an unreadable file now exits 2 and is named on stderr. An unknown option (`--strcit`) exits 2 instead of being dropped. Without `--strict` an unreadable file is still skipped and the exit code is 0, but it is now named on stderr.
- **A symlinked install, or a path with a space, no longer makes `detect.mjs` or `check-spec.mjs` print nothing and exit 0.** The entry-point check compared `process.argv[1]` with `import.meta.url` as raw strings. `npx skills add` links a skill as a symlink, so Node gives the script its real path and `argv[1]` the link path, and a path with a space or `%` is percent-encoded in the URL. Either way the script skipped `main()`, and an agent read the empty output as "no findings". Both sides now go through `realpathSync`, as `elevation-map.mjs` already did. An `argv[1]` that does not resolve (an import from `node -e` with arguments) no longer runs `main()`. `scripts/entry-points.test.mjs` runs every skill CLI from its real path, through a symlink and from a path with a space, `%` and `#`, and requires the same output each time. It also imports each one with another file as `argv[1]` and requires that nothing runs.

---

## [1.2.1] - 2026-11-13

### Changed

- `chart-status-warning` maps to the system `notice` role, not `warning`, following `vois-tokens` 1.29.0. The chart token keeps its name.

## [1.2.0] - 2026-10-26

### Added

- **`verification` on every rule in `data/dataviz-rules.json`.** It says the same thing as `enforcement` in the vocabulary the other skills use: `auto` is `detector`, `spec` is `spec`, `judgment` is `judgment`. `scripts/check-verification.py` fails if the two disagree.

### Notes

- No rule text, severity, enforcement or detector behavior changed. `scripts/detect.mjs` now also exports `DETECTOR_IDS` (each detector's id and the rule it reports) so `check-verification.py` can import the list instead of parsing the source.
- **Version bump:** `1.1.2` → `1.2.0`

---

## [1.1.2] - 2026-10-21

### Fixed

- **The animate-flag example could cancel its own first animation, and a repeat pick never cleared it.** 1.1.1 cleared the flag one animation frame after the request settled unless `onAnimationStart` had fired. With cached data the chart can start later than that frame, so the first-mount animation was switched off before it began. And a pick on the range that was already selected changed neither `isFetching` nor `data`, so the clearing effect did not run, no animation ended, and the next poll animated. The example now closes the animation window on a timer, one animation plus one beat after the request settles, restarted by every pick. No chart event has to fire. A poll that lands inside that short window after a pick can still animate once, and the text says so. It is still not run against a live chart in this repo.

### Notes

- No rule, detector or data changed.
- **Version bump:** `1.1.1` → `1.1.2`

---

## [1.1.1] - 2026-10-10

### Fixed

- **The animate-flag example in `references/implementation.md` could animate on a poll.** The flag cleared only on `onAnimationEnd`. A picked range that returned the same points never ended an animation, so the flag stayed on and the next refetch animated. Under reduced motion `onAnimationEnd` never fires either. The example now clears the flag when the request settles with no animation started, and never turns it on under reduced motion. It also names where `motionDuration` comes from. It is not run against a live chart in this repo, and the text says so.
- **The `slow-chart-animation` message claimed more than the check does.** It said "never replay it on a refetch", but the detector reads `animationDuration` only. The message now says what it checks and lists the rest as things to do. The rules `DV-A11Y-008` and `DV-IMPL-005` are unchanged.

### Notes

- **Version bump:** `1.1.0` → `1.1.1`

---

## [1.1.0] - 2026-10-09

### Changed

- **`DV-A11Y-008` and `DV-IMPL-005` split two cases.** Chart animation still runs on first mount and never replays on a refetch, a poll or a live update. It may now also run when the user changes the range, filter or series, because they asked for the change. The 300ms ceiling and reduced-motion rule are unchanged.
- The Motion example in `references/implementation.md` shows how to turn animation on for a user-chosen range and back off, and points to the chart range change spec in `vois-components`.
- The `slow-chart-animation` detector message says what the reworded rules say. It still checks `animationDuration` above 300.

### Notes

- **Version bump:** `1.0.4` → `1.1.0`

---

## [1.0.4] - 2026-10-08

### Changed

- **Step 8 of the review checklist** (`data/review-checklist.json`) now says "If the vois_record_rule_usage tool is available, call it" instead of a bare "Call vois_record_rule_usage". The public skill has to work without the Vois MCP. The private repo keeps the required call; `scripts/check-mirror.mjs` allows that one sentence to differ.

---

## [1.0.3] - 2026-10-06

### Fixed

- **Test count.** `SKILL.md` said `scripts/dataviz.test.mjs` has 54 tests. It has 58.
- **Two status vocabularies.** The chart status tokens (`chart-status-good`, `-warning`, `-serious`, `-critical`) and the system status roles (`positive`, `negative`, `warning`, `info`, `DS-COLOR-008` in `vois-tokens`) had no stated relationship. `references/implementation.md` now maps good to `positive`, warning to `warning`, and critical to `negative`, and says `serious` is chart-only, a fourth level with no system role. The workspace token set defines the aliases.

### Changed

- **Version bump:** `1.0.2` → `1.0.3`

---

## [1.0.2] - 2026-10-02

### Fixed

- `SKILL.md` said `scripts/validate-data.py` at the repo root checks the prose-to-JSON ID sync. That script only exists in the private repo. In this repo the check runs in `scripts/dataviz.test.mjs`.

---

## [1.0.1] - 2026-10-01

### Changed

- **Rules are platform-agnostic.** Removed the `material` and `uswds` source tags from 15 rules and from the docs. Rules now cite only the playbook, Mobbin evidence, WCAG, the design-system-agnostic dataviz skill and, for implementation rules, the Vois stack. A test fails if a rule cites any other source. No rule text changed.

---

## [1.0.0] - 2026-10-01

### Added

- Initial release. Data visualization and dashboard guidance for web apps, usable for both building and reviewing.
- `data/dataviz-rules.json`: 14 principles with do and don't lists and 114 rules (`DV-*`), each with severity, enforcement, do, don't, check, sources and evidence.
- `data/decision-tree.json`: the chart-selection decision tree as a graph, with job entry points and six gates.
- `data/chart-catalog.json`: 48 forms (`FORM-*`) covering all 23 families in the UX Magazine playbook plus stat tile, meter, funnel, treemap, dumbbell, small multiples, emphasis and others.
- `data/dashboard-patterns.json`: six dashboard templates and eight reusable pieces (`DASH-*`).
- `data/evidence.json`: 57 observations from real dashboards on Mobbin (`MOB-*`).
- `data/review-checklist.json`, `data/review-output.schema.json`, `data/chart-spec.schema.json`: the review protocol, the shape of a review, and the spec to fill in before coding.
- `scripts/check-spec.mjs`, `scripts/detect.mjs`, `scripts/build-reference.mjs`, and 54 tests.
- Generated references: principles, decision tree, chart catalog, dashboard patterns, evidence. Hand-written: implementation, review protocol, sources.
- `scripts/dataviz.test.mjs` includes a prose-to-JSON ID sync check for the five ID families (`DV-`, `FORM-`, `CHART-`, `DASH-`, `MOB-`).
