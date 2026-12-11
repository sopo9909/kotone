#!/usr/bin/env node
import { readFileSync, statSync } from "node:fs";
import {
  VERSION,
  applyFixes,
  findingsAtOrAbove,
  firstUnknownRule,
  formatFixDiff,
  formatJson,
  formatStylish,
  lint,
  listRules,
  unknownRuleMessage,
  type LintStyle,
  type Severity,
} from "kotone-core";
import { expandPathPattern, loadConfig } from "./files.js";

export const DEFAULT_MAX_FILE_SIZE = 12 * 1024 * 1024;
export const DEFAULT_MAX_FILES = 4000;

export interface CliOptions {
  files: string[];
  json: boolean;
  color: boolean;
  colorAuto: boolean;
  disable: string[];
  only: string[];
  failOn: Severity | "never";
  style: LintStyle;
  fix: boolean;
  dryRun: boolean;
  listRules: boolean;
  help: boolean;
  version: boolean;
  mcp: boolean;
  stdin: boolean;
  maxFileSize: number;
  maxFiles: number;
}

const HELP = `kotone — 자연스러운 한국어 글쓰기 도구

사용법:
  node packages/cli/dist/bin.js examples/readme.txt
  kotone examples/readme.txt
  node packages/cli/dist/bin.js --json examples/readme.txt
  echo '교육에 있어서 신뢰가 중요하다.' | node packages/cli/dist/bin.js --stdin
  node packages/cli/dist/bin.js mcp

예시:
  node packages/cli/dist/bin.js examples/readme.txt           # 파일을 검사합니다
  node packages/cli/dist/bin.js --fix examples/readme.txt     # 안전한 자동 치환만 표준출력 (원본은 그대로)
  node packages/cli/dist/bin.js --fix --dry-run examples/readme.txt  # 바뀐 구간 diff만
  node packages/cli/dist/bin.js --style formal examples/readme.txt
  kotone examples/readme.txt                                 # packages/cli 에서 npm link 한 뒤
  node packages/cli/dist/bin.js "examples/**/*.txt"          # 중첩 디렉터리 글로브

옵션:
  --json                 JSON 출력 (CI·에디터용)
  --format json|stylish  출력 형식 (--json 은 json 과 같음)
  --disable <id,id>      끌 규칙 id 또는 name (쉼표/반복). .kotonerc.json 의 disable 과 합침
  --only <id,id>         이 규칙만 실행
  --fail-on <level>      CI 실패 기준: error | warning | info | never  (기본: warning)
  --style <mode>         default | formal  (formal은 격식체 규칙을 info로, 공문·신문 관용구는 숨김)
  --fix                  대안이 하나이고 안전한 치환만 표준출력 (KT005→KT004 활용, 단일 replace). 파일을 덮어쓰지 않습니다
  --dry-run              --fix 미리보기. 통일 diff만 표준출력. 원본 파일은 바꾸지 않습니다
  --list-rules           규칙 목록
  --max-file-size <n>    파일·stdin 최대 바이트 (기본 12582912, 약 12MB)
  --max-files <n>        한 번에 검사할 파일 수 (기본 4000)
  --no-color             색 끄기 (NO_COLOR 또는 비 TTY 도 같음)
  --stdin                표준입력 (파일명 stdin)
  -h, --help             도움말
  -v, --version          버전

인라인 무시:
  <!-- kotone-disable-next-line -->
  <!-- kotone-disable-next-line KT004 -->
  <!-- kotone-disable -->
  <!-- kotone-enable -->
  <!-- kotone-disable KT004 -->

종료 코드:
  0  고칠 문장이 없거나 fail-on 미만
  1  고칠 문장이 있음
  2  사용법·파일·인코딩·디렉터리·크기 한도 오류
`;

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    files: [],
    json: false,
    color: false,
    colorAuto: true,
    disable: [],
    only: [],
    failOn: "warning",
    style: "default",
    fix: false,
    dryRun: false,
    listRules: false,
    help: false,
    version: false,
    mcp: false,
    stdin: false,
    maxFileSize: DEFAULT_MAX_FILE_SIZE,
    maxFiles: DEFAULT_MAX_FILES,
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
    else if (arg === "--no-color") {
      options.color = false;
      options.colorAuto = false;
    } else if (arg === "--color") {
      options.color = true;
      options.colorAuto = false;
    } else if (arg === "--fix") options.fix = true;
    else if (arg === "--dry-run") options.dryRun = true;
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
    } else if (arg === "--format") {
      applyFormat(options, needValue(args, ++i, arg));
    }     else if (arg.startsWith("--format=")) {
      applyFormat(options, arg.slice("--format=".length));
    } else if (arg === "--max-file-size") {
      options.maxFileSize = parsePositiveInt(needValue(args, ++i, arg), arg);
    } else if (arg.startsWith("--max-file-size=")) {
      options.maxFileSize = parsePositiveInt(arg.slice("--max-file-size=".length), "--max-file-size");
    } else if (arg === "--max-files") {
      options.maxFiles = parsePositiveInt(needValue(args, ++i, arg), arg);
    } else if (arg.startsWith("--max-files=")) {
      options.maxFiles = parsePositiveInt(arg.slice("--max-files=".length), "--max-files");
    } else if (arg.startsWith("-")) {
      throw new UsageError(`알 수 없는 옵션입니다: ${arg}\n사용법은 kotone --help 를 보세요.`);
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
  if (!value || value.startsWith("-")) throw new UsageError(`${flag} 뒤에 값이 필요합니다.\n사용법은 kotone --help 를 보세요.`);
  return value;
}

