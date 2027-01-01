// One definition of what the public repo mirrors from the private one. check-mirror.mjs checks it,
// port-from-private.mjs copies it. Change a list here and both follow.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const SHARED_CODE = [
  "vois-tokens/scripts/detect.mjs",
  "vois-tokens/scripts/registry.mjs",
  "vois-tokens/scripts/team-overrides.mjs",
  "vois-tokens/scripts/jsx-tags.mjs",
  "vois-tokens/scripts/css-blocks.mjs",
  "vois-tokens/scripts/grid-checks.mjs",
  // The ESLint plugin carries its own copy of the skill version, so a version bump has to reach it in both repos.
  "vois-tokens/eslint-plugin/index.mjs",
  "vois-tokens/eslint-plugin/index.test.mjs",
  "vois-tokens/eslint-plugin/package.json",
  "vois-tokens/eslint-plugin/package-lock.json",
  // The retrieval pilot (prds/jit-retrieval.md): one build path, so both repos ship the same index and query tool.
  // The index is generated from the rule files checked below, so it matching here also means the links match.
  "vois-components/scripts/retrieval.mjs",
  "vois-components/scripts/query.mjs",
  "vois-components/scripts/retrieval.test.mjs",
  "vois-components/data/component-names.json",
  "vois-components/data/retrieval-index.json",
  "vois-components/data/retrieval-copies.json",
  // The behavior card format and its checker, so the cards below are read and checked the same way in both repos.
  "vois-components/data/behavior-card.schema.json",
  "vois-components/scripts/behaviors.mjs",
  "vois-components/scripts/behaviors.test.mjs",
  // Rule text that lives only in Markdown: DS-MKT-009 to 011 once meant different rules here than in the JSON and the
  // private repo, and nothing compared them.
  "vois-tokens/references/marketing-type-and-spacing.md",
];


// Premium wording that is allowed to differ. Keep this list short. Each entry names the
// file, the rule ID (or the top-level key) and the fields that may differ.
export const ALLOWED = {
  "vois-dataviz/data/dataviz-rules.json": {
    "DV-IMPL-004": ["do", "rule"], // private: "Call vois_get_tokens"; public: standalone wording
  },
  "vois-dataviz/data/review-checklist.json": {
    "$top": ["loop_checklist", "description"], // vois-loop wiring exists only in private
  },
};


export const RULE_FILES = [
  "vois-tokens/data/vois-rules.json",
  "vois-patterns/data/patterns-rules.json",
  "vois-components/data/components-rules.json",
  "vois-dataviz/data/dataviz-rules.json",
  "vois-fields/data/fields-rules.json",
];


// Copied byte for byte except the exact, frozen legacy Playbook snapshots below. Behavior cards, registry
// component sources, tokens and manifests remain strictly mirrored.
export const MIRRORED_TREES = ["registry", "vois-components/behaviors"];

