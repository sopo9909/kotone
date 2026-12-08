#!/usr/bin/env node
import { readFileSync } from "node:fs";
import {
  VERSION,
  applyFixes,
  findingsAtOrAbove,
  formatJson,
  formatStylish,
  lint,
  listRules,
  type LintStyle,
  type Severity,
} from "@kotone/core";

export interface CliOptions {
  files: string[];
  json: boolean;
  color: boolean;
  disable: string[];
  only: string[];
  failOn: Severity | "never";
  style: LintStyle;
  fix: boolean;
  listRules: boolean;
  help: boolean;
  version: boolean;
  mcp: boolean;
  stdin: boolean;
}

const HELP = `kotone — 자연스러운 한국어 글쓰기 린터

Usage:
  kotone [options] <file>
  kotone [options] -              # stdin
  cat essay.txt | kotone
  kotone mcp                      # MCP server (stdio)

Options:
  --json                 JSON 출력 (CI·에디터용)
  --disable <id,id>      끌 규칙 id 또는 name (쉼표/반복)
  --only <id,id>         이 규칙만 실행
  --fail-on <level>      CI 실패 기준: error | warning | info | never  (기본: warning)
  --style <mode>         default | formal  (formal은 격식체 규칙을 info로, 공문·신문 관용구는 숨김)
  --fix                  안전한 자동 치환만 적용해 고친 본문을 출력 (KT005→KT004, 안정될 때까지 최대 5회)
  --list-rules           규칙 목록
  --no-color             색 끄기
  --stdin                표준입력 (파일명 stdin)
  -h, --help             도움말
  -v, --version          버전

Exit codes:
  0  fail-on 이상 심각도의 finding 없음
  1  finding 있음
  2  사용법·파일 오류
`;

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    files: [],
    json: false,
    color: Boolean(process.stdout.isTTY) && !process.env.NO_COLOR,
    disable: [],
    only: [],
    failOn: "warning",
    style: "default",
    fix: false,
    listRules: false,
    help: false,
    version: false,
    mcp: false,
    stdin: false,
  };
  const args = argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === undefined) continue;
    if (arg === "--") {
      options.files.push(...args.slice(i + 1));
      break;
    }
    if (arg === "mcp" && i === 0) {
      options.mcp = true;
      continue;
    }
    if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg === "-v" || arg === "--version") options.version = true;
    else if (arg === "--json") options.json = true;
    else if (arg === "--no-color") options.color = false;
    else if (arg === "--color") options.color = true;
    else if (arg === "--fix") options.fix = true;
    else if (arg === "--list-rules") options.listRules = true;
    else if (arg === "--stdin") options.stdin = true;
    else if (arg === "-") options.stdin = true;
    else if (arg === "--disable") {
      options.disable.push(...splitList(needValue(args, ++i, arg)));
    } else if (arg.startsWith("--disable=")) {
      options.disable.push(...splitList(arg.slice("--disable=".length)));
    } else if (arg === "--only") {
      options.only.push(...splitList(needValue(args, ++i, arg)));
    } else if (arg.startsWith("--only=")) {
      options.only.push(...splitList(arg.slice("--only=".length)));
    } else if (arg === "--fail-on") {
      options.failOn = parseFailOn(needValue(args, ++i, arg));
    } else if (arg.startsWith("--fail-on=")) {
      options.failOn = parseFailOn(arg.slice("--fail-on=".length));
    } else if (arg === "--style") {
      options.style = parseStyle(needValue(args, ++i, arg));
    } else if (arg.startsWith("--style=")) {
      options.style = parseStyle(arg.slice("--style=".length));
    } else if (arg.startsWith("-")) {
      throw new UsageError(`unknown option: ${arg}`);
    } else {
      options.files.push(arg);
    }
  }
  return options;
}

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function needValue(args: string[], index: number, flag: string): string {
  const value = args[index];
  if (!value || value.startsWith("-")) throw new UsageError(`${flag} needs a value`);
  return value;
}

function parseStyle(value: string): LintStyle {
  if (value === "default" || value === "formal") return value;
  throw new UsageError(`--style must be default|formal (got ${value})`);
}

function parseFailOn(value: string): Severity | "never" {
  if (value === "error" || value === "warning" || value === "info" || value === "never") {
    return value;
  }
  throw new UsageError(`--fail-on must be error|warning|info|never (got ${value})`);
}

export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UsageError";
  }
}

export async function readStdin(stream: NodeJS.ReadableStream = process.stdin): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function runCli(argv: string[], io = process): Promise<number> {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    io.stderr.write(`${message}\n`);
    return 2;
  }

  if (options.help) {
    io.stdout.write(`${HELP}\n`);
    return 0;
  }
  if (options.version) {
    io.stdout.write(`${VERSION}\n`);
    return 0;
  }
  if (options.mcp) {
    const { startMcpServer } = await import("@kotone/mcp");
    await startMcpServer();
    return 0;
  }
  if (options.listRules) {
    if (options.json) {
      io.stdout.write(`${JSON.stringify(listRules(), null, 2)}\n`);
    } else {
      io.stdout.write(renderRuleList());
    }
    return 0;
  }

  const piped = !io.stdin.isTTY;
  const useStdin = options.stdin || (options.files.length === 0 && piped);
  if (!useStdin && options.files.length === 0) {
    io.stderr.write(HELP);
    return 2;
  }

  let failed = false;
  const lintOpts = {
    disable: options.disable,
    only: options.only,
    style: options.style,
  };

  if (useStdin) {
    const text = await readStdin(io.stdin);
    if (options.files.length === 0 && text.trim() === "") {
      io.stderr.write(HELP);
      return 2;
    }
    const code = report("stdin", text, options, io, lintOpts);
    if (code === 1) failed = true;
    if (code === 2) return 2;
    if (options.fix) return code;
  }

  for (const file of options.files) {
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      io.stderr.write(`cannot read ${file}: ${message}\n`);
      return 2;
    }
    const code = report(file, text, options, io, lintOpts);
    if (code === 1) failed = true;
    if (code === 2) return 2;
  }

  return failed ? 1 : 0;
}

function report(
  filename: string,
  text: string,
  options: CliOptions,
  io: NodeJS.Process,
  lintOpts: { disable: string[]; only: string[]; style: LintStyle },
): number {
  const result = lint(text, lintOpts);
  if (options.fix) {
    const fixed = applyFixes(text, result.findings, lintOpts);
    if (fixed.warning) io.stderr.write(`warning: ${fixed.warning}\n`);
    io.stdout.write(fixed.text.endsWith("\n") || text.length === 0 ? fixed.text : `${fixed.text}\n`);
    return 0;
  }
  if (options.json) {
    io.stdout.write(`${formatJson(result, filename)}\n`);
  } else {
    io.stdout.write(`${formatStylish(result, { filename, color: options.color })}\n`);
  }
  return findingsAtOrAbove(result.findings, options.failOn).length > 0 ? 1 : 0;
}

function renderRuleList(): string {
  const rules = listRules();
  const lines = [`kotone rules (${rules.length})`, ""];
  for (const rule of rules) {
    lines.push(`${rule.id}  ${rule.severity.padEnd(7)}  ${rule.category.padEnd(14)}  ${rule.description}`);
  }
  lines.push("");
  return `${lines.join("\n")}\n`;
}

