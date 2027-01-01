// Build documentation from the same generated CSS the registry publishes.
// No duplicate token values are maintained in the website.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { declarations, resolve, tokenFileProblems } from "./component-pages.mjs";

export const foundations = [
  { id: "tokens", title: "Token architecture", description: "Understand how Vois translates primitive values into themes, semantic roles and component decisions." },
  { id: "colors", title: "Colors", description: "Explore palette steps, theme roles, semantic colors and component states." },
  { id: "typography", title: "Typography", description: "Type sizes, line heights, weights and font roles." },
  { id: "spacing", title: "Spacing", description: "The spacing scale and its semantic aliases for layout and components." },
  { id: "corner-radius", title: "Corner radius", description: "Radius scales and shape roles for controls, surfaces and containers." },
  { id: "motion", title: "Motion", description: "Duration, easing and distance tokens for interaction." },
  { id: "elevation", title: "Elevation", description: "Shadow tiers and surface separation in light and dark themes." },
];

const COLOR = /^(?:#|oklch\(|rgb[a]?\(|hsl[a]?\(|color\(|transparent$)/;
const PALETTE = /^--([a-z][a-z-]*?)-(a?\d+(?:-\d+)?)$/;
const SYSTEM = /^--(?:bg-|text-|icon-|border-|solid-|elevation-|status-)/;
export function colorLayer(name, value) {
  if (!COLOR.test(value)) return null;
  if (/^--base-/.test(name)) return "Base";
  // --chart-1 and --chart-seq-100 end in a number, but they are not steps of a hue.
  if (/^--chart-/.test(name)) return "Component";
  if (PALETTE.test(name) || ["--black", "--white"].includes(name)) return "Global";
  if (SYSTEM.test(name)) return "System";
  return "Component";
}
export function lineage(name, declarations) {
  const chain = [name];
  const seen = new Set(chain);
  while (true) {
    const next = /^var\((--[\w-]+)\)$/.exec(declarations.get(chain.at(-1)) ?? "")?.[1];
    if (!next) return { chain, issue: null };
    chain.push(next);
    if (seen.has(next)) return { chain, issue: "Cycle" };
    if (!declarations.has(next)) return { chain, issue: "Missing token" };
    seen.add(next);
  }
}
export function docsModel(files, brandSlots = [], shapes = {}) {
  const problems = tokenFileProblems(files);
  const root = new Map(), darkOverrides = new Map();
  for (const { css } of files) {
    for (const [k, v] of declarations(css, ":root")) root.set(k, v);
    for (const [k, v] of declarations(css, ".dark")) darkOverrides.set(k, v);
  }
  const dark = new Map([...root, ...darkOverrides]);
  const tokens = [...root].map(([name, authored]) => {
    const light = resolve(authored, root);
    const darkValue = resolve(dark.get(name), dark);
    const l = lineage(name, root), d = lineage(name, dark);
    if (l.issue || d.issue) problems.push(name + ": " + (l.issue || d.issue));
    const layer = colorLayer(name, light);
    const match = layer === "Global" && PALETTE.exec(name);
    return { name, authored, darkAuthored: dark.get(name), light, dark: darkValue,
      lightChain: l.chain, darkChain: d.chain, layer,
      family: match ? match[1] : null, step: match ? match[2] : null,
      brandSlot: brandSlots.includes(name), note: shapes[name]?.note ?? null };
  }).sort((a,b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  return { tokens, problems };
}
export function readDocsModel(registryDir) {
  const files = ["vois-tokens.css", "motion-tokens.css", "shape-tokens.css"].map(name => ({
    name, css: readFileSync(join(registryDir, "vois", "tokens", name), "utf8")
  }));
  const figma = JSON.parse(readFileSync(join(registryDir, "source", "figma-export.json"), "utf8"));
  const shapes = JSON.parse(readFileSync(join(registryDir, "source", "shape.json"), "utf8"));
  return docsModel(files, figma.brandSlots, shapes.roles);
}
