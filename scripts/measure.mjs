#!/usr/bin/env node
/**
 * 코퍼스 폴더를 읽어 100자당 건수와 오탐 있는 사람 글 편수를 마크다운 표로 출력합니다.
 * 분류: ai/·human/ 하위 폴더를 우선하고, 없으면 파일명 접두사 A·H(예: A01.txt, H03.txt).
 * 길이는 JavaScript text.trim().length(UTF-16 코드 유닛)입니다.
 *
 *   npm run build -w @kotone/core
 *   npm run measure -- /path/to/corpus
 *   npm run measure -- /path/to/corpus --commit 8b32d43 --date 2026-12-09
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const TEXT_EXT = new Set([".txt", ".md", ".html", ".htm"]);
export const UNSPLIT_WARNING =
  "AI/사람 구분이 없습니다. ai/·human/ 하위 폴더나 파일명 접두사 A·H(예: A01.txt, H03.txt)를 쓰세요. 전체만 출력합니다.";

export function charCount(text) {
  return text.trim().length;
}

export function perHundred(findings, chars) {
  if (!chars) return "0.00";
  return ((findings / chars) * 100).toFixed(2);
}

export function emptyGroup() {
  return {
    docs: 0,
    chars: 0,
    defaultFindings: 0,
    defaultDocsWith: 0,
    formalFindings: 0,
    formalDocsWith: 0,
    formalNonInfo: 0,
  };
}

export function addDoc(group, chars, defaultCount, formalCount, formalNonInfoCount) {
  group.docs += 1;
  group.chars += chars;
  group.defaultFindings += defaultCount;
  if (defaultCount > 0) group.defaultDocsWith += 1;
  group.formalFindings += formalCount;
  if (formalCount > 0) group.formalDocsWith += 1;
  group.formalNonInfo += formalNonInfoCount;
}

export function formatAccuracyTable({ ai, human, commit, date, split = true }) {
  const lines = ["| | |", "| --- | --- |"];
  if (split) {
    lines.push(`| 규모 | ${ai.docs + human.docs}편 (AI ${ai.docs}, 사람 ${human.docs}) |`);
    lines.push(`| 기본 · AI | 100자당 ${perHundred(ai.defaultFindings, ai.chars)}건 |`);
    lines.push(`| 기본 · 사람 | 100자당 ${perHundred(human.defaultFindings, human.chars)}건 |`);
    lines.push(`| 기본 · 오탐 있는 사람 글 | ${human.defaultDocsWith}/${human.docs} |`);
    lines.push(`| \`--style formal\` · AI | 100자당 ${perHundred(ai.formalFindings, ai.chars)}건 |`);
    lines.push(`| \`--style formal\` · 사람 | 100자당 ${perHundred(human.formalFindings, human.chars)}건 |`);
    lines.push(`| \`--style formal\` · 오탐 있는 사람 글 | ${human.formalDocsWith}/${human.docs} |`);
    lines.push(`| formal info 제외 · AI | 100자당 ${perHundred(ai.formalNonInfo, ai.chars)}건 |`);
    lines.push(`| formal info 제외 · 사람 | 100자당 ${perHundred(human.formalNonInfo, human.chars)}건 |`);
  } else {
    const all = ai;
    lines.push(`| 규모 | ${all.docs}편 |`);
    lines.push(`| 기본 · 전체 | 100자당 ${perHundred(all.defaultFindings, all.chars)}건 |`);
    lines.push(`| 기본 · 표시된 문서 | ${all.defaultDocsWith}/${all.docs} |`);
    lines.push(`| \`--style formal\` · 전체 | 100자당 ${perHundred(all.formalFindings, all.chars)}건 |`);
    lines.push(`| \`--style formal\` · 표시된 문서 | ${all.formalDocsWith}/${all.docs} |`);
    lines.push(`| formal info 제외 · 전체 | 100자당 ${perHundred(all.formalNonInfo, all.chars)}건 |`);
  }
  lines.push(`| 측정 커밋 | \`${commit}\` |`);
  lines.push(`| 측정 날짜 | ${date} |`);
  return `${lines.join("\n")}\n`;
}

export function listTextFiles(dir) {
  const out = [];
  const walk = (current) => {
    for (const name of readdirSync(current)) {
      if (name.startsWith(".")) continue;
      const full = join(current, name);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        if (name === "node_modules" || name === "dist") continue;
        walk(full);
        continue;
      }
      if (TEXT_EXT.has(extname(name).toLowerCase())) out.push(full);
    }
  };
  walk(dir);
  return out.sort();
}

export function topLevelTextFiles(dir) {
  return readdirSync(dir)
    .filter((name) => {
      if (name.startsWith(".")) return false;
      if (!TEXT_EXT.has(extname(name).toLowerCase())) return false;
      return statSync(join(dir, name)).isFile();
    })
    .map((name) => join(dir, name))
    .sort();
}

export function isAiPrefix(filename) {
  return /^A\d/i.test(basename(filename));
}

export function isHumanPrefix(filename) {
  return /^H\d/i.test(basename(filename));
}

export function detectGroups(folder) {
  const entries = readdirSync(folder, { withFileTypes: true });
  const aiDir = entries.find((entry) => entry.isDirectory() && /^ai$/i.test(entry.name));
  const humanDir = entries.find((entry) => entry.isDirectory() && /^human$/i.test(entry.name));
  if (aiDir && humanDir) {
    return {
      mode: "folders",
      aiFiles: listTextFiles(join(folder, aiDir.name)),
      humanFiles: listTextFiles(join(folder, humanDir.name)),
    };
  }
  const flat = topLevelTextFiles(folder);
  const aiFiles = flat.filter((file) => isAiPrefix(file));
  const humanFiles = flat.filter((file) => isHumanPrefix(file));
  if (aiFiles.length > 0 && humanFiles.length > 0) {
    return { mode: "prefix", aiFiles, humanFiles };
  }
  return { mode: "all", aiFiles: listTextFiles(folder), humanFiles: [] };
}

export function measureFiles(files, lintFn, findingsAtOrAboveFn) {
  const group = emptyGroup();
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const defaultResult = lintFn(text);
    const formalResult = lintFn(text, { style: "formal" });
    const nonInfo = findingsAtOrAboveFn(formalResult.findings, "warning").length;
    addDoc(
      group,
      charCount(text),
      defaultResult.findings.length,
      formalResult.findings.length,
      nonInfo,
    );
  }
  return group;
}

export function gitShortHead(cwd = root) {
  try {
    return execFileSync("git", ["rev-parse", "--short=7", "HEAD"], {
      cwd,
      encoding: "utf8",
    }).trim();
  } catch {
    return "unknown";
  }
}

export function todayStamp(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseArgs(argv) {
  const options = { folder: "", commit: "", date: "", help: false };
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--commit") {
      options.commit = argv[i + 1] ?? "";
      i += 1;
    } else if (arg === "--date") {
      options.date = argv[i + 1] ?? "";
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (!arg.startsWith("-")) {
      rest.push(arg);
    }
  }
  options.folder = rest[0] ?? "";
  return options;
}

export function measureFolder(folder, options, deps) {
  const groups = detectGroups(folder);
  const ai = measureFiles(groups.aiFiles, deps.lint, deps.findingsAtOrAbove);
  const split = groups.mode !== "all";
  const human = split
    ? measureFiles(groups.humanFiles, deps.lint, deps.findingsAtOrAbove)
    : emptyGroup();
  return {
    table: formatAccuracyTable({
      ai,
      human,
      commit: options.commit,
      date: options.date,
      split,
    }),
    warning: split ? undefined : UNSPLIT_WARNING,
    mode: groups.mode,
  };
}

const HELP = `Usage: npm run measure -- <folder> [--commit SHA] [--date YYYY-MM-DD]

Print a markdown accuracy table (findings per 100 trimmed characters, human docs with findings).
Split with ai/ and human/ subfolders, or flat A01.txt / H03.txt prefixes.
The unpublished tester corpus is not in this repo; this script is for the next measurement.
`;

async function main(argv) {
  const options = parseArgs(argv);
  if (options.help || !options.folder) {
    process.stderr.write(HELP);
    process.exit(options.help ? 0 : 2);
  }
  const coreUrl = pathToFileURL(join(root, "packages/core/dist/index.js")).href;
  let lint;
  let findingsAtOrAbove;
  try {
    ({ lint, findingsAtOrAbove } = await import(coreUrl));
  } catch {
    process.stderr.write("build @kotone/core first: npm run build -w @kotone/core\n");
    process.exit(1);
  }
  const result = measureFolder(
    options.folder,
    {
      commit: options.commit || gitShortHead(root),
      date: options.date || todayStamp(),
    },
    { lint, findingsAtOrAbove },
  );
  if (result.warning) process.stderr.write(`warning: ${result.warning}\n`);
  process.stdout.write(result.table);
  process.stdout.write(
    "\n코퍼스가 비공개면 이 저장소에서 숫자를 재현할 수 없습니다. README 표는 측정 커밋·날짜와 함께 붙이세요.\n",
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main(process.argv.slice(2));
}
