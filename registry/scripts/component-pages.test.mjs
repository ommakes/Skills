#!/usr/bin/env node
// Tests for scripts/component-pages.mjs: the data behind the component pages. Plain node, no browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CARDS_WITHOUT_COMPONENT, checkName, declarations, pageModels, resolve, tokenFileProblems, tokenTable } from "./component-pages.mjs";

const item = (name, extra = {}) => ({ name, type: "registry:ui", title: name, description: `${name} does a thing. More words.`, files: [], ...extra });
const story = (id, items, states = {}) => ({ id, title: id, items, states });
const line = (id, group, support = "native", extra = {}) => ({ id, group, text: `${id} text`, support, rules: [], ...extra });
const tokens = tokenTable([
  { name: "vois-tokens.css", css: ":root { --white: #fff; --black: #000; --text-primary: var(--black); --space-2: 8px; }\n.dark { --text-primary: var(--white); }" },
  { name: "motion-tokens.css", css: ":root { --motion-fast: 120ms; }" },
]);
const base = (over = {}) => ({
  registry: { items: [item("vois-button"), item("vois-field", { registryDependencies: ["https://registry.voisdesign.com/r/vois-button.json", "utils"] }), { name: "vois-tokens", type: "registry:theme", files: [] }] },
  stories: [story("checkbox", ["vois-field"]), story("input", ["vois-field"]), story("button", ["vois-button"], { open: { expect: "x" } }), story("button-destructive", ["vois-button"]), story("select", ["vois-select", "vois-button"])],
  cards: [{ file: "button.json", card: { id: "button", name: "Button", purpose: "Starts an action.", notFor: [], anatomy: [], behaviors: [line("B-1", "interaction"), line("B-2", "keyboard", "supply", { note: "Do it." }), line("B-3", "mistake", "decide")], mistakes: [line("B-3", "mistake", "decide")] } }],
  tokens,
  sources: new Map([["vois-button", "a var(--text-primary) b var(--space-2) c var(--motion-fast) d var(--button-local)"]]),
  baseline: { known: ["axe:color-contrast|button-destructive|default|desktop", "axe:color-contrast|button-destructive|default|mobile", "axe:aria-hidden-focus|button|open-dark|mobile", "axe:x|select|open|desktop", "axe:y|select|default|desktop"] },
  ...over,
});

test("declarations reads only the named block and skips comments", () => {
  const css = "/* :root { --gone: 1; } */\n:root { --a: 1; --b: var(--a); }\n.dark { --a: 2; }\n.darker { --a: 3; }";
  assert.deepEqual([...declarations(css, ":root")], [["--a", "1"], ["--b", "var(--a)"]]);
  assert.deepEqual([...declarations(css, ".dark")], [["--a", "2"]]);
});

test("resolve follows var() chains, stops on a loop and on a missing name", () => {
  const t = new Map([["--a", "var(--b)"], ["--b", "#123"], ["--x", "var(--y)"], ["--y", "var(--x)"]]);
  assert.equal(resolve("var(--a)", t), "#123");
  assert.equal(resolve("var(--missing)", t), "var(--missing)");
  assert.equal(resolve("var(--x)", t), "var(--x)");
  assert.equal(resolve("calc(var(--b) * 2)", t), "calc(var(--b) * 2)");
});

test("the dark value falls back to the light table for names dark doesn't set", () => {
  assert.deepEqual(tokens.get("--text-primary"), { file: "vois-tokens.css", light: "#000", dark: "#fff" });
  assert.deepEqual(tokens.get("--space-2"), { file: "vois-tokens.css", light: "8px", dark: "8px" });
});

test("one page per registry:ui item, with the card lines grouped and the mistake listed once", () => {
  const { pages, problems } = pageModels(base());
  assert.deepEqual(problems, []);
  assert.deepEqual(pages.map((p) => p.slug), ["button", "field"]);
  const button = pages[0];
  assert.deepEqual(button.card.groups.map((g) => [g.id, g.lines.map((l) => l.id)]), [["interaction", ["B-1"]], ["keyboard", ["B-2"]]]);
  assert.deepEqual(button.card.mistakes.map((l) => l.id), ["B-3"]);
  assert.equal(button.card.lineCount, 3);
  assert.deepEqual(button.card.groups[1].lines[0], { id: "B-2", group: "keyboard", text: "B-2 text", note: "Do it.", support: "You add this" });
  assert.deepEqual(button.story, { id: "button", title: "button", states: ["open"] });
});

test("tokens: only names the token files define, grouped, a component's own variables left off", () => {
  const button = pageModels(base()).pages[0];
  assert.deepEqual(button.tokens.map((g) => [g.title, g.tokens.map((t) => t.name)]), [["Color", ["--text-primary"]], ["Size and type", ["--space-2"]], ["Motion", ["--motion-fast"]]]);
});

test("known limits come from the demo page and pages whose main subject is the item, both viewports as one row", () => {
  const button = pageModels(base()).pages[0];
  assert.deepEqual(button.limits, [
    { check: "color contrast (axe)", page: "button-destructive", state: null },
    { check: "aria hidden focus (axe)", page: "button", state: "open-dark" },
  ]);
  assert.equal(checkName("focus-visible"), "Focus ring");
});

