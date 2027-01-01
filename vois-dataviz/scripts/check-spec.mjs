#!/usr/bin/env node
// Standalone CLI:
//   node check-spec.mjs <spec.json>        check one chart spec (or an array of specs)
//   node check-spec.mjs --tree <job> ...   the chart guide: the decision tree's branch for each job, its results and the
//                                          gates, as text (--json for data)
// A spec check prints JSON. Exit code is 0 unless --strict is passed and a 'required' rule fails, or --tree gets no job
// or one it doesn't know.
//
// A spec is the contract an agent fills in before writing chart code. See
// data/chart-spec.schema.json. This covers the rules with enforcement 'spec'
// plus the mechanical parts of a few judgment rules.

import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { formIndex, loadData, resultsFrom, ruleIndex, treeIndex } from "./lib.mjs";

const BAR_FORMS = new Set(["FORM-BAR-V", "FORM-BAR-H", "FORM-BAR-GROUPED", "FORM-BAR-STACKED", "FORM-BAR-STACKED-PCT", "FORM-BAR-DIVERGING"]);
const PART_FORMS = new Set(["FORM-PIE", "FORM-DONUT"]);
const NO_TOOLTIP_OK = new Set(["FORM-STAT-TILE", "FORM-METER", "FORM-FLOWCHART"]);
const MANY_SERIES_OK = new Set(["FORM-SMALL-MULTIPLES", "FORM-EMPHASIS", "FORM-TABLE"]);
const ALL_PAIRS_FORMS = new Set(["FORM-SCATTER", "FORM-BUBBLE"]);

export function formsForJob(job) {
  const { jobs } = loadData("decision-tree.json");
  const entry = jobs[job];
  if (!entry) return null;
  const forms = new Set();
  for (const r of resultsFrom(entry)) {
    forms.add(r.form);
    for (const alt of r.alternatives || []) forms.add(alt);
  }
  return forms;
}

