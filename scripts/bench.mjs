#!/usr/bin/env node
/**
 * Measure lint / --fix time and memory on Korean corpora.
 *
 *   npm run bench
 *   npm run bench -- --ci
 */
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ci = process.argv.includes("--ci");

export function corpusUnit() {
  return [
    "결론적으로 이것은 다양한 측면에서 핵심적인 역할을 한다고 할 수 있습니다.",
    "교육에 있어서 신뢰가 중요하다. 신청하는 것이 가능하다. 기록이 되어지는 경우가 있습니다.",
    "```",
    "코드 블록 안의 되어지는 것과 에 대해는 무시합니다.",
    "```",
    "",
    "| 구분 | 내용 |",
    "| --- | --- |",
    "| 되어지는 | 되는 |",
    "",
    `${"가".repeat(120)}되어지는 한 줄입니다.`,
    "위원회에 의하여 결정되었다. 데이터를 기반으로 분석을 수행합니다.",
    "그녀는 연구원이다. 다양한 분야에서 핵심적인 역할을 한다.",
    "다음과 같은 이유로 본 문서는 살펴보겠습니다.",
    "",
  ].join("\n");
}

export function scaleCorpus(targetBytes) {
  const unit = corpusUnit();
  const unitBytes = Buffer.byteLength(unit, "utf8");
  const times = Math.max(1, Math.ceil(targetBytes / unitBytes) + 1);
  const text = unit.repeat(times);
  let buf = Buffer.from(text, "utf8").subarray(0, targetBytes);
  while (buf.length && (buf[buf.length - 1] & 0xc0) === 0x80) {
    buf = buf.subarray(0, buf.length - 1);
  }
  if (buf.length && buf[buf.length - 1] >= 0x80) {
    buf = buf.subarray(0, buf.length - 1);
  }
  return buf.toString("utf8");
}

function heapMb() {
  return process.memoryUsage().heapUsed / (1024 * 1024);
}

export function measureOnce(lint, applyFixes, text) {
  const before = heapMb();
  const t0 = performance.now();
  const result = lint(text);
  const lintMs = performance.now() - t0;
  const t1 = performance.now();
  const fixed = applyFixes(text, result.findings);
  const fixMs = performance.now() - t1;
  const after = heapMb();
  return {
    bytes: Buffer.byteLength(text, "utf8"),
    chars: text.length,
    findings: result.stats.total,
    lintMs,
    fixMs,
    heapMb: Math.max(after, before),
    applied: fixed.applied,
  };
}

const FULL_SIZES = [
  { label: "1KB", bytes: 1024 },
  { label: "100KB", bytes: 100 * 1024 },
  { label: "1MB", bytes: 1024 * 1024 },
  { label: "10MB", bytes: 10 * 1024 * 1024 },
];

const CI_SIZES = [
  { label: "8KB", bytes: 8 * 1024, lintMaxMs: 2_000 },
  { label: "64KB", bytes: 64 * 1024, lintMaxMs: 8_000 },
  { label: "256KB", bytes: 256 * 1024, lintMaxMs: 20_000 },
  { label: "1MB", bytes: 1024 * 1024, lintMaxMs: 30_000 },
];

function formatRow(row) {
  return `${row.label.padEnd(6)}  ${String(row.bytes).padStart(9)}B  lint ${row.lintMs.toFixed(1).padStart(8)}ms  fix ${row.fixMs.toFixed(1).padStart(8)}ms  heap ${row.heapMb.toFixed(1).padStart(6)}MB  ${row.findings}건`;
}

function assertScale(small, large, maxTimeOverBytes) {
  if (!small || !large) return;
  const byteRatio = large.bytes / small.bytes;
  const timeRatio = large.lintMs / Math.max(small.lintMs, 1);
  if (timeRatio > byteRatio * maxTimeOverBytes) {
    throw new Error(
      `${small.label}→${large.label} lint ${timeRatio.toFixed(1)}x vs bytes ${byteRatio.toFixed(1)}x (limit ${maxTimeOverBytes}× bytes, e.g. 4× size ≤ 8× time)`,
    );
  }
}

async function loadEngine() {
  const dist = join(root, "packages/core/dist/index.js");
  if (!existsSync(dist)) {
    throw new Error("packages/core/dist/index.js 가 없습니다. 먼저 npm run build 를 실행하세요.");
  }
  return import(pathToFileURL(dist).href);
}

async function main() {
  const { lint, applyFixes } = await loadEngine();
  const sizes = ci ? CI_SIZES : FULL_SIZES;
  const rows = [];
  for (const size of sizes) {
    const text = scaleCorpus(size.bytes);
    measureOnce(lint, applyFixes, text.slice(0, 200));
    const row = { label: size.label, ...measureOnce(lint, applyFixes, text) };
    rows.push(row);
    console.log(formatRow(row));
    if (ci && size.lintMaxMs && row.lintMs > size.lintMaxMs) {
      throw new Error(`${size.label} lint ${row.lintMs.toFixed(1)}ms exceeded ${size.lintMaxMs}ms`);
    }
  }
  if (ci && rows.length >= 2) {
    const byLabel = Object.fromEntries(rows.map((row) => [row.label, row]));
    assertScale(byLabel["64KB"], byLabel["256KB"], 2);
    assertScale(byLabel["256KB"], byLabel["1MB"], 2);
  }
  if (!ci) {
    const env = `${process.platform} ${process.arch} Node ${process.version}`;
    let commit = "unknown";
    try {
      commit = execSync("git rev-parse --short HEAD", { cwd: root, encoding: "utf8" }).trim();
    } catch {
      //
    }
    console.log(`measured ${commit} · ${env}`);
  }
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