test("Field takes its demo from the Input page, not the first page that shows it", () => {
  const field = pageModels(base()).pages[1];
  assert.equal(field.story.id, "input");
  assert.equal(field.card, null);
  assert.deepEqual(field.builtOn, ["button"]);
});

test("a card with no component fails, unless listed with a reason", () => {
  const cards = [...base().cards, { file: "widget.json", card: { id: "widget", behaviors: [] } }];
  assert.match(pageModels(base({ cards })).problems.join("\n"), /card widget has no registry component vois-widget/);
  assert.deepEqual(CARDS_WITHOUT_COMPONENT, {}, "every card has its component today");
  const listed = [...base().cards, { file: "combobox.json", card: { id: "combobox", behaviors: [] } }];
  assert.deepEqual(pageModels(base({ cards: listed, withoutComponent: { combobox: "Coming soon." } })).problems, []);
});

test("a listed card whose component now exists still gets its page", () => {
  const registry = { items: [...base().registry.items, item("vois-combobox")] };
  const stories = [...base().stories, story("combobox", ["vois-combobox"])];
  const cards = [...base().cards, { file: "combobox.json", card: { id: "combobox", name: "Combobox", behaviors: [line("C-1", "focus")] } }];
  const { pages, problems } = pageModels(base({ registry, stories, cards, withoutComponent: { combobox: "Coming soon." } }));
  assert.deepEqual(problems, []);
  assert.equal(pages.find((p) => p.slug === "combobox").card.lineCount, 1);
});

test("unknown groups, support tags, duplicate ids and a missing demo are problems", () => {
  const cards = [
    { file: "button.json", card: { id: "button", behaviors: [line("B-1", "hover"), line("B-2", "focus", "maybe")] } },
    { file: "button-2.json", card: { id: "button", behaviors: [] } },
    { file: "x.json", card: {} },
  ];
  const stories = [story("input", ["vois-field"])];
  const text = pageModels(base({ cards, stories })).problems.join("\n");
  assert.match(text, /B-1 has group "hover"/);
  assert.match(text, /B-2 has support "maybe"/);
  assert.match(text, /duplicate card id button/);
  assert.match(text, /x.json: a card has no id/);
  assert.match(text, /vois-button is on no harness page/);
});

test("a PRIMARY_STORY entry that points at a page without the item is a problem", () => {
  const stories = [story("checkbox", ["vois-field"]), story("input", ["vois-input"]), story("button", ["vois-button"])];
  const { pages, problems } = pageModels(base({ stories }));
  assert.match(problems.join("\n"), /PRIMARY_STORY names input for vois-field/);
  assert.equal(pages.find((p) => p.slug === "field").story.id, "checkbox");
});

test("a token file with any block but plain :root or .dark is a problem, so values are never misread", () => {
  assert.deepEqual(tokenFileProblems([{ name: "a.css", css: "/* x { } */ :root { --a: 1; }\n.dark { --a: 2; }" }]), []);
  // The one @media block the token file has. Its values are not the page's light values.
  const more = ":root { --a: 1; }\n@media (prefers-contrast: more) {\n  :root {\n    --a: 9;\n  }\n}\n.dark { --a: 2; }";
  assert.deepEqual(tokenFileProblems([{ name: "a.css", css: more }]), []);
  const trig = "@supports (width: calc(1px * tan(atan2(1px, 1px))))";
  const scaled = `:root { --a: 6px; } ${trig} { :root { --a: 9px; } }`;
  assert.deepEqual(tokenFileProblems([{ name: "a.css", css: scaled }]), []);
  assert.equal(declarations(scaled, ":root").get("--a"), "6px", "the table keeps the fallback");
  for (const css of [`@supports (display: grid) { :root { --a: 1; } }`, `${trig} { .dark { --a: 1; } }`]) {
    assert.equal(tokenFileProblems([{ name: "a.css", css }]).length > 0, true, css);
  }
  assert.deepEqual([declarations(more, ":root").get("--a"), declarations(more, ".dark").get("--a")], ["1", "2"]);
  assert.equal(tokenFileProblems([{ name: "a.css", css: ":root { --a: 1; } @media (prefers-contrast: more) { .dark { --a: 9; } }" }]).length > 0, true);
  for (const css of [":root:root { --a: 1; }", ":root, .light { --a: 1; }", "@media (min-width: 1px) { :root { --a: 1; } }", ".dark.dark { --a: 2; }"]) {
    assert.equal(tokenFileProblems([{ name: "a.css", css }]).length > 0, true, css);
  }
  // The chart series colors outrank shadcn's with a doubled selector. Only those eight may.
  const series = ":root { --a: 1; }\n.dark { --a: 2; }\n:root:root { --chart-1: 3; --chart-8: 4; }\n.dark.dark { --chart-1: 5; }";
  assert.deepEqual(tokenFileProblems([{ name: "a.css", css: series }]), []);
  assert.deepEqual([declarations(series, ":root").get("--chart-8"), declarations(series, ".dark").get("--chart-1")], ["4", "5"]);
  for (const css of [":root:root { --chart-1: 3; --a: 1; }", ":root:root { --chart-9: 3; }", ".dark:root { --chart-1: 3; }", "@media print { :root:root { --chart-1: 3; } }"]) {
    assert.equal(tokenFileProblems([{ name: "a.css", css }]).length > 0, true, css);
  }
  assert.match(pageModels(base({ tokenProblems: ["a.css: bad"] })).problems.join("\n"), /a.css: bad/);
});
