#!/usr/bin/env node
/**
 * Run CONTRIBUTING.md code blocks in order on a clean checkout, then
 * scaffold a throwaway rule, prove the engine flags it, run test/lint/mcp:smoke,
 * and delete the probe files.
 *
 *   node scripts/contributing-check.mjs
 *   node scripts/contributing-check.mjs --extract-only
 */
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { overlappingRuleIds } from "./rule-overlap.mjs";
import { readRules } from "./rule-files.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const extractOnly = process.argv.includes("--extract-only");

export function extractFencedCommands(md) {
  const blocks = [];
  const re = /```(?:bash|sh)\n([\s\S]*?)```/g;
  let match;
  while ((match = re.exec(md))) {
    const lines = match[1]
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line.trim() && !line.trim().startsWith("#"));
    if (lines.length) blocks.push(lines);
  }
  return blocks;
}

export function runnableSetupLines(lines) {
  return lines.filter((line) => !/^git clone\b/.test(line) && !/^cd kotone$/.test(line));
}

export function assertBuildBeforeLint(lines) {
  const build = lines.findIndex((line) => /^npm run build\b/.test(line));
  const lint = lines.findIndex((line) => /^npm run lint\b/.test(line));
  if (build === -1 || lint === -1) {
    throw new Error("CONTRIBUTING setup must include npm run build and npm run lint");
  }
  if (build > lint) {
    throw new Error("npm run build must come before npm run lint (typecheck needs @kotone/core dist)");
  }
}

export function commandLists(md) {
  return extractFencedCommands(md).map((block) => runnableSetupLines(block));
}

export function assertKoreanEnglishCommandsMatch(koMd, enMd) {
  const ko = commandLists(koMd);
  const en = commandLists(enMd);
  if (ko.length !== en.length) {
    throw new Error(`CONTRIBUTING bash block count differs: ko ${ko.length} vs en ${en.length}`);
  }
  for (let i = 0; i < ko.length; i += 1) {
    if (JSON.stringify(ko[i]) !== JSON.stringify(en[i])) {
      throw new Error(
        `CONTRIBUTING bash block ${i + 1} commands differ:\nko: ${ko[i].join(" && ")}\nen: ${en[i].join(" && ")}`,
      );
    }
  }
}

export function fillProbeRule(path, nonce = "콜로폰위젯") {
  const json = JSON.parse(readFileSync(path, "utf8"));
  json.description = `${nonce} 검사용 임시 규칙`;
  json.reason = "기여 문서 CI가 스캐폴드한 JSON이 엔진에 바로 들어가는지 확인합니다.";
  json.suggestions = [`${nonce}만 남긴다`, "다른 말로 바꾼다"];
  json.matcher = { type: "regex", pattern: nonce, flags: "g" };
  json.examples = {
    hit: [`${nonce}을 실행했다.`, `오늘은 ${nonce}이다.`],
    miss: ["위젯만 돌렸다.", "자연스러운 한국어 문장입니다."],
  };
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`, "utf8");
  return { id: json.id, nonce };
}

function runLine(line) {
  execSync(line, { cwd: root, stdio: "inherit", env: process.env });
}

async function main() {
  const md = readFileSync(join(root, "CONTRIBUTING.md"), "utf8");
  const en = readFileSync(join(root, "CONTRIBUTING.en.md"), "utf8");
  const blocks = extractFencedCommands(md);
  const enBlocks = extractFencedCommands(en);
  if (blocks.length < 3) throw new Error(`expected >= 3 bash blocks in CONTRIBUTING.md, got ${blocks.length}`);
  const setup = runnableSetupLines(blocks[0]);
  assertBuildBeforeLint(setup);
  assertBuildBeforeLint(runnableSetupLines(enBlocks[0] ?? []));
  assertKoreanEnglishCommandsMatch(md, en);
  const newRuleLine = blocks[1].find((line) => line.includes("new-rule"));
  if (!newRuleLine) throw new Error("second CONTRIBUTING bash block must call npm run new-rule");
  const syncLines = blocks[2];
  if (
    !syncLines.some((line) => line.includes("rules:sync")) ||
    !syncLines.some((line) => line === "npm test") ||
    !syncLines.some((line) => line.includes("mcp:smoke"))
  ) {
    throw new Error("third CONTRIBUTING bash block must run rules:sync, npm test, and mcp:smoke");
  }
  if (extractOnly) {
    console.log(`contributing extract ok (${blocks.length} blocks, setup: ${setup.join(" && ")})`);
    return;
  }

  for (const line of setup) runLine(line);

  runLine(newRuleLine);
  const created = /\s--name\s+(\S+)/.exec(newRuleLine)?.[1];
  if (!created) throw new Error(`could not parse --name from ${newRuleLine}`);
  const rulesDir = join(root, "packages/core/rules");
  const filename = readdirSync(rulesDir).find((name) => name.endsWith(`-${created}.json`));
  if (!filename) throw new Error(`scaffold did not write *-${created}.json`);
  const probePath = join(rulesDir, filename);
  try {
    const probe = fillProbeRule(probePath);
    const overlap = overlappingRuleIds(JSON.parse(readFileSync(probePath, "utf8")), readRules(rulesDir));
    if (overlap.length) throw new Error(`probe overlaps ${overlap.join(", ")}`);

    const distUrl = pathToFileURL(join(root, "packages/core/dist/index.js")).href;
    const { lint } = await import(distUrl);
    const flagged = lint(`${probe.nonce}을 실행했다.`).findings.some((finding) => finding.ruleId === probe.id);
    if (!flagged) {
      throw new Error(`engine did not flag ${probe.nonce} as ${probe.id} after JSON-only fill`);
    }
    console.log(`engine flagged ${probe.id} from JSON without catalog edit`);

    for (const line of syncLines) runLine(line);
    runLine("npm run lint");
  } finally {
    if (existsSync(probePath)) unlinkSync(probePath);
    runLine("npm run rules:sync");
    runLine("npm run prompts:sync");
  }
  console.log("contributing check ok — probe discarded");
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