// Temporary cutover exception: ADR-0045 in Personify-Labs-Inc/Vois owns the Playbook website and live
// playground in packages/playbook. Preserve both legacy website snapshots for rollback; do not copy
// private website/resource-link files into the public repo. Exact Git blob hashes (null = absent) pin
// only the 21 pre-existing differences. No wildcard exclusions. A changed blob, mode or presence is an
// error, including during --dry-run or --report. Remove this table only after the legacy site retires.
// registry/package.json is pinned without its version number (VERSION_BLIND): every registry release bumps it,
// and a pin that included it stopped the whole port each time. Anything else changed in it is still an error.
export const LEGACY_PLAYBOOK = {
  "registry/harness/build.mjs": {
    "public": "8b87fe40e2ff3a629943e6a1c4a9fd126af9fe04",
    "private": "7c5e2f2f3293aebc8a07e95bf92a3ea10519635c"
  },
  "registry/harness/playground-schema.mjs": {
    "public": null,
    "private": "3b4ad2034f1b2e97f7b13ca255f3cff7fc4044e0"
  },
  "registry/harness/src/main.tsx": {
    "public": "75e2e612acba90e08e7cb39a475b05352acabdbe",
    "private": "f5fe2c59d26543aba438aea518b187a6c5e9d290"
  },
  "registry/harness/src/playground-runtime.tsx": {
    "public": null,
    "private": "aeb6b362cfc240d303a08c537723c1beee846c33"
  },
  "registry/package.json": {
    "public": "df9c476bbd1ae014856b97d8172c30c77bede9bb",
    "private": "f2086d1463637470b9cc8b6e70430ec7f4836c57"
  },
  "registry/scripts/build-site.mjs": {
    "public": "f7b5b9bdb3d88be3b848cc2763991ae55f90e8c2",
    "private": "6f3e9c78b52b5d5c1d5347a2d5a6adfbd7525dcc"
  },
  "registry/scripts/docs-responsive.test.mjs": {
    "public": "2f9a37c93d0530e82ee54c86648de4022643a428",
    "private": "379ba6558d50fe183c2fad7af7f1f92e94f88ae1"
  },
  "registry/scripts/playground-coverage.test.mjs": {
    "public": null,
    "private": "2acc474db19e4a560009c1efed9513506dcc9b07"
  },
  "registry/site/DESIGN-DOCS.md": {
    "public": "ebde12d5a06c3408e63458f5a9c09ceb73a6cd0f",
    "private": "e5419f93a78fb7b672438fe68a95115fc5f7d199"
  },
  "registry/site/app.tsx": {
    "public": "1a8f9e338214861264da31b8e98b707a437f4fe8",
    "private": "4c9d903b67da9f8a3607dbaaae1b55bff620178d"
  },
  "registry/site/component-art.tsx": {
    "public": null,
    "private": "0bd88f271ecf82de329152ba24208adea2c12889"
  },
  "registry/site/component-page.tsx": {
    "public": "c7eccbb86fbe3b9c803ca00a8b8268e637f22eed",
    "private": "42943e058a59312a253d90ad52e5ba08800410dc"
  },
  "registry/site/docs-client.tsx": {
    "public": "f609f468425c40de3630f076a2267b6911d13434",
    "private": "e2fba0e2ba13b6678081adc290072928b75e370b"
  },
  "registry/site/docs-pages.tsx": {
    "public": "95e1475096daa90fa6e727635d3b8d5bde4d29cc",
    "private": "67d2cee3d79ce8f7387f8a2dc7beecd7b2a68fdb"
  },
  "registry/site/overview-art.tsx": {
    "public": null,
    "private": "07de18a4de29411732562f1e0ff367f694baad9e"
  },
  "registry/site/pages-server.tsx": {
    "public": "f8675e298c3d4b27887e557f297b04d95dd4ff03",
    "private": "06e65d4bd0e6dfe0ef575999c4f661ccbcb83188"
  },
  "registry/site/playbook-resources.json": {
    "public": null,
    "private": "d3e6ea094680544dd13ea3808e173f652523c71a"
  },
  "registry/site/resource-links.tsx": {
    "public": null,
    "private": "98ff0a750897e164b33b1fc38219de7a655a4528"
  },
  "registry/site/site-context.ts": {
    "public": null,
    "private": "c11a3557a0d31850b45cd7e2dfd48733dec4b9ac"
  },
  "registry/site/site.css": {
    "public": "bccacc2b115c0ed94f5c574f924922f9997839c8",
    "private": "286723f8bae27a4d3d2028ce334a91f36c9c5423"
  },
  "registry/site/token-anatomy.ts": {
    "public": null,
    "private": "887b4947e0c8fdb85945fa4a4130506ff9d32f9b"
  }
};

const VERSION_BLIND = new Set(["registry/package.json"]);

/** The git blob id of a pinned file. For a VERSION_BLIND file the top-level version is hashed as 0.0.0. */
function diskBlob(root, file) {
  const path = join(root, file);
  const stat = lstatSync(path);
  if (!stat.isFile() || (process.platform !== "win32" && (stat.mode & 0o111))) throw new Error("not a regular non-executable file");
  let bytes = readFileSync(path);
  // Two-space indent: the top-level key only. A version written any other way stays in the hash and fails.
  if (VERSION_BLIND.has(file)) bytes = Buffer.from(bytes.toString("utf8").replace(/^  "version": "\d+\.\d+\.\d+",$/m, '  "version": "0.0.0",'));
  return createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
}

