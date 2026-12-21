// Motion accepts the JS motion tokens as they are: a type check against the Motion version the registry pins.
// motion-tokens.ts does not import Motion, so nothing else would notice if a Motion release stopped taking
// `ease: [n, n, n, n]` or the spring's shape. This compiles a file that hands every token to Motion's own
// `Transition` type, in strict mode, and fails if tsc reports anything.
// Run: node registry/scripts/motion-tokens.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const registryDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const tsc = join(registryDir, "node_modules/typescript/bin/tsc");

function compile(source) {
  // Inside the registry, so `motion/react` resolves from registry/node_modules.
  const dir = mkdtempSync(join(registryDir, ".motion-types-"));
  try {
    writeFileSync(join(dir, "motion-tokens.ts"), readFileSync(join(registryDir, "vois/tokens/motion-tokens.ts"), "utf8"));
    writeFileSync(join(dir, "use.tsx"), source);
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({
      compilerOptions: { target: "ES2022", lib: ["DOM", "ES2022"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, isolatedModules: true },
      files: ["use.tsx", "motion-tokens.ts"],
    }));
    const r = spawnSync(process.execPath, [tsc, "-p", join(dir, "tsconfig.json")], { encoding: "utf8" });
    return { status: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test("Motion's Transition type takes every duration, ease and the spring", () => {
  const r = compile(`import type { Transition } from "motion/react";
import { motion } from "motion/react";
import { motionDistance, motionDuration, motionEase, motionSpring } from "./motion-tokens";
const tweens: Transition[] = (Object.keys(motionDuration) as (keyof typeof motionDuration)[]).flatMap((d) =>
  (Object.keys(motionEase) as (keyof typeof motionEase)[]).map((e) => ({ duration: motionDuration[d], ease: motionEase[e] })));
const spring: Transition = motionSpring.standard;
export const Uses = () => <motion.div initial={{ y: motionDistance.short }} animate={{ y: 0 }} transition={spring} data-n={tweens.length} />;
`);
  assert.equal(r.status, 0, r.out);
});

test("the check fails closed: a wrong type is reported", () => {
  const r = compile(`import type { Transition } from "motion/react";
const bad: Transition = { duration: "fast" };
export default bad;
`);
  assert.notEqual(r.status, 0, "tsc must reject a string duration, or the first test proves nothing");
});
