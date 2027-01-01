# Working in this repo

Short notes for anyone (human or agent) changing validators, detectors, or the rule data. They come from review findings we have already had to fix once.

## Before every push

Run what CI runs:

```
node scripts/check-rule-sync.mjs
node conversion-patterns/scripts/check-rule-sync.mjs
node onboarding-flow/scripts/check-rule-sync.mjs
node scripts/check-editions.test.mjs
node scripts/check-editions.mjs
python3 scripts/check-verification.py
python3 scripts/check-verification.test.py
python3 scripts/check-routing.py
node scripts/check-skill-paths.test.mjs
node scripts/check-skill-paths.mjs
node scripts/check-reference-files.test.mjs
node scripts/check-reference-files.mjs
node scripts/check-manifest.test.mjs
node scripts/check-manifest.mjs
node scripts/entry-points.test.mjs
node scripts/port-from-private.test.mjs
node scripts/store-plugin.test.mjs
node scripts/store-plugin.mjs
bash scripts/validate-skills.sh
node vois-tokens/scripts/detect.test.mjs
node vois-tokens/scripts/check.test.mjs
(cd vois-tokens/eslint-plugin && npm ci --ignore-scripts && node --test index.test.mjs)
node vois-tokens/scripts/grid.test.mjs
node vois-tokens/scripts/app-layout.test.mjs
python3 examples/navigation/build.py && git diff --exit-code -- examples/navigation/Vois-shell.html
node vois-teams/scripts/validate.test.mjs
node vois-teams/scripts/validate.mjs all
node vois-fields/scripts/check-fields.test.mjs
node vois-fields/scripts/check-fields.mjs
npm i --no-save --no-package-lock ajv   # once, for the next line
node vois-patterns/scripts/check-questions.mjs
node vois-tokens/scripts/elevation-map.test.mjs
node vois-tokens/scripts/elevation-map.mjs
node vois-eval/check-scenarios.mjs
node --test vois-eval/run/run.test.mjs
node --test vois-eval/run/baseline.test.mjs
node --test vois-eval/run/quality.test.mjs
node vois-eval/check-results.mjs
node vois-eval/lookalike-pass/scan.test.mjs
node vois-components/scripts/motion-logic.test.mjs
node vois-components/scripts/retrieval.test.mjs
node vois-components/scripts/inventory.test.mjs
node vois-components/scripts/retrieval.mjs
node vois-components/scripts/behaviors.test.mjs
node vois-components/scripts/behaviors.mjs
node --test vois-eval/run/subagent-harness.test.mjs
bash design-previews/scripts/validate-previews.sh
for t in ux-research/*/evals/test_*.py; do python3 "$t"; done # test_scoring.py needs scipy
node vois-dataviz/scripts/dataviz.test.mjs
node vois-dataviz/scripts/build-reference.mjs --check
node registry/scripts/build-tokens.test.mjs
node registry/scripts/check-registry.test.mjs
node registry/scripts/old-names.test.mjs
node registry/scripts/check-registry.mjs
(cd registry && npm ci --ignore-scripts && npm run syntax && npm run syntax:test && npm run panel:test && npm run safe-polygon:test && npm run typecheck && npm run typecheck:test && node scripts/check-client.test.mjs && node scripts/check-client.mjs && node scripts/server-page.test.mjs && npm run icon-button:test && npm run spinner:test && npm run card-gaps:test && npm run menubar:test && npm run dropdown-menu:test && npm run field:test && npm run tabs:test && npm run data-table:test && node scripts/table-chart.test.mjs && npm run input-otp:test && npm run drawer:test && npm run segmented-control:test && npm run motion-tokens:test && npm run motion-components:test && npm run carousel:test && npm run resizable:test && npm run behavior-cards:test && npm run component-pages:test && npm run docs:test && npm run controls:test && npm run combobox:test && npm run reduced-motion:test && npm run harness:test && npm run harness:check && npm run build && npm run docs-responsive:test)
# The five real-browser tests above skip without playwright; CI installs it at the repo root:
# npm i --no-save --no-package-lock playwright@1.65.1 && npx playwright install --with-deps chromium
node scripts/check-mirror.mjs --private <path to a checkout of ommakes/vois-skills>
```

`motion-logic.test.mjs` needs Node 22.13 or newer. The browser tests need Playwright 1.65 or newer: an older Chromium fails the resizable focus-ring test.

Then read your own diff as if someone else wrote it, looking for the classes below. For anything that touches a validator, detector or regex, get a second set of eyes (a `/code-review` run or a fresh subagent that has not seen your reasoning) before pushing. Every Bugbot round so far found things the author could have found by reading the diff once more.