function parseStyle(value: string): LintStyle {
  if (value === "default" || value === "formal") return value;
  throw new UsageError(`--style 은 default 또는 formal 이어야 합니다 (받은 값: ${value}).\n사용법은 kotone --help 를 보세요.`);
}

function applyFormat(options: CliOptions, value: string): void {
  if (value === "json") options.json = true;
  else if (value === "stylish") options.json = false;
  else {
    throw new UsageError(
      `--format 은 json 또는 stylish 이어야 합니다 (받은 값: ${value}).\n사용법은 kotone --help 를 보세요.`,
    );
  }
}

function parsePositiveInt(value: string, flag: string): number {
  if (!/^\d+$/.test(value)) {
    throw new UsageError(`${flag} 는 양의 정수(바이트 또는 개수)여야 합니다 (받은 값: ${value}).\n사용법은 kotone --help 를 보세요.`);
  }
  const n = Number(value);
  if (n < 1) {
    throw new UsageError(`${flag} 는 1 이상이어야 합니다.\n사용법은 kotone --help 를 보세요.`);
  }
  return n;
}

function parseFailOn(value: string): Severity | "never" {
  if (value === "error" || value === "warning" || value === "info" || value === "never") {
    return value;
  }
  throw new UsageError(
    `--fail-on 은 error|warning|info|never 이어야 합니다 (받은 값: ${value}).\n사용법은 kotone --help 를 보세요.`,
  );
}

export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UsageError";
  }
}

