// Tests for check-client.mjs. Each rule has a case that must fail and the nearest case that must not.
// Run: node registry/scripts/check-client.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { clientProblems, hasLine, packageKind, registryFiles } from "./check-client.mjs";

const REACT = 'import * as React from "react"\n';
const part = (text, name = "thing") => ({ path: `vois/${name}/${name}.tsx`, target: `components/ui/${name}.tsx`, text });
/** Problems for one component, with other registry files beside it. */
const run = (text, others = []) => clientProblems([part(text), ...others]);
const breaks = async (text, why, others) => { const p = await run(text, others); assert.equal(p.length, 1, p.join("\n") || "no problem reported"); assert.match(p[0], why); };
const works = async (text, others) => assert.deepEqual(await run(text, others), []);

test("the committed registry passes", async () => {
  assert.deepEqual(await clientProblems(registryFiles()), []);
});

test("every line in the registry is needed: take one out and its file is reported", async () => {
  const files = registryFiles();
  const lined = files.filter((f) => f.target.startsWith("components/") && hasLine(f.text, f.target));
  assert.ok(lined.length > 40);
  for (const f of lined) {
    const without = files.map((g) => (g === f ? { ...g, text: g.text.replace(/^["']use client["'];?$/m, "") } : g));
    assert.ok((await clientProblems(without)).some((p) => p.startsWith(`${f.path}: put "use client"`)), f.path);
  }
});

test("the line counts only as the first statement, in either quote, after any comment", () => {
  for (const ok of ['"use client"\nx()', "'use client';", '// a note\n/* b */\n"use client"\n', '"use strict"\n"use client"']) assert.ok(hasLine(ok), ok);
  for (const no of ['import "a"\n"use client"', '// "use client"\nx()', '"use server"', "`use client`", '("use client")', '"use  client"', ""]) assert.ok(!hasLine(no), no);
});

test("state, context and refs from React, however they are imported", async () => {
  await breaks(`${REACT}export function A() { const [a] = React.useState(0); return <i>{a}</i> }`, /line 2: React\.useState/);
  await breaks(`${REACT}const C = React.createContext(null)\nexport const A = () => <i />`, /createContext/);
  await breaks('import { useRef as r } from "react"\nexport function A() { r(null); return <i /> }', /useRef/);
  await breaks('import R from "react"\nexport function A() { R.useEffect(() => {}); return <i /> }', /R\.useEffect/);
  await breaks(`${REACT}const { useState } = React\nexport function A() { useState(0); return <i /> }`, /React\.useState/);
  await breaks(`${REACT}export function A() { React["useState"](0); return <i /> }`, /React\.useState/);
  await breaks(`${REACT}export class A extends React.Component { render() { return <i /> } }`, /class component/);
  await breaks('import { flushSync } from "react-dom"\nexport function A() { flushSync(() => {}); return <i /> }', /flushSync/);
});

test("what React does give a server component", async () => {
  await works(`${REACT}export function A(p: React.ComponentProps<"i">) { const id = React.useId(); const m = React.useMemo(() => 1, []); return <React.Fragment>{React.Children.toArray(p.children)}{id}{m}</React.Fragment> }`);
  await works('import type { Dispatch } from "react"\nimport { type SetStateAction, memo } from "react"\nexport const A = memo(function A(p: { set?: Dispatch<SetStateAction<number>> }) { return <i /> })');
});

test("a hook from another file, and one of this file's own", async () => {
  const lib = { path: "vois/x/logic.ts", target: "lib/logic.ts", text: `${REACT}export const useThing = () => React.useState(0)\nexport const clamp = (n: number) => n` };
  await breaks('import { useThing } from "@/lib/logic"\nexport function A() { useThing(); return <i /> }', /useThing\(\) is a hook/, [lib]);
  await works('import { clamp } from "@/lib/logic"\nexport function A() { return <i>{clamp(1)}</i> }', [lib]);
  await works(`${REACT}function useName() { return React.useId() }\nexport function A() { return <i id={useName()} /> }`);
});

test("a handler made here breaks, and one passed in does not", async () => {
  const A = (props, before = "", sig = "{ onClick, open, ...props }: any") => `${REACT}function stop() {}\nexport function A(${sig}) { ${before} return <button ${props} {...props} /> }`;
  await breaks(A("onClick={() => {}}"), /onClick is a function made here/);
  await breaks(A("onClick={stop}"), /onClick/);
  await breaks(A("onClick={open ? stop : undefined}"), /onClick/);
  await breaks(A("onClick={onClick ?? stop}"), /onClick/);
  await breaks(A("onClick={wrap(onClick)}"), /onClick/);
  await breaks(A("onClick={go}", "const go = () => {};"), /onClick/);
  await breaks(A("onClick={go}", "const go = wrap(onClick);"), /onClick/);
  await breaks(A("ref={(n) => { n?.focus() }}"), /ref is a function made here/);
  await breaks(A("onClick={onClick}", "", "{ onClick = () => {}, ...props }: any"), /onClick/);
  await breaks(A('{...{ "onClick": stop }}'), /onClick/);
  await breaks(A("onClick={open ? undefined : wrap(onClick)}"), /onClick/);
  await breaks(A("onClick={open && wrap(onClick)}"), /onClick/);
  await breaks(A("onClick={h.stop}", "const h = { stop: () => {} };"), /onClick/);
  await breaks(A("onClick={go}", "let go; go = () => {};"), /onClick/);
  await breaks(A("ref={merge(props.ref)}"), /ref/);
  await works(A("onClick={h.stop}", "const h = { stop: onClick };"));
  await works(A("onClick={onClick}"));
  await works(A("onClick={open ? onClick : undefined}"));
  await works(A("onClick={props.onClick}", "", "props: any"));
  await works(A("className={wrap(stop)}"));
});

test("a handler from a plain file breaks, and one from a client file does not", async () => {
  const from = (line) => ({ path: "vois/x/h.ts", target: "lib/h.ts", text: `${line}export const stop = () => {}` });
  const a = 'import { stop } from "@/lib/h"\nexport function A() { return <button onClick={stop} /> }';
  await breaks(a, /onClick/, [from("")]);
  await works(a, [from('"use client"\n')]);
});

test("a name is read in its own scope: a prop called like a function of the file is the prop", async () => {
  await works("function onPress() {}\nexport function A({ onPress }: any) { return <button onClick={onPress} /> }");
});

test("a handler built into an object, and one handed to a part of this file", async () => {
  await breaks(`${REACT}export function A({ children }: any) { const stop = () => {}; return React.cloneElement(children, { onClick: stop }) }`, /onClick/);
  await breaks(`${REACT}export function A({ children }: any) { return React.cloneElement(children, { onClick() {} }) }`, /onClick/);
  await breaks("function B(p: any) { return <button {...p} /> }\nexport function A() { return <B onClick={() => {}} /> }", /onClick/);
  await works(`${REACT}export function A({ children, onClick }: any) { return React.cloneElement(children, { onClick }) }`);
});

test("a render function for another file's part breaks, and one for this file's part does not", async () => {
  const list = part('"use client"\nexport function List(p: any) { return p.children(1) }', "list");
  await breaks('import { List } from "@/components/ui/list"\nexport function A() { return <List>{(n: number) => n}</List> }', /child is a function/, [list]);
  await works("function List(p: any) { return p.children(1) }\nexport function A() { return <List>{(n: number) => n}</List> }");
});

test("client files: rendering a part is fine, calling into it or reading off it is not", async () => {
  const b = part('"use client"\nexport function B() { return <i /> }\nexport const mask = () => "x"\nexport const SIZES = { a: 1 }', "b");
  await works('import { B, SIZES } from "@/components/ui/b"\nexport function A() { return <B sizes={SIZES} /> }', [b]);
  await works('import { B } from "./b"\nexport { B }', [b]);
  await breaks('import { mask } from "@/components/ui/b"\nexport function A() { return <i title={mask()} /> }', /mask\(\) is in a client file/, [b]);
  await breaks('import { SIZES } from "./b"\nexport function A() { return <i title={SIZES.a} /> }', /SIZES\.a is read off a client file/, [b]);
});

test("a file that needs the line counts as a client file for the files that import it, in one run", async () => {
  const b = part(`${REACT}export function B() { React.useState(0); return <i /> }\nexport const mask = () => "x"`, "b");
  const p = await run('import { mask } from "@/components/ui/b"\nexport function A() { return <i title={mask()} /> }', [b]);
  assert.equal(p.length, 2, p.join("\n"));
});

test("packages: one that says it is a client file, one that cannot load on the server, and one that can", async () => {
  assert.equal(await packageKind("vaul"), "client");
  assert.equal(await packageKind("input-otp"), "breaks");
  assert.equal(await packageKind("radix-ui"), "ok");
  await breaks('import { Drawer } from "vaul"\nexport function A(p: any) { return <Drawer.Root {...p} /> }', /Drawer\.Root is read off a client file/);
  await breaks('import { OTPInput } from "input-otp"\nexport function A(p: any) { return <OTPInput {...p} /> }', /input-otp cannot load on the server/);
  await works('import { Dialog } from "radix-ui"\nexport function A(p: any) { return <Dialog.Root {...p} /> }');
  await works('import { Group } from "react-resizable-panels"\nexport function A(p: any) { return <Group {...p} /> }');
  await works('import type { OTPInput } from "input-otp"\nexport function A(p: { x?: typeof OTPInput }) { return <i /> }');
});

test("telling children apart by type fails with the line, and is fine without it", async () => {
  const body = `${REACT}function Item() { return <i /> }\nexport function A({ children }: any) { return React.Children.toArray(children).filter((c: any) => c.type === Item) }`;
  await works(body);
  await breaks(`"use client"\n${body}`, /c\.type === Item is always false/);
  await breaks(`"use client"\n${body.replace("c.type === Item", "Item !== c.type")}`, /always false/);
  await works(`"use client"\n${body.replace("=== Item", '=== "a"')}`);
  const each = (test) => `"use client"\n${REACT}function Item() { return <i /> }\nconst MULTI = "m"\nexport function A({ c }: any) { const { type } = c; ${test} return null }`;
  await breaks(each("if (type === Item) return 1;"), /always false/);
  await breaks(each("switch (c.type) { case Item: return 1 }"), /case Item/);
  await breaks(each("if ([Item].includes(c.type)) return 1;"), /includes/);
  await works(each("if (c.type === MULTI) return 1;"));
  await works(each('switch (c.type) { case "a": return 1 }'));
});

test("a lib file that throws as it loads counts against the component that imports it, through another lib too", async () => {
  const ctx = { path: "vois/x/ctx.ts", target: "lib/ctx.ts", text: `${REACT}export const Ctx = React.createContext(null)` };
  const via = { path: "vois/x/via.ts", target: "lib/via.ts", text: 'export * from "./ctx"' };
  const pkg = { path: "vois/x/otp.ts", target: "lib/otp.ts", text: 'import { OTPInput } from "input-otp"\nexport const x = OTPInput' };
  await breaks('import { Ctx } from "@/lib/ctx"\nexport function A() { return <Ctx.Provider value={null} /> }', /lib\/ctx cannot load on the server/, [ctx]);
  await breaks('import { Ctx } from "@/lib/via"\nexport function A() { return <Ctx.Provider value={null} /> }', /lib\/via cannot load/, [ctx, via]);
  await breaks('import { x } from "@/lib/otp"\nexport function A() { return <i title={typeof x} /> }', /lib\/otp cannot load/, [pkg]);
});

test("lib files are left alone, and bad input fails", async () => {
  const lib = { path: "vois/x/logic.ts", target: "lib/logic.ts", text: `${REACT}export const useThing = () => React.useState(0)` };
  await works("export function A() { return <i /> }", [lib]);
  assert.deepEqual(await clientProblems([lib]), ["no component file to check"]);
  assert.deepEqual(await clientProblems([]), ["no component file to check"]);
  await breaks('import { x } from "./gone"\nexport const A = () => <i>{x}</i>', /imports \.\/gone, which is no file of this registry/);
  await breaks('import { x } from "@/components/ui/gone"\nexport const A = () => <i>{x}</i>', /no file of this registry/);
  assert.match((await clientProblems([part("export const A = 1"), { path: "vois/n/n.tsx", target: undefined, text: "" }]))[0], /n\.tsx: has no install target/);
  await assert.rejects(run('import x from "vois-not-installed"\nexport const A = () => <i>{x}</i>'), /vois-not-installed: cannot be read/);
});
