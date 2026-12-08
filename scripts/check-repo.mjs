#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BANNED_PHRASES } from "./banned-phrases.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skipNames = new Set(["check-repo.mjs", "banned-phrases.mjs"]);

const files = [];
function walk(dir) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (name.name === "node_modules" || name.name === "dist" || name.name === ".git") continue;
    if (skipNames.has(name.name)) continue;
    const full = join(dir, name.name);
    if (name.isDirectory()) walk(full);
    else if (/\.(md|ts|json|yml|html|css|mjs)$/.test(name.name)) files.push(full);
  }
}
walk(root);

const failures = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const re of BANNED_PHRASES) {
    if (re.test(text)) failures.push(`${file} matches ${re}`);
  }
}

const rules = readdirSync(join(root, "packages/core/rules")).filter((name) => /^KT\d{3}-.+\.json$/.test(name));
if (rules.length < 30) failures.push(`expected >= 30 rules, got ${rules.length}`);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`repo check ok (${rules.length} rules, ${files.length} files scanned)`);