export function checkSpec(spec) {
  const rules = ruleIndex();
  const forms = formIndex();
  const findings = [];
  const add = (ruleId, message, fix) => {
    const rule = rules.get(ruleId);
    findings.push({ ruleId, severity: rule.severity, verdict: rule.severity === "required" ? "FAIL" : "WARN", viz: spec.id || "unnamed", message, fix: fix || rule.do });
  };

  if (!spec.question || spec.question.trim().length < 8) {
    add("DV-PURPOSE-001", "No question written for this chart.");
  }
  if (!spec.audience) add("DV-PURPOSE-002", "No audience named.");

  const form = forms.get(spec.form);
  const reachable = formsForJob(spec.job);
  if (!reachable) {
    add("DV-FORM-001", `Unknown job '${spec.job}'. Use one of: ${Object.keys(loadData("decision-tree.json").jobs).join(", ")}.`);
  }
  if (!form) {
    add("DV-FORM-001", `Unknown form '${spec.form}'. Pick a form id from data/chart-catalog.json.`);
  } else {
    if (reachable && !reachable.has(spec.form)) {
      add("DV-FORM-001", `${spec.form} is not reachable from job '${spec.job}' in the decision tree.`, `Forms for this job: ${[...reachable].join(", ")}.`);
    }
    if (form.audience === "analyst" && spec.audience && spec.audience !== "analyst") {
      add("DV-PURPOSE-002", `${spec.form} is an analyst form but the audience is ${spec.audience}.`, "Use a general-audience alternative from the tree, or confirm the audience is analyst.");
    }
    if (form.fit === "rare" && spec.audience !== "analyst") {
      add("DV-FORM-005", `${spec.form} is a specialist form and needs an analyst audience and a how-to-read note.`);
    }
    if (BAR_FORMS.has(spec.form) && spec.categories != null && spec.categories <= 1) {
      add("DV-FORM-003", "A bar chart with one bar. A single value is a stat tile.", "Use FORM-STAT-TILE.");
    }
    if (PART_FORMS.has(spec.form) && spec.categories != null) {
      if (spec.categories < 3) add("DV-FORM-004", `${spec.categories} segment(s) in a ${spec.form}. A part-to-whole of 2 is a meter or a stat.`, "Use FORM-METER or FORM-STAT-TILE.");
      if (spec.categories > 6) add("DV-FORM-004", `${spec.categories} segments in a ${spec.form}. Above 6, use a sorted horizontal bar.`, "Use FORM-BAR-H with top N plus Other.");
    }
    if (BAR_FORMS.has(spec.form) && spec.categories > 12 && !spec.top_n) {
      add("DV-FORM-007", `${spec.categories} categories with no top N. Cap at about 12 and fold the tail into Other.`);
    }
    if (spec.baseline === "non-zero" && form.baseline === "zero_required") {
      add("DV-HONEST-001", `${spec.form} requires a zero baseline.`);
    }
    if (spec.dual_axis === true && spec.form !== "FORM-PARETO") {
      add("DV-HONEST-002", "Dual axis. Use two charts, small multiples, or index to a common base.");
    }
    if (spec.has_tooltip === false && !NO_TOOLTIP_OK.has(spec.form)) {
      add("DV-INTERACT-001", "No tooltip planned. Charts are interactive by default.");
    }
    if (spec.form === "FORM-STAT-TILE" && spec.has_comparison === false) {
      add("DV-CONTEXT-002", "KPI tile with no comparison.");
    }
    if (spec.series > 3 && ALL_PAIRS_FORMS.has(spec.form)) {
      add("DV-COLOR-003", `${spec.series} grouped series on a ${spec.form}. Any two marks can be neighbors, so cap at 3 or facet.`);
    }
  }

  if (!spec.color_job) add("DV-COLOR-002", "No color job stated.");
  if (spec.series > 8) add("DV-COLOR-003", `${spec.series} series. Eight is the ceiling; fold the tail into Other or use small multiples.`);
  else if (spec.series > 5 && !MANY_SERIES_OK.has(spec.form)) add("DV-COLOR-003", `${spec.series} series. Five is comfortable; consider emphasis or small multiples.`);
  if (spec.series === 1 && spec.color_job === "categorical") {
    add("DV-COLOR-007", "One series should use a single color, not a categorical palette.", "Set color_job to 'single'.");
  }
  if (spec.series >= 2 && spec.has_legend === false) add("DV-CLARITY-004", "Two or more series with no legend.");
  if (spec.series === 1 && spec.has_legend === true) add("DV-CLARITY-004", "A legend box on a single series restates the title.");
  if (spec.has_text_alternative === false) add("DV-A11Y-003", "No text alternative planned.");
  if (spec.has_table_view === false) add("DV-A11Y-004", "No table view planned.");
  if (spec.config_driven === false) add("DV-SUSTAIN-001", "Chart is not driven by a typed config.");
  if (spec.points > 500) add("DV-SUSTAIN-002", `${spec.points} points per series. Downsample past about 500.`);

  const s = spec.states;
  if (s) {
    if (s.loading === false) add("DV-STATE-001", "No loading state.");
    if (s.error === false) add("DV-STATE-003", "No error state.");
    for (const key of ["empty_not_set_up", "empty_collecting", "empty_filtered"]) {
      if (s[key] === false) add("DV-STATE-002", `Missing empty case: ${key}. Four empty cases, four messages.`);
    }
  }

  const order = loadData("review-checklist.json").triage_order;
  const rank = (f) => order.indexOf(f.ruleId.replace(/-\d+$/, ""));
  findings.sort((a, b) => (a.verdict === b.verdict ? rank(a) - rank(b) : a.verdict === "FAIL" ? -1 : 1));
  return { viz: spec.id || "unnamed", ok: !findings.some((f) => f.verdict === "FAIL"), findings };
}

/** What each job means, in the words of the tree's first question, so a job can be picked from the list. */
export function jobLabels() {
  const { tree, byId } = treeIndex();
  const root = byId.get(tree.start);
  return Object.entries(tree.jobs).map(([job, entry]) => [job, root.options.find((o) => o.next === entry)?.label ?? ""]);
}

/** The branch from a job's entry node, each node once, questions in the order they are asked. */
function branch(entry) {
  const { byId } = treeIndex();
  const seen = new Set();
  const questions = [];
  const results = [];
  const visit = (id) => {
    if (seen.has(id)) return;
    seen.add(id);
    const node = byId.get(id);
    if (node.type === "result") return void results.push(node);
    questions.push(node);
    for (const option of node.options) visit(option.next);
  };
  visit(entry);
  return { questions, results };
}

