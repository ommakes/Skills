// Renders the registry items whose behavior cards found a gap (vois-components 1.63.0 and 1.64.0, registry 0.46.0 and 0.47.0) on the server
// and checks the first render of each fix: the Badge and Button disabled links, the touch hit areas, the Page grid list
// role and text-size floor, the Spinner's aria-label, the Toggle group's orientation, the InputOTP slots, the
// Accordion heading level and forceMount panels, the Tabs forceMount panel, the Progress fill side, the Avatar's lazy
// fetch, and the Questionnaire's NPS, long answer, required and helper wiring. Effects and timers do not run in a server
// render, so the Avatar swap, the ScrollArea tab stop and the poll bars' timing are checked by reading the code.
// Registry 0.47.0 adds the last five touch targets (Menubar, Pagination, Navigation menu, Toast, Toggle group) and the
// seven design calls from PR 210: menus and Command wrap, checkbox and radio menu items stay open, the first Escape in
// a CommandDialog clears the search, Accordion is single and collapsible by default, and a Card is clickable-looking
// only with a CardLink. Key handling and menus need a browser, so those are checked by reading the code.
// Run: node registry/scripts/card-gaps.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { aliasMap } from "../harness/build.mjs";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (p) => readFileSync(join(registryDir, p), "utf8");

