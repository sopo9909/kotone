#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BANNED_PHRASES, BANNED_SKIP_NAMES, findBanned } from "./banned-phrases.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function collectRepoFiles(base = root) {
  const files = [];
  function walk(dir) {
    for (const name of readdirSync(dir, { withFileTypes: true })) {
      if (name.name === "node_modules" || name.name === "dist" || name.name === ".git") continue;
      if (BANNED_SKIP_NAMES.has(name.name)) continue;
      const full = join(dir, name.name);
      if (name.isDirectory()) walk(full);
      else if (/\.(md|ts|json|yml|html|css|mjs)$/.test(name.name)) files.push(full);
    }
  }
  walk(base);
  return files;
}

export function scanRepo(base = root) {
  const failures = [];
  for (const file of collectRepoFiles(base)) {
    const text = readFileSync(file, "utf8");
    for (const id of findBanned(text)) {
      const item = BANNED_PHRASES.find((entry) => entry.id === id);
      failures.push(`${file} matches ${item?.id ?? id}`);
    }
  }
  return failures;
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (runningDirect) {
  const failures = scanRepo();
  const rules = readdirSync(join(root, "packages/core/rules")).filter((name) => /^KT\d{3}-.+\.json$/.test(name));
  if (rules.length < 30) failures.push(`expected >= 30 rules, got ${rules.length}`);
  if (failures.length) {
    console.error(failures.join("\n"));
    process.exit(1);
  }
  console.log(`repo check ok (${rules.length} rules, ${collectRepoFiles().length} files scanned)`);
}