/** The chart guide for one or more jobs. A job is its name (time) or its node in the tree (CHART-Q-TIME). */
export function guide(names) {
  const { tree } = treeIndex();
  const jobs = [];
  const unknown = [];
  for (const name of names) {
    const wanted = name.trim();
    const found = Object.entries(tree.jobs).find(([job, entry]) => job === wanted.toLowerCase() || entry === wanted.toUpperCase());
    if (!found) unknown.push(name);
    else if (!jobs.some((j) => j.job === found[0])) jobs.push({ job: found[0], ...branch(found[1]), forms: [...formsForJob(found[0])] });
  }
  return { jobs, unknown, gates: tree.gates };
}

function guideText({ jobs, gates }) {
  const forms = formIndex();
  const labels = new Map(jobLabels());
  // GATE-AUDIENCE asks for these two, so they stand beside the form.
  const limits = (id) => {
    const { audience, fit } = forms.get(id);
    const notes = [audience === "analyst" && "analysts only", fit === "rare" && "rare"].filter(Boolean);
    return notes.length ? `${id} (${notes.join(", ")})` : id;
  };
  const out = [`CHART GUIDE  ${jobs.map((j) => j.job).join(", ")}`, "For each chart, answer its job's questions from the top until you reach a CHART-R result. That result is the form. Then check every gate."];
  const shown = new Set();
  for (const { job, questions, results } of jobs) {
    out.push("", `${job}: ${labels.get(job)}`);
    for (const q of questions) {
      if (shown.has(q.id)) { out.push(`  ${q.id}  (above)`); continue; }
      shown.add(q.id);
      out.push(`  ${q.id}  ${q.question}`, ...q.options.map((o) => `    ${o.label} -> ${o.next}`));
    }
    out.push(questions.length ? "  results" : "  result (no questions: this job has only one)");
    for (const r of results) {
      if (shown.has(r.id)) { out.push(`    ${r.id}  (above)`); continue; }
      shown.add(r.id);
      const or = r.alternatives?.length ? `, or ${r.alternatives.map(limits).join(", ")}` : "";
      out.push(`    ${r.id}  ${limits(r.form)}${or}`, `      ${r.notes} Color: ${r.color_job}. Rules: ${r.rules.join(", ")}`, `      Build: ${forms.get(r.form).recharts}`);
    }
  }
  out.push("", "gates, for every chart", ...gates.map((g) => `  ${g.id}  ${g.check} Rules: ${g.rules.join(", ")}`));
  out.push("", "next  Name the CHART-R result you reached for each chart, then go on with BUILD step 3 in vois-dataviz/SKILL.md. The text of a rule is in vois-dataviz/data/dataviz-rules.json.");
  return out.join("\n");
}

function main(argv) {
  const args = argv.slice(2);
  const strict = args.includes("--strict");
  const rest = args.filter((a) => a !== "--strict");
  if (rest.includes("--tree")) {
    const names = rest.filter((a) => a !== "--tree" && a !== "--json").flatMap((a) => a.split(",")).filter((a) => a.trim());
    const result = guide(names);
    if (!names.length || result.unknown.length) {
      const problem = names.length ? `Unknown job: ${result.unknown.join(", ")}.` : "Name the viewer's job, or several.";
      console.error([problem, "Usage: check-spec.mjs --tree <job> [<job> ...]", ...jobLabels().map(([job, label]) => `  ${job.padEnd(13)} ${label}`)].join("\n"));
      process.exit(1);
    }
    console.log(rest.includes("--json") ? JSON.stringify({ jobs: result.jobs, gates: result.gates }, null, 2) : guideText(result));
    return;
  }
  if (!rest[0]) {
    console.error("Usage: check-spec.mjs [--strict] <spec.json> | --tree <job> [<job> ...]");
    process.exit(1);
  }
  const parsed = JSON.parse(readFileSync(rest[0], "utf8"));
  const specs = Array.isArray(parsed) ? parsed : [parsed];
  const results = specs.map(checkSpec);
  console.log(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
  if (strict && results.some((r) => !r.ok)) process.exit(1);
}

// realpath on both sides: a symlinked skill install gives argv[1] the link path but import.meta.url the real one.
// Comparing paths, not file:// strings, also covers spaces, % and # in the path, and Windows drive letters.
// An argv[1] that does not resolve (an import from `node -e` with arguments) is not this script, so main() stays off.
const isMain = (() => { let arg; try { arg = process.argv[1] && realpathSync(process.argv[1]); } catch { return false; } if (!arg) return false; try { return realpathSync(fileURLToPath(import.meta.url)) === arg; } catch { return true; } })();
if (isMain) main(process.argv);
