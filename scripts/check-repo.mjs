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

export function extractCodeSpans(text) {
  const spans = [];
  const covered = [];
  const fenced = /```[\w-]*\n([\s\S]*?)```/g;
  let match;
  while ((match = fenced.exec(text))) {
    spans.push(match[1]);
    covered.push([match.index, match.index + match[0].length]);
  }
  const inline = /`([^`\n]+)`/g;
  while ((match = inline.exec(text))) {
    const start = match.index;
    if (covered.some(([from, to]) => start >= from && start < to)) continue;
    spans.push(match[1]);
  }
  return spans;
}

/** True when a code span is copy-pasteable unscoped `npx` + this repo's bin name. */
export function spanHasBareNpxKotone(span) {
  for (const rawLine of String(span).split(/\n/)) {
    const line = rawLine.trim();
    let idx = 0;
    while ((idx = line.indexOf("npx", idx)) !== -1) {
      if (idx > 0 && !/[\s;|&]/.test(line[idx - 1])) {
        idx += 3;
        continue;
      }
      if (line[idx + 3] && !/[\s;|&]/.test(line[idx + 3])) {
        idx += 3;
        continue;
      }
      const tokens = line
        .slice(idx + 3)
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (tokens.includes("--no") || tokens.includes("--no-install")) {
        idx += 3;
        continue;
      }
      const pkg = tokens.find((token) => !token.startsWith("-"));
      if (pkg === "kotone" || (pkg && /^kotone@/.test(pkg))) return true;
      idx += 3;
    }
  }
  return false;
}

export function findBareNpxKotone(text) {
  return extractCodeSpans(text).filter((span) => spanHasBareNpxKotone(span));
}

const NPX_DOC_EXT = /\.(md|yml|html)$/;

export function scanRepo(base = root) {
  const failures = [];
  for (const file of collectRepoFiles(base)) {
    const text = readFileSync(file, "utf8");
    for (const id of findBanned(text)) {
      const item = BANNED_PHRASES.find((entry) => entry.id === id);
      failures.push(`${file} matches ${item?.id ?? id}`);
    }
    if (NPX_DOC_EXT.test(file)) {
      for (const span of findBareNpxKotone(text)) {
        failures.push(
          `${file} copy-pasteable unscoped npx + bin (use npx --no -- <bin> after a local tarball, or npx -y kotone-cli / kotone-mcp): ${span.trim().slice(0, 80)}`,
        );
      }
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