## Checklist for a validator, detector or regex

- **Equality.** What does "equal" mean for each value? Sets are unordered (`[4,8]` equals `[8,4]`). Compare a canonical form, not raw JSON.
- **Identity.** Which fields identify something, and is each one checked for uniqueness? Every id field, not just the first one you thought of, and across files as well as inside one.
- **Matching text.** A match string must hit exactly once, and must not hit inside a longer number or word (`8` inside `80`, `2 to 5` inside a rationale).
- **Patterns.** Does each pattern match where intended and nowhere else? Try a different order, separator, casing, empty value, null, and a very long input. `[^>]*` stops at the `>` in `=>`. A substring test like "contains load" also matches `setUploadSuccess`. A name test like `title=` also matches `data-title=`.
- **Paths and globs.** Test root-relative, `./`, leading `/`, absolute and Windows (`\`) paths. If a validator and a hook both read the same globs, they must share one definition (braces, folder-covers-contents, case). A change to one means a change to the other.
- **Bad config fails closed.** A malformed scope, schema or value must make the rule stricter or skipped, never wider. Never let a wrong type turn into "applies everywhere".
- **Guards need a test from the other side.** For each guard, write the input that tries to get past it from an unexpected direction, and watch the test fail without the guard.
- **Claims in docs and rule text.** Counts, version numbers and "the check does X" sentences must be checked against the code. If the row says it flags `x`, run it on `x`.

## Experiments that break things

Mutation tests ("what if I remove this guard") run in a copy or a `git worktree`, never in the working tree with uncommitted edits. Do not use `git checkout <file>` to undo an experiment, and never open a file for writing in the same expression that reads it (`open(p,"w").write(open(p).read())` empties the file). Commit first, then experiment.

## Conventions

- For the Vois design system skills (`vois-tokens`, `vois-patterns`, `vois-components`, `vois-fields`, `vois-dataviz`, `righter`) and the component registry (`registry/`), `ommakes/vois-skills` (private) is canonical. Change the rules, the detector and the premium wording there first. This repo is the standalone mirror: it must work without the Vois MCP.
- Port to this repo after the private change merges. `scripts/check-mirror.mjs` checks the mirror. It fails when the shared detector code or any git-tracked file in `registry/` differs except the exact frozen legacy Playbook files listed in `LEGACY_PLAYBOOK`, when a rule ID or its content differs outside the named exceptions in `ALLOWED`, or when a public skill presents an MCP call as required. Run it with `--private <path to a checkout of ommakes/vois-skills>`. CI does this with a read-only token.
- Playbook website, live playground and website checks belong to `Personify-Labs-Inc/Vois/packages/playbook` (ADR-0045). During hosting cutover, the mirror and port freeze the 21 known legacy website differences by exact blob hash and mode; never port those files from private or add broad exclusions. All component/token/manifest/rule sources remain strictly mirrored. Remove the temporary freeze only after the old deployment is retired and legacy code is reconciled.
- Public must never gain a required MCP call. If a change needs the MCP, the premium wording goes in the private repo only.
- Other skills in this repo (`design-ask`, `design-rationale`, `conversion-patterns`, `metrics-tagging`, and the rest) keep the public repo as their source.
- Branch from `main`, open a draft PR against `main`, and do not stack PR bases. Do not merge your own PRs.
- Bump the skill version and write a CHANGELOG entry for any change to a skill's behavior, and update `skills.json` and the README version line together. A Figma edition's frontmatter `version` is the source version it was built from, so it changes only when `figma-editions/` is rebuilt for that skill. If it is not rebuilt in the same pass, mark it as behind in `figma-editions/README.md` instead of bumping the number. An edition at its source version must name every source rule id (`scripts/check-editions.mjs`); an id left out on purpose goes in `figma-editions/omit.json` with a reason.
- Claude's plugin directory follows the `vois-plugin` branch, which holds a built copy of the `vois` bundle without its hooks. Never edit that branch. `scripts/store-plugin.mjs` builds it from the skill folders and `store/`. `store/changes.json` lists the files the store version leaves out (the per-edit hook of `vois-tokens` and its setup) and the text it changes for that. When a skill edit moves that text, the build stops and says which line: update the list. `.github/workflows/store-plugin.yml` publishes it when a change to `store/` merges, or when someone runs it by hand to release the newest skills. It raises the patch number itself; for a bigger step, set `version` in `store/plugin.json`. Its name, `vois`, never changes.
- Tunable limits live in `vois-teams/data/ranges.json`; the hook's `TUNABLES` in `vois-tokens/scripts/team-overrides.mjs` must match it (a test checks).
