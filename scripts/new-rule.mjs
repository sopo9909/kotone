#!/usr/bin/env node
/**
 * Scaffold the next KT rule JSON from packages/core/rules/_template.json.
 * Usage: npm run new-rule -- --name short-english-slug
 *        node scripts/new-rule.mjs --name geu-ttem --id KT039
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function parseArgs(argv = process.argv.slice(2)) {
  const out = { name: "", id: "", rulesDir: "", dryRun: false, force: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") out.dryRun = true;
    else if (arg === "--force") out.force = true;
    else if (arg === "--name") out.name = String(argv[++i] ?? "");
    else if (arg === "--id") out.id = String(argv[++i] ?? "");
    else if (arg === "--rules-dir") out.rulesDir = String(argv[++i] ?? "");
    else if (arg === "--help" || arg === "-h") out.help = true;
    else if (!arg.startsWith("-") && !out.name) out.name = arg;
  }
  return out;
}

export function nextRuleId(existingNames) {
  let max = 0;
  for (const name of existingNames) {
    const match = /^KT(\d{3})-/.exec(name);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `KT${String(max + 1).padStart(3, "0")}`;
}

export function slugName(name) {
  const slug = String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) throw new Error("--name 은 영문 소문자·숫자·하이픈 slug 가 필요합니다. 예: --name wihan-overuse");
  return slug;
}

export function fillTemplate(template, id, name) {
  const json = JSON.parse(template);
  json.id = id;
  json.name = name;
  json.description = json.description.replace(/규칙을 한 줄로 설명합니다\./, `${id} 규칙을 한 줄로 설명합니다.`);
  return `${JSON.stringify(json, null, 2)}\n`;
}

export function scaffoldRule(options) {
  const rulesDir = options.rulesDir || join(root, "packages/core/rules");
  const names = readdirSync(rulesDir);
  const id = options.id || nextRuleId(names);
  if (!/^KT\d{3}$/.test(id)) throw new Error(`규칙 id 형식이 아닙니다: ${id}`);
  const name = slugName(options.name || "new-rule");
  const filename = `${id}-${name}.json`;
  if (names.some((item) => item.startsWith(`${id}-`)) && !options.force) {
    throw new Error(`${id} 가 이미 있습니다. 다른 id 를 쓰거나 --force 를 붙이세요.`);
  }
  const templatePath = join(rulesDir, "_template.json");
  const body = fillTemplate(readFileSync(templatePath, "utf8"), id, name);
  const path = join(rulesDir, filename);
  if (!options.dryRun) {
    mkdirSync(rulesDir, { recursive: true });
    writeFileSync(path, body, "utf8");
  }
  return { id, name, filename, path, body };
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  const args = parseArgs();
  if (args.help || !args.name) {
    console.log(`Usage: npm run new-rule -- --name short-slug [--id KT039]
다음: JSON 의 hit/miss 를 채우고 npm run rules:sync && npm run prompts:sync && npm test`);
    process.exit(args.help ? 0 : 2);
  }
  try {
    const result = scaffoldRule(args);
    console.log(`wrote ${result.filename}`);
    console.log("다음: hit/miss·거짓 양성을 채운 뒤 npm run rules:sync && npm run prompts:sync && npm test");
    console.log("사람 글 코퍼스가 있으면 npm run measure -- <folder> 로 오탐률을 확인하세요.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
