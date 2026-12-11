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

/**
 * Collect overlap, ReDoS, count, and optional catalog-stale errors so one
 * failure cannot hide another (overlap must not skip ReDoS).
 */
export function collectSyncProblems(rules = catalogRules(), { catalogText } = {}) {
  const problems = [];
  if (rules.length < 45) {
    problems.push(`expected >= 45 rules, got ${rules.length}`);
  }
  const overlap = overlapReport(rules);
  if (overlap.unexpected.length) {
    problems.push(`new overlap ${overlap.unexpected.join(", ")}`);
  }
  if (overlap.stale.length) {
    problems.push(`stale allowlist ${overlap.stale.join(", ")}`);
  }
  try {
    assertMatchersAreSafe(rules, { timeoutMs: 400, size: 20_000 });
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
  if (catalogText !== undefined) {
    const next = renderCatalog(rules);
    if (catalogText !== next) {
      problems.push("out of date: packages/core/src/catalog.ts (run npm run rules:sync)");
    }
  }
  return problems;
}

export function syncCatalog({ check = false } = {}) {
  const rules = catalogRules();
  let catalogText;
  if (check) {
    try {
      catalogText = readFileSync(catalogPath, "utf8");
    } catch {
      catalogText = "";
    }
  }
  const problems = collectSyncProblems(rules, { catalogText });
  if (problems.length) {
    throw new Error(problems.join("\n"));
  }
  const next = renderCatalog(rules);
  if (check) {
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
