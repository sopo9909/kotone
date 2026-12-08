#!/usr/bin/env node
/**
 * Generates packages/core/src/catalog.ts from packages/core/rules/*.json.
 * JSON files are the source of truth. Do not edit catalog.ts by hand.
 *
 *   node scripts/write-rules.mjs
 *   node scripts/write-rules.mjs --check
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogRules } from "./rule-files.mjs";
import { overlapReport } from "./rule-overlap.mjs";
import { assertMatchersAreSafe } from "./redos.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = join(root, "packages/core/src/catalog.ts");

export function renderCatalog(rules = catalogRules()) {
  return `/* generated from packages/core/rules/*.json by scripts/write-rules.mjs — do not edit */
import type { RuleSource } from "./types.js";

export const ruleSources: RuleSource[] = ${JSON.stringify(rules, null, 2)};
`;
}

export function syncCatalog({ check = false } = {}) {
  const rules = catalogRules();
  if (rules.length < 30) {
    throw new Error(`expected >= 30 rules, got ${rules.length}`);
  }
  const overlap = overlapReport(rules);
  if (overlap.unexpected.length || overlap.stale.length) {
    const parts = [];
    if (overlap.unexpected.length) parts.push(`new overlap ${overlap.unexpected.join(", ")}`);
    if (overlap.stale.length) parts.push(`stale allowlist ${overlap.stale.join(", ")}`);
    throw new Error(`rule overlap check failed: ${parts.join("; ")}`);
  }
  assertMatchersAreSafe(rules, { timeoutMs: 400, size: 20_000 });
  const next = renderCatalog(rules);
  if (check) {
    let prev = "";
    try {
      prev = readFileSync(catalogPath, "utf8");
    } catch {
      prev = "";
    }
    if (prev !== next) {
      console.error("out of date: packages/core/src/catalog.ts (run npm run rules:sync)");
      process.exitCode = 1;
      return { ok: false, count: rules.length };
    }
    console.log(`catalog up to date (${rules.length} rules)`);
    return { ok: true, count: rules.length };
  }
  writeFileSync(catalogPath, next, "utf8");
  console.log(`wrote catalog.ts from ${rules.length} JSON rules`);
  return { ok: true, count: rules.length };
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  try {
    syncCatalog({ check: process.argv.includes("--check") });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