async function load() {
  const aliases = aliasMap(JSON.parse(read("registry.json")));
  const dir = mkdtempSync(join(registryDir, ".card-gaps-test-"));
  try {
    const out = join(dir, "bundle.mjs");
    await build({
      stdin: {
        contents: [
          'export { Badge } from "@/components/ui/badge";',
          'export { Button } from "@/components/ui/button";',
          'export { Spinner } from "@/components/ui/spinner";',
          'export { CollectionGrid, CollectionGridItem } from "@/components/ui/collection-grid";',
          'export { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";',
          'export { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";',
          'export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";',
          'export { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";',
          'export { Progress } from "@/components/ui/progress";',
          'export { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";',
          'export { Question } from "@/components/ui/questionnaire/question";',
          'export { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext } from "@/components/ui/pagination";',
          'export { Card, CardLink } from "@/components/ui/card";',
          'export { renderToStaticMarkup } from "react-dom/server";',
          'export { createElement as h } from "react";',
        ].join("\n"),
        resolveDir: registryDir,
        loader: "ts",
      },
      bundle: true,
      format: "esm",
      platform: "node",
      outfile: out,
      jsx: "automatic",
      // Packages load from node_modules at run time; some ship CommonJS that requires react, which esbuild cannot
      // inline into an ES module.
      packages: "external",
      logLevel: "silent",
      plugins: [{
        name: "vois-alias",
        setup(b) {
          b.onResolve({ filter: /^@\// }, (args) => {
            const path = aliases.get(args.path);
            return path ? { path } : { errors: [{ text: `${args.path} is not a registry install target` }] };
          });
        },
      }],
    });
    return await import(pathToFileURL(out).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const m = await load();
const { h } = m;
const html = (el) => m.renderToStaticMarkup(el);
const firstTag = (s, name) => new RegExp(`<${name}\\b[^>]*>`).exec(s)?.[0] ?? "";

test("a disabled Badge link loses its href and its tab stop (BHV-BADGE-004)", () => {
  const s = html(h(m.Badge, { asChild: true, "aria-disabled": true }, h("a", { href: "/plans" }, "Pro")));
  const a = firstTag(s, "a");
  assert.doesNotMatch(a, /href=/);
  assert.match(a, /tabindex="-1"/);
  assert.match(a, /aria-disabled="true"/);
});

test("an enabled Badge link keeps its href", () => {
  const a = firstTag(html(h(m.Badge, { asChild: true }, h("a", { href: "/plans" }, "Pro"))), "a");
  assert.match(a, /href="\/plans"/);
  assert.doesNotMatch(a, /tabindex=/);
});

test("a disabled Button link loses its href and its tab stop (BHV-BUTTON-008)", () => {
  const a = firstTag(html(h(m.Button, { asChild: true, "aria-disabled": true }, h("a", { href: "/next" }, "Next"))), "a");
  assert.doesNotMatch(a, /href=/);
  assert.match(a, /tabindex="-1"/);
  const ok = firstTag(html(h(m.Button, { asChild: true }, h("a", { href: "/next" }, "Next"))), "a");
  assert.match(ok, /href="\/next"/);
});

test("touch hit areas reach --hit-area-coarse (DS-A11Y-001)", () => {
  for (const file of [
    "vois/badge/badge.tsx",
    "vois/checkbox/checkbox.tsx",
    "vois/radio-group/radio-group.tsx",
    "vois/switch/switch.tsx",
    "vois/slider/slider.tsx",
    "vois/range-slider/range-slider.tsx",
    "vois/slider-field/slider-field.tsx",
    "vois/number-field/number-field.tsx",
    "vois/angle-field/angle-field.tsx",
    "vois/gradient-editor/gradient-editor.tsx",
    "vois/segmented-control/segmented-control.tsx",
    "vois/inspector/inspector.tsx",
    "vois/avatar-upload/avatar-upload.tsx",
    "vois/menubar/menubar.tsx",
    "vois/pagination/pagination.tsx",
    "vois/navigation-menu/navigation-menu.tsx",
    "vois/toast/toast.tsx",
    "vois/toggle-group/toggle-group.tsx",
  ]) {
    const src = read(file);
    const mins = (src.match(/var\(--hit-area-min\)/g) ?? []).length;
    const coarse = (src.match(/\[@media\(any-pointer:coarse\)\]:[^"\s]*var\(--hit-area-coarse\)/g) ?? []).length;
    assert.ok(coarse > 0, `${file} has no coarse-pointer hit area`);
    assert.ok(mins > 0, `${file} lost its --hit-area-min`);
  }
});

test("CollectionGrid is a list with role=list (BHV-PAGE-GRID-014)", () => {
  const s = html(h(m.CollectionGrid, null, h(m.CollectionGridItem, null, "A")));
  assert.match(firstTag(s, "ul"), /role="list"/);
});

test("each item width has a rem floor equal to its token over 16 (BHV-PAGE-GRID-010)", () => {
  const tokens = read("vois/tokens/vois-tokens.css");
  const grid = read("vois/page-grid/collection-grid.tsx");
  for (const name of ["icon-tile", "logo", "card", "plan", "story"]) {
    const px = Number(new RegExp(`--item-min-${name}:\\s*(\\d+(?:\\.\\d+)?)px`).exec(tokens)?.[1]);
    assert.ok(px > 0, `--item-min-${name} not found`);
    const rem = new RegExp(`max\\(var\\(--item-min-${name}\\), (\\d+(?:\\.\\d+)?)rem\\)`).exec(grid)?.[1];
    assert.equal(Number(rem), px / 16, `--item-min-${name} is ${px}px, so its floor must be ${px / 16}rem`);
  }
  const s = html(h(m.CollectionGrid, { itemMin: "plan" }));
  assert.match(firstTag(s, "ul"), /--item-min:max\(var\(--item-min-plan\), 13\.5rem\)/);
});

test("Spinner reads an aria-label as its label, and label wins (BHV-SPINNER-014)", () => {
  const text = (s) => /<span class="sr-only">([^<]*)<\/span>/.exec(s)?.[1];
  const a = html(h(m.Spinner, { "aria-label": "Loading orders", delay: 0 }));
  assert.equal(text(a), "Loading orders");
  assert.doesNotMatch(firstTag(a, "svg"), /aria-label=/);
  assert.equal(text(html(h(m.Spinner, { "aria-label": "x", label: "Loading invoices", delay: 0 }))), "Loading invoices");
  assert.equal(text(html(h(m.Spinner, { delay: 0 }))), "Loading");
});

test("ToggleGroup is horizontal unless told otherwise (BHV-TOGGLE-GROUP-010)", () => {
  const item = (v) => h(m.ToggleGroupItem, { value: v, "aria-label": v }, v);
  const def = html(h(m.ToggleGroup, { type: "single" }, item("a"), item("b")));
  assert.match(firstTag(def, "div"), /aria-orientation="horizontal"|data-orientation="horizontal"/);
  const vert = html(h(m.ToggleGroup, { type: "single", orientation: "vertical" }, item("a")));
  assert.match(firstTag(vert, "div"), /orientation="vertical"/);
});

test("InputOTP slots are hidden from screen readers (BHV-INPUT-OTP-018)", () => {
  const s = html(h(m.InputOTP, { maxLength: 2 }, h(m.InputOTPGroup, null, h(m.InputOTPSlot, { index: 0 }), h(m.InputOTPSlot, { index: 1 }))));
  const slots = s.match(/<div[^>]*data-slot="input-otp-slot"[^>]*>/g) ?? [];
  assert.equal(slots.length, 2);
  for (const t of slots) assert.match(t, /aria-hidden="true"/);
});

test("AccordionTrigger takes a heading level, h3 by default (BHV-ACCORDION-020)", () => {
  const acc = (level) =>
    html(h(m.Accordion, { type: "single", collapsible: true }, h(m.AccordionItem, { value: "a" }, h(m.AccordionTrigger, level ? { level } : null, "A"), h(m.AccordionContent, null, "x"))));
  assert.match(acc(), /<h3[^>]*><button/);
  assert.match(acc(2), /<h2[^>]*><button/);
  assert.doesNotMatch(acc(2), /<h3/);
});

test("a forceMount panel is hidden while closed or inactive (BHV-ACCORDION-016, BHV-TABS-007)", () => {
  const acc = html(h(m.Accordion, { type: "single", collapsible: true }, h(m.AccordionItem, { value: "a" }, h(m.AccordionTrigger, null, "A"), h(m.AccordionContent, { forceMount: true }, "kept"))));
  const panel = /<div[^>]*data-slot="accordion-content"[^>]*>/.exec(acc)[0];
  assert.match(panel, /data-state="closed"/);
  assert.match(panel, /data-\[state=closed\]:hidden/);
  const plain = html(h(m.Accordion, { type: "single", collapsible: true, defaultValue: "a" }, h(m.AccordionItem, { value: "a" }, h(m.AccordionTrigger, null, "A"), h(m.AccordionContent, null, "x"))));
  assert.doesNotMatch(plain, /data-\[state=closed\]:hidden/, "a panel without forceMount keeps its exit animation");
  const tabs = html(h(m.Tabs, { defaultValue: "a" }, h(m.TabsList, null, h(m.TabsTrigger, { value: "a" }, "A"), h(m.TabsTrigger, { value: "b" }, "B")), h(m.TabsContent, { value: "a" }, "1"), h(m.TabsContent, { value: "b", forceMount: true }, "2")));
  const inactive = /<div[^>]*data-state="inactive"[^>]*>/.exec(tabs)?.[0] ?? "";
  assert.match(inactive, /data-\[state=inactive\]:hidden/);
});

test("Progress fills from the start side (BHV-PROGRESS-007)", () => {
  const s = html(h(m.Progress, { value: 30 }));
  const bar = /<div[^>]*data-slot="progress-indicator"[^>]*>/.exec(s)[0];
  assert.match(bar, /--vois-progress-gap:70%/);
  assert.match(bar, /rtl:data-\[state=loading\]:translate-x-\[var\(--vois-progress-gap\)\]/);
  assert.doesNotMatch(bar, /translateX\(/);
});

test("a lazy AvatarImage does not fetch on the first render (BHV-AVATAR-004)", () => {
  const lazy = html(h(m.Avatar, null, h(m.AvatarImage, { src: "/a.png", alt: "", loading: "lazy" }), h(m.AvatarFallback, null, "AB")));
  assert.match(lazy, /data-slot="avatar-image-pending"/);
  assert.match(lazy, />AB</);
  const eager = html(h(m.Avatar, null, h(m.AvatarImage, { src: "/a.png", alt: "" }), h(m.AvatarFallback, null, "AB")));
  assert.doesNotMatch(eager, /avatar-image-pending/);
});

const base = { id: "q", title: "Question", required: true, requirement_label: "Required" };
const ask = (q, value = null) => html(h(m.Question, { question: { ...base, ...q }, value, onChange() {} }));

test("an unanswered NPS question shows no value (BHV-QUESTIONNAIRE-009)", () => {
  const nps = { type: "nps", scale: { points: 11, labels_mode: "endpoints", labels: ["Not likely", "Very likely"] } };
  const empty = firstTag(ask(nps), "input");
  assert.match(empty, /aria-valuetext="Not answered"/);
  assert.doesNotMatch(empty, /data-answered/);
  assert.match(empty, /not-data-\[answered\]:\[&amp;::-webkit-slider-thumb\]:opacity-0/);
  const seven = firstTag(ask(nps, 7), "input");
  assert.match(seven, /aria-valuetext="7 of 10"/);
  assert.match(seven, /data-answered="true"/);
});

test("a long answer grows from rows_start to rows_max (BHV-QUESTIONNAIRE-010)", () => {
  const ta = firstTag(ask({ type: "long_text", text: { rows_start: 3, rows_max: 8, enter_submits: false } }), "textarea");
  assert.match(ta, /--q-min-lines:3/);
  assert.match(ta, /--q-max-lines:8/);
  assert.match(ta, /field-sizing-content/);
});

test("required questions say so to screen readers (BHV-QUESTIONNAIRE-022)", () => {
  assert.match(firstTag(ask({ type: "open_text", text: {} }), "input"), /aria-required="true"/);
  assert.match(firstTag(ask({ type: "long_text", text: { rows_start: 3, rows_max: 8, enter_submits: false } }), "textarea"), /aria-required="true"/);
  const single = ask({ type: "single_select", options: [{ id: "a", label: "A" }, { id: "b", label: "B" }] });
  assert.match(single, /role="radiogroup"[^>]*aria-required="true"/);
  const likert = ask({ type: "likert", scale: { points: 5, labels_mode: "full", labels: ["1", "2", "3", "4", "5"] } });
  assert.match(firstTag(likert, "fieldset"), /role="radiogroup"/);
  assert.match(firstTag(likert, "fieldset"), /aria-required="true"/);
  const optional = ask({ type: "open_text", required: false, requirement_label: "Optional", text: {} });
  assert.doesNotMatch(firstTag(optional, "input"), /aria-required/);
  const multi = ask({ type: "multi_select", options: [{ id: "a", label: "A" }] });
  assert.doesNotMatch(multi, /role="group"[^>]*aria-required/, "a checkbox group cannot carry aria-required");
  assert.match(multi, /Required/);
});

test("helper text is tied to its field (BHV-QUESTIONNAIRE-023)", () => {
  const described = (s, tag) => {
    const id = /aria-describedby="([^"]+)"/.exec(firstTag(s, tag))?.[1];
    assert.ok(id, `${tag} has no aria-describedby`);
    assert.match(s, new RegExp(`id="${id}"[^>]*>Say why`));
  };
  described(ask({ type: "open_text", helper: "Say why", text: {} }), "input");
  described(ask({ type: "long_text", helper: "Say why", text: { rows_start: 3, rows_max: 8, enter_submits: false } }), "textarea");
  described(ask({ type: "likert", helper: "Say why", scale: { points: 5, labels_mode: "full", labels: ["1", "2", "3", "4", "5"] } }), "fieldset");
  described(ask({ type: "nps", helper: "Say why", scale: { points: 11, labels_mode: "endpoints", labels: ["a", "b"] } }), "fieldset");
});

test("questionnaire rows and fields use the Vois focus ring, not the shadcn ring (BHV-QUESTIONNAIRE-015)", () => {
  for (const f of ["choice-group.tsx", "likert-scale.tsx", "likert-battery.tsx", "tap-to-rank.tsx", "poll-results.tsx", "question.tsx"]) {
    const src = read(`vois/questionnaire/${f}`);
    assert.doesNotMatch(src, /ring-ring/, f);
  }
  assert.match(ask({ type: "open_text", text: {} }), /focus-visible:outline-\[color:var\(--border-state-focus\)\]/);
});

test("poll bars grow inside DS-ANIMATION-001 and fade under reduced motion (BHV-QUESTIONNAIRE-019)", () => {
  const src = read("vois/questionnaire/poll-results.tsx");
  assert.doesNotMatch(src, /motion-duration-slow/);
  assert.match(src, /motion-safe:duration-\[var\(--motion-duration-base\)\]/);
  assert.match(src, /motion-reduce:transition-opacity motion-reduce:duration-\[var\(--motion-duration-fast\)\] motion-reduce:not-data-\[on\]:opacity-0/);
});

test("pagination items reach 44 in both directions, 48 on touch, and the gap keeps them apart (BHV-PAGINATION-018)", () => {
  const s = html(h(m.Pagination, null, h(m.PaginationContent, null,
    h(m.PaginationItem, null, h(m.PaginationLink, { href: "?p=1", isActive: true }, "1")),
    h(m.PaginationItem, null, h(m.PaginationNext, { href: "?p=2" })))));
  const link = firstTag(s, "a");
  for (const cls of ["after:min-w-[var(--hit-area-min)]", "after:min-h-[var(--hit-area-min)]", "[@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]", "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]", "after:left-1/2", "after:-translate-x-1/2"]) {
    assert.ok(link.includes(cls), `the page link lacks ${cls}`);
  }
  assert.match(link, /size-\[var\(--size-32\)\]/, "the number stays 32");
  const ul = firstTag(s, "ul");
  assert.match(ul, /gap-\[var\(--space-12\)\]/);
  assert.ok(ul.includes("[@media(any-pointer:coarse)]:gap-[var(--space-16)]"), "the gap grows to 16 on touch, so 48 areas do not overlap");
  // 32 + 12 = 44 and 32 + 16 = 48: each area meets its neighbour's exactly.
  const tokens = read("vois/tokens/vois-tokens.css");
  const px = (name) => Number(new RegExp(`--${name}:\\s*(\\d+)px`).exec(tokens)?.[1]);
  assert.equal(px("size-32") + px("space-12"), px("hit-area-min"));
  assert.equal(px("size-32") + px("space-16"), px("hit-area-coarse"));
});

test("the toast close X takes a 48 square on touch, and the action 48 tall (BHV-TOAST-019)", () => {
  const src = read("vois/toast/toast.tsx");
  assert.ok(src.includes('"[@media(any-pointer:coarse)]:after:size-[var(--hit-area-coarse)]"'));
  assert.ok(src.includes('"[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]"'));
});

test("Accordion is single and collapsible unless told otherwise (BHV-ACCORDION-001, -002)", () => {
  const trigger = (props) => firstTag(html(h(m.Accordion, { defaultValue: "a", ...props }, h(m.AccordionItem, { value: "a" }, h(m.AccordionTrigger, null, "A"), h(m.AccordionContent, null, "x")))), "button");
  // Radix marks the open trigger aria-disabled when it cannot be closed by pressing it.
  const def = trigger({});
  assert.match(def, /aria-expanded="true"/, "with no type the accordion acts as single and opens defaultValue");
  assert.doesNotMatch(def, /aria-disabled/, "the open heading can be pressed to close it");
  assert.match(trigger({ collapsible: false }), /aria-disabled="true"/, "collapsible={false} keeps one item open");
  const multi = html(h(m.Accordion, { type: "multiple", defaultValue: ["a", "b"] },
    h(m.AccordionItem, { value: "a" }, h(m.AccordionTrigger, null, "A"), h(m.AccordionContent, null, "x")),
    h(m.AccordionItem, { value: "b" }, h(m.AccordionTrigger, null, "B"), h(m.AccordionContent, null, "y"))));
  assert.equal((multi.match(/aria-expanded="true"/g) ?? []).length, 2, "type=multiple still opens several");
});

test("a Card looks clickable only with a CardLink, and interactive is ignored (BHV-CARD-005, -006)", () => {
  const hover = "has-[[data-slot=card-link]]:not-data-[disabled]:hover:bg-[color:var(--elevation-surface-small)]";
  const linked = firstTag(html(h(m.Card, null, h(m.CardLink, { href: "/a" }, "A"))), "div");
  assert.ok(linked.includes(hover), "the hover look keys off the CardLink");
  const old = firstTag(html(h(m.Card, { interactive: true }, "No link")), "div");
  assert.doesNotMatch(old, /data-interactive|interactive=/, "interactive never reaches the div");
  assert.doesNotMatch(old, /cursor-pointer/, "the card itself never gets a pointer cursor");
  assert.doesNotMatch(read("vois/card/card.tsx"), /data-\[interactive\]/, "no class still reads data-interactive");
});

test("menus and Command wrap by default, with loop={false} to stop (BHV-DROPDOWN-MENU-014, BHV-COMMAND-010)", () => {
  const dd = read("vois/dropdown-menu/dropdown-menu.tsx");
  assert.match(dd, /function DropdownMenuContent\(\{(?:(?!\}: React)[\s\S])*\n  loop = true,/);
  assert.match(dd, /function DropdownMenuSubContent\(\{[^}]*\bloop = true,/);
  assert.equal((dd.match(/^\s*loop=\{loop\}$/gm) ?? []).length, 2, "both dropdown contents pass loop");
  const mb = read("vois/menubar/menubar.tsx");
  assert.match(mb, /function MenubarContent\(\{(?:(?!\}: React)[\s\S])*\n  loop = true,/);
  assert.match(mb, /function MenubarSubContent\(\{[^}]*\bloop = true,/);
  assert.equal((mb.match(/^\s*loop=\{loop\}$/gm) ?? []).length, 2, "both menubar contents pass loop");
  const cmd = read("vois/command/command.tsx");
  assert.match(cmd, /function Command\(\{ className, loop = true, \.\.\.props \}/);
  assert.match(cmd, /^\s*loop=\{loop\}$/m);
});

test("dropdown checkbox and radio items stay open unless closeOnSelect is set (BHV-DROPDOWN-MENU-003)", () => {
  const dd = read("vois/dropdown-menu/dropdown-menu.tsx");
  const keep = /function keepOpen<E extends Event>\(closeOnSelect: boolean, onSelect: \(\(event: E\) => void\) \| undefined\) \{\s*return \(event: E\) => \{\s*onSelect\?\.\(event\)\s*if \(!closeOnSelect\) event\.preventDefault\(\)/;
  assert.match(dd, keep, "the caller's onSelect runs first, then the close is prevented");
  for (const part of ["DropdownMenuCheckboxItem", "DropdownMenuRadioItem"]) {
    const body = new RegExp(`function ${part}\\(\\{[^}]*closeOnSelect = false,[^}]*onSelect,[\\s\\S]*?onSelect=\\{keepOpen\\(closeOnSelect, onSelect\\)\\}`);
    assert.match(dd, body, `${part} keeps the menu open by default`);
  }
  const plainItem = /function DropdownMenuItem\([\s\S]*?\n}\n/.exec(dd)?.[0] ?? "";
  assert.ok(plainItem.includes("DropdownMenuPrimitive.Item"), "found DropdownMenuItem");
  assert.doesNotMatch(plainItem, /keepOpen|preventDefault/, "a plain item still closes the menu");
});

test("the first Escape in a CommandDialog clears the search (BHV-COMMAND-013)", () => {
  const cmd = read("vois/command/command.tsx");
  assert.match(cmd, /onEscapeKeyDown=\{\(event\) => \{\s*if \(event\.isComposing\) return\s*if \(clearSearch\.current\?\.\(\)\) event\.preventDefault\(\)/);
  assert.match(cmd, /<EscapeContext\.Provider value=\{clearSearch\}>\s*<Command label/);
  assert.match(cmd, /const clear = \(\) => \{\s*if \(search === ""\) return false\s*setSearch\(""\)\s*return true/, "clear reports whether there was text");
  assert.match(cmd, /value=\{search\}\s*onValueChange=\{setSearch\}/, "the input always hands cmdk the search it can clear");
  assert.match(cmd, /if \(event\.key !== "Escape" \|\| event\.defaultPrevented \|\| event\.nativeEvent\.isComposing \|\| slot\) return/, "outside a dialog the input clears on its own Escape, after any layer");
});
