import assert from "node:assert/strict";
import { test } from "node:test";
import { docsModel, colorLayer, lineage, foundations } from "./docs-model.mjs";
const files = [{name:"vois-tokens.css",css:":root { --blue-9: oklch(.6 .2 250); --blue-a9: oklch(.6 .2 250 / .7); --base-brand: var(--blue-9); --bg-card: var(--base-brand); --button-active: var(--bg-card); --space-4: 4px; } .dark { --bg-card: var(--blue-a9); }"}];
test("keeps four layers and the actual alias path, including theme changes",()=>{
 const {tokens,problems}=docsModel(files,["--base-brand"]);
 assert.deepEqual(problems,[]);
 const t=Object.fromEntries(tokens.map(t=>[t.name,t]));
 assert.equal(t["--blue-9"].layer,"Global"); assert.equal(t["--base-brand"].layer,"Base");
 assert.equal(t["--bg-card"].layer,"System"); assert.equal(t["--button-active"].layer,"Component");
 assert.equal(t["--base-brand"].brandSlot,true);
 assert.deepEqual(t["--button-active"].lightChain,["--button-active","--bg-card","--base-brand","--blue-9"]);
 assert.deepEqual(t["--button-active"].darkChain,["--button-active","--bg-card","--blue-a9"]);
 assert.equal(t["--space-4"].layer,null);
});
test("missing references and cycles fail the docs model",()=>{
 assert.equal(lineage("--a",new Map([["--a","var(--missing)"]])).issue,"Missing token");
 assert.equal(lineage("--a",new Map([["--a","var(--b)"],["--b","var(--a)"]])).issue,"Cycle");
 assert.equal(docsModel([{name:"a.css",css:":root { --a: var(--missing); }"}]).problems.length,1);
});
test("foundation routes are unique and start at token architecture",()=>{ assert.equal(new Set(foundations.map(p=>p.id)).size,7); assert.equal(foundations[0].id,"tokens"); });