// Both the validator and port use this partition, so a frozen file cannot be copied accidentally.
// All unlisted paths remain in the ordinary strict comparison. Validate the disk, not just the index.
export function partitionLegacyPlaybook(publicRoot, privateRoot, publicFiles, privateFiles, pins = LEGACY_PLAYBOOK) {
  const pub = new Map(publicFiles), priv = new Map(privateFiles), problems = [];
  for (const [file, expected] of Object.entries(pins)) {
    for (const [side, root, files] of [["public", publicRoot, pub], ["private", privateRoot, priv]]) {
      const want = expected[side];
      const present = files.has(file);
      if (want === null) {
        let onDisk = false;
        try { lstatSync(join(root, file)); onDisk = true; }
        catch (error) { if (error.code !== "ENOENT") onDisk = true; }
        if (present || onDisk) problems.push(`${file}: frozen legacy Playbook path must be absent in ${side}`);
      } else if (!present || files.get(file) !== "100644") {
        problems.push(`${file}: frozen legacy Playbook file missing or mode changed in ${side}`);
      } else {
        try {
          if (diskBlob(root, file) !== want) problems.push(`${file}: frozen legacy Playbook blob changed in ${side}; reconcile in the app repository`);
        } catch {
          problems.push(`${file}: frozen legacy Playbook file unreadable or non-regular in ${side}`);
        }
      }
      files.delete(file);
    }
  }
  return { pub, priv, problems };
}



// path -> git file mode, for every tracked file under `tree`. Null when git cannot list them.
export function trackedFiles(root, tree) {
  let out;
  try { out = execFileSync("git", ["-C", root, "ls-files", "-s", "-z", "--", tree], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
  const files = new Map();
  for (const entry of out.split("\0")) {
    if (!entry) continue;
    const tab = entry.indexOf("\t");
    files.set(entry.slice(tab + 1), entry.split(" ")[0]);
  }
  return files;
}


export const STANDALONE_SKILLS = ["righter", "vois-components", "vois-dataviz", "vois-fields", "vois-patterns", "vois-tokens"];

// Collect every object that carries a string "id", keyed by that id. A duplicate ID is an
// error: identity has to be unique inside a file.
export function collectById(node, out, file, dupes) {
  if (Array.isArray(node)) {
    for (const v of node) collectById(v, out, file, dupes);
  } else if (node && typeof node === "object") {
    if (typeof node.id === "string") {
      if (out.has(node.id)) dupes.push(node.id);
      out.set(node.id, node);
    }
    for (const v of Object.values(node)) collectById(v, out, file, dupes);
  }
}

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical(value[k])]),
    );
  }
  return value;
}

export function withoutFields(obj, fields) {
  const copy = { ...obj };
  for (const f of fields) delete copy[f];
  return copy;
}

export const WORDING_SWAPS = {
  "vois-dataviz/data/review-checklist.json": [
    [
      "what to fix first. Call vois_record_rule_usage for the rule ids that drove changes.",
      "what to fix first. If the vois_record_rule_usage tool is available, call it for the rule ids that drove changes.",
    ],
  ],
};


/**
 * True when the public and private text of a rule file say the same thing, allowing the named differences:
 * the fields in ALLOWED per rule id, the top-level keys under "$top", and the wording swaps. Content, not bytes.
 */
export function ruleFileEquivalent(rel, publicText, privateText, allowed = ALLOWED) {
  const allow = allowed[rel] ?? {};
  let priv = privateText;
  for (const [from, to] of WORDING_SWAPS[rel] ?? []) {
    if (priv.split(from).length - 1 !== 1) return false; // the swap must hit exactly once, as check-mirror requires
    priv = priv.replace(from, to);
  }
  let pub, prv;
  try { pub = JSON.parse(publicText); prv = JSON.parse(priv); } catch { return false; }
  if (allow.$top) return JSON.stringify(canonical(withoutFields(pub, allow.$top))) === JSON.stringify(canonical(withoutFields(prv, allow.$top)));
  const a = new Map(), b = new Map(), dupes = [];
  collectById(pub, a, rel, dupes); collectById(prv, b, rel, dupes);
  if (dupes.length || a.size !== b.size) return false;
  for (const [id, x] of a) {
    const y = b.get(id);
    if (!y) return false;
    const f = Object.hasOwn(allow, id) ? allow[id] : [];
    if (JSON.stringify(canonical(withoutFields(x, f))) !== JSON.stringify(canonical(withoutFields(y, f)))) return false;
  }
  return true;
}

/** True when the text is JSON whose ids are all unique: the shape a rule file must have before it is copied. */
export function validRuleFile(text) {
  try {
    const dupes = [];
    collectById(JSON.parse(text), new Map(), "", dupes);
    return dupes.length === 0;
  } catch { return false; }
}
