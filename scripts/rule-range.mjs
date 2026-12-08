/**
 * Rule count and KT001–KT0xx labels come from packages/core/rules/*.json.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readRules } from "./rule-files.mjs";

export const RANGE_DOC_FILES = ["README.md", "README.en.md", "prompts/README.md"];

const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "artifacts", "coverage"]);

export function ruleRangeFromRules(rules) {
  const sorted = [...rules].filter((rule) => rule?.id).sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const first = sorted[0]?.id ?? "KT000";
  const last = sorted.at(-1)?.id ?? "KT000";
  return {
    count: sorted.length,
    first,
    last,
    label: `${first}–${last}`,
    badge: `rules-${sorted.length}`,
  };
}

export function currentRuleRange(dir) {
  return ruleRangeFromRules(readRules(dir));
}

export function applyGeneratedRanges(text, range) {
  return text
    .replace(/badge\/rules-\d+/g, `badge/${range.badge}`)
    .replace(/KT\d{3}–KT\d{3}/g, range.label)
    .replace(/\d+ data-driven rules/g, `${range.count} data-driven rules`);
}

const BADGE_RE = /badge\/rules-(\d+)/g;
const RANGE_RE = /KT\d{3}–KT\d{3}/g;
const DATA_DRIVEN_RE = /(\d+) data-driven rules/g;

export function rangeDriftInText(rel, text, range) {
  const hits = [];
  for (const match of text.matchAll(BADGE_RE)) {
    if (Number(match[1]) !== range.count) {
      hits.push(`${rel}: badge ${match[0]} (expected ${range.badge})`);
    }
  }
  for (const match of text.matchAll(RANGE_RE)) {
    if (match[0] !== range.label) {
      hits.push(`${rel}: range ${match[0]} (expected ${range.label})`);
    }
  }
  for (const match of text.matchAll(DATA_DRIVEN_RE)) {
    if (Number(match[1]) !== range.count) {
      hits.push(`${rel}: ${match[0]} (expected ${range.count} data-driven rules)`);
    }
  }
  return hits;
}

function collectFiles(base) {
  const files = [];
  function walk(dir) {
    for (const name of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(name.name)) continue;
      const full = join(dir, name.name);
      if (name.isDirectory()) {
        if (name.name === "test" || name.name === "e2e") continue;
        walk(full);
        continue;
      }
      if (/\.(test|spec)\.(ts|js|mjs)$/.test(name.name)) continue;
      if (/\.(md|html|ts|mjs|yml)$/.test(name.name)) files.push(full);
    }
  }
  walk(base);
  return files;
}

export function driftAgainstRange(root, range) {
  const hits = [];
  for (const file of collectFiles(root)) {
    const rel = file.slice(root.length + 1);
    hits.push(...rangeDriftInText(rel, readFileSync(file, "utf8"), range));
  }
  return hits;
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const range = currentRuleRange();
  const drift = driftAgainstRange(root, range);
  if (drift.length) {
    console.error(drift.join("\n"));
    process.exit(1);
  }
  console.log(`rule range ok ${range.label} (${range.count})`);
}
