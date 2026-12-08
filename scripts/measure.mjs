#!/usr/bin/env node
/**
 * 코퍼스 폴더를 읽어 100자당 건수와 표시된 문서 수를 마크다운 표로 출력합니다.
 * 생성/사람(또는 generated/human) 하위 폴더가 있으면 나눠 잽니다.
 *
 *   npm run build -w @kotone/core
 *   npm run measure -- /path/to/corpus
 *   npm run measure -- /path/to/corpus --commit 5796567 --date 2026-12-09
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const TEXT_EXT = new Set([".txt", ".md", ".html", ".htm"]);

export function perHundred(findings, chars) {
  if (!chars) return "0.00";
  return ((findings / chars) * 100).toFixed(2);
}

export function emptyGroup() {
  return { docs: 0, chars: 0, findings: 0, docsWithFindings: 0, formalNonInfo: 0 };
}

export function addDoc(group, chars, findingCount, formalNonInfoCount) {
  group.docs += 1;
  group.chars += chars;
  group.findings += findingCount;
  if (findingCount > 0) group.docsWithFindings += 1;
  group.formalNonInfo += formalNonInfoCount;
}

export function formatAccuracyTable({ generated, human, commit, date, split = true }) {
  const lines = ["| | |", "| --- | --- |"];
  if (split) {
    const totalDocs = generated.docs + human.docs;
    lines.push(`| 규모 | ${totalDocs}편 (생성 글 ${generated.docs}, 사람 글 ${human.docs}) |`);
    lines.push(`| 생성 글 | 100자당 ${perHundred(generated.findings, generated.chars)}건 |`);
    lines.push(`| 사람 글 | 100자당 ${perHundred(human.findings, human.chars)}건 |`);
    lines.push(`| 사람 글 중 1건 이상 | ${human.docsWithFindings}/${human.docs} |`);
    lines.push(`| \`--style formal\`에서 info 제외 | 사람 글 ${human.formalNonInfo}건 |`);
  } else {
    const all = generated;
    lines.push(`| 규모 | ${all.docs}편 |`);
    lines.push(`| 전체 | 100자당 ${perHundred(all.findings, all.chars)}건 |`);
    lines.push(`| 표시된 문서 | ${all.docsWithFindings}/${all.docs} |`);
    lines.push(`| \`--style formal\`에서 info 제외 | ${all.formalNonInfo}건 |`);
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

export function detectGroups(folder) {
  const entries = readdirSync(folder, { withFileTypes: true });
  const generated = entries.find((entry) => entry.isDirectory() && /^(생성|generated)$/i.test(entry.name));
  const human = entries.find((entry) => entry.isDirectory() && /^(사람|human)$/i.test(entry.name));
  if (generated && human) {
    return {
      split: true,
      generated: join(folder, generated.name),
      human: join(folder, human.name),
    };
  }
  return { split: false, generated: folder, human: null };
}

export function measureFiles(files, lintFn, findingsAtOrAboveFn) {
  const group = emptyGroup();
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const defaultResult = lintFn(text);
    const formalResult = lintFn(text, { style: "formal" });
    const nonInfo = findingsAtOrAboveFn(formalResult.findings, "warning").length;
    addDoc(group, text.length, defaultResult.findings.length, nonInfo);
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
  const generated = measureFiles(listTextFiles(groups.generated), deps.lint, deps.findingsAtOrAbove);
  const human = groups.split
    ? measureFiles(listTextFiles(groups.human), deps.lint, deps.findingsAtOrAbove)
    : emptyGroup();
  return formatAccuracyTable({
    generated,
    human,
    commit: options.commit,
    date: options.date,
    split: groups.split,
  });
}

const HELP = `Usage: npm run measure -- <folder> [--commit SHA] [--date YYYY-MM-DD]

Print a markdown accuracy table (findings per 100 characters, docs with findings).
If <folder> has 생성/generated and 사람/human subfolders, they are scored separately.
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
  const table = measureFolder(
    options.folder,
    {
      commit: options.commit || gitShortHead(root),
      date: options.date || todayStamp(),
    },
    { lint, findingsAtOrAbove },
  );
  process.stdout.write(table);
  process.stdout.write(
    "\n코퍼스가 비공개면 이 저장소에서 숫자를 재현할 수 없습니다. README 표는 측정 커밋·날짜와 함께 붙이세요.\n",
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main(process.argv.slice(2));
}