export function formatByteLimit(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(bytes % (1024 * 1024) === 0 ? 0 : 1)}MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${bytes}B`;
}

export async function readStdin(
  stream: NodeJS.ReadableStream = process.stdin,
  maxBytes = DEFAULT_MAX_FILE_SIZE,
): Promise<{ text: string; overflow: boolean }> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of stream) {
    const buf = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
    size += buf.length;
    if (size > maxBytes) return { text: "", overflow: true };
    chunks.push(buf);
  }
  return { text: Buffer.concat(chunks).toString("utf8"), overflow: false };
}

export function readTextFile(file: string): { text: string; error?: "missing" | "encoding" } {
  let buf: Buffer;
  try {
    buf = readFileSync(file);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return { text: "", error: "missing" };
    }
    throw error;
  }
  const text = buf.toString("utf8");
  if (text.includes("\uFFFD")) return { text, error: "encoding" };
  return { text: text.charCodeAt(0) === 0xfeff ? text.slice(1) : text };
}

function wantsJson(argv: string[]): boolean {
  if (argv.includes("--json")) return true;
  if (argv.some((arg) => arg.startsWith("--format=json"))) return true;
  const index = argv.indexOf("--format");
  return index !== -1 && argv[index + 1] === "json";
}

function emitUserError(
  io: NodeJS.Process,
  json: boolean,
  code: string,
  message: string,
): void {
  if (json) io.stdout.write(`${JSON.stringify({ error: { code, message } }, null, 2)}\n`);
  io.stderr.write(`${message}\n`);
}

export async function runCli(argv: string[], io = process): Promise<number> {
  const jsonFlag = wantsJson(argv);
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    emitUserError(io, jsonFlag, "USAGE", message);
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
    const { startMcpServer } = await import("kotone-mcp");
    await startMcpServer();
    return 0;
  }
  if (options.colorAuto) {
    const env = io.env ?? process.env;
    options.color = Boolean(io.stdout.isTTY) && !env.NO_COLOR;
  }

  if (options.listRules) {
    if (options.json) {
      io.stdout.write(`${JSON.stringify(listRules(), null, 2)}\n`);
    } else {
      io.stdout.write(renderRuleList());
    }
    return 0;
  }

  const config = loadConfig(process.cwd());
  if (!config.ok) {
    emitUserError(io, options.json, "CONFIG_INVALID", config.message);
    return 2;
  }
  for (const warning of config.warnings) io.stderr.write(`${warning}\n`);

  const disable = [...config.disable, ...options.disable];
  const unknown = firstUnknownRule([...disable, ...options.only]);
  if (unknown) {
    emitUserError(io, options.json, "UNKNOWN_RULE", unknownRuleMessage(unknown));
    return 2;
  }

  const lintOpts = {
    disable,
    only: options.only,
    style: options.style,
  };

  const piped = !io.stdin.isTTY;
  const useStdin = options.stdin || (options.files.length === 0 && piped);
  if (!useStdin && options.files.length === 0) {
    emitUserError(
      io,
      options.json,
      "USAGE",
      "검사할 파일이 없습니다.\n예: kotone examples/readme.txt\n자세한 사용법은 kotone --help 를 보세요.",
    );
    return 2;
  }

  let failed = false;
  let userError = false;
  let lastError: { code: string; message: string } | undefined;
  const emitted = { json: false };

  const noteError = (code: string, message: string) => {
    lastError = { code, message };
    io.stderr.write(`${message}\n`);
    userError = true;
  };

  if (useStdin) {
    const stdin = await readStdin(io.stdin, options.maxFileSize);
    if (stdin.overflow) {
      emitUserError(
        io,
        options.json,
        "STDIN_TOO_LARGE",
        `표준입력이 너무 큽니다 (${formatByteLimit(options.maxFileSize)} 제한). --max-file-size 로 바꿀 수 있습니다.`,
      );
      return 2;
    }
    const text = stdin.text;
    if (options.files.length === 0 && text.trim() === "") {
      emitUserError(
        io,
        options.json,
        "EMPTY_INPUT",
        "입력이 비어 있습니다. 검사할 파일이나 글을 넣어 주세요.\n예: kotone examples/readme.txt",
      );
      return 2;
    }
    const code = report("stdin", text, options, io, lintOpts, emitted);
    if (code === 1) failed = true;
    if (options.fix || options.dryRun) return code;
  }

  const toLint: string[] = [];
  for (const arg of options.files) {
    const expanded = expandPathPattern(arg);
    if (expanded.error === "directory") {
      noteError("DIRECTORY", `디렉터리는 검사하지 않습니다: ${arg}\n파일이나 글로브(예: essays/*.txt, essays/**/*.txt)를 지정하세요.`);
      continue;
    }
    if (expanded.error === "empty-glob") {
      noteError("EMPTY_GLOB", `글로브에 맞는 파일이 없습니다: ${arg}`);
      continue;
    }
    if (expanded.error === "missing") {
      noteError("FILE_NOT_FOUND", `파일을 찾을 수 없습니다: ${arg}\n경로를 확인하거나 kotone --help 를 보세요.`);
      continue;
    }
    toLint.push(...expanded.files);
  }

  if (toLint.length > options.maxFiles) {
    emitUserError(
      io,
      options.json,
      "TOO_MANY_FILES",
      `파일이 너무 많습니다 (${toLint.length}개, 제한 ${options.maxFiles}개). --max-files 로 바꾸거나 글로브를 좁히세요.`,
    );
    return 2;
  }

  for (const file of toLint) {
    let text: string;
    try {
      try {
        const size = statSync(file).size;
        if (size > options.maxFileSize) {
          noteError(
            "FILE_TOO_LARGE",
            `파일이 너무 큽니다 (${formatByteLimit(options.maxFileSize)} 제한): ${file}\n--max-file-size 로 바꿀 수 있습니다.`,
          );
          continue;
        }
      } catch {
        // readTextFile reports missing/encoding
      }
      const loaded = readTextFile(file);
      if (loaded.error === "missing") {
        noteError("FILE_NOT_FOUND", `파일을 찾을 수 없습니다: ${file}\n경로를 확인하거나 kotone --help 를 보세요.`);
        continue;
      }
      if (loaded.error === "encoding") {
        noteError("ENCODING", `인코딩을 읽을 수 없습니다: ${file}\nUTF-8로 저장된 텍스트 파일인지 확인해 주세요.`);
        continue;
      }
      text = loaded.text;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      noteError("IO", `파일을 읽을 수 없습니다: ${file}\n${message}`);
      continue;
    }
    if (text.trim() === "") {
      noteError("EMPTY_INPUT", "입력이 비어 있습니다. 검사할 파일이나 글을 넣어 주세요.\n예: kotone examples/readme.txt");
      continue;
    }
    const code = report(file, text, options, io, lintOpts, emitted);
    if (code === 1) failed = true;
  }

  if (userError) {
    if (options.json && lastError && !emitted.json) {
      io.stdout.write(`${JSON.stringify({ error: lastError }, null, 2)}\n`);
    }
    return 2;
  }
  return failed ? 1 : 0;
}

function report(
  filename: string,
  text: string,
  options: CliOptions,
  io: NodeJS.Process,
  lintOpts: { disable: string[]; only: string[]; style: LintStyle },
  emitted?: { json: boolean },
): number {
  const result = lint(text, lintOpts);
  if (options.fix || options.dryRun) {
    const fixed = applyFixes(text, result.findings, lintOpts);
    if (fixed.warning) io.stderr.write(`warning: ${fixed.warning}\n`);
    if (options.dryRun) {
      io.stdout.write(formatFixDiff(filename, text, fixed.text));
      return 0;
    }
    io.stdout.write(fixed.text);
    return 0;
  }
  if (options.json) {
    io.stdout.write(`${formatJson(result, filename)}\n`);
    if (emitted) emitted.json = true;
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

