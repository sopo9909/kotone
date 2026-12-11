import { splitSentences } from "./text.js";

export interface FixHunk {
  line: number;
  before: string;
  after: string;
}

export type FixReturn = "text" | "diff";

export interface ChosenFixPayload {
  requested: FixReturn;
  returned: FixReturn;
  hunks?: FixHunk[];
  fixedText?: string;
}

const LONG_SPAN = 160;
const MIN_TRIM = 24;
const LONG_DOC = 1000;

function toLines(text: string): string[] {
  if (text.length === 0) return [];
  const lines = text.split("\n");
  if (text.endsWith("\n")) lines.pop();
  return lines;
}

function lcsOps(a: string[], b: string[]): Array<{ index: number; before?: string; after?: string }> {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i]![j] = a[i] === b[j] ? (dp[i + 1]![j + 1] ?? 0) + 1 : Math.max(dp[i + 1]![j] ?? 0, dp[i]![j + 1] ?? 0);
    }
  }
  const ops: Array<{ index: number; before?: string; after?: string }> = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    if ((dp[i + 1]![j] ?? 0) >= (dp[i]![j + 1] ?? 0)) {
      ops.push({ index: i, before: a[i] });
      i += 1;
    } else {
      ops.push({ index: i, after: b[j] });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ index: i, before: a[i] });
    i += 1;
  }
  while (j < m) {
    ops.push({ index: Math.max(i, 0), after: b[j] });
    j += 1;
  }
  return ops;
}

function mergeLineOps(ops: Array<{ index: number; before?: string; after?: string }>): FixHunk[] {
  const hunks: FixHunk[] = [];
  let current: FixHunk | undefined;
  for (const op of ops) {
    const line = Math.max(op.index + 1, 1);
    if (!current) {
      current = { line, before: op.before ?? "", after: op.after ?? "" };
      continue;
    }
    const touching =
      op.index <= current.line - 1 + current.before.split("\n").filter(Boolean).length || current.before === "";
    if (!touching && (op.before || op.after) && current.before + current.after !== "") {
      hunks.push(current);
      current = { line, before: op.before ?? "", after: op.after ?? "" };
      continue;
    }
    if (op.before) current.before = current.before ? `${current.before}\n${op.before}` : op.before;
    if (op.after) current.after = current.after ? `${current.after}\n${op.after}` : op.after;
  }
  if (current && (current.before !== "" || current.after !== "")) hunks.push(current);
  return hunks;
}

function lineHunks(before: string, after: string): FixHunk[] {
  if (before === after) return [];
  return mergeLineOps(lcsOps(toLines(before), toLines(after)));
}

function cutAfterPadding(text: string, commonLen: number): number {
  let lastPaddingEnd = 0;
  let i = 0;
  while (i < commonLen) {
    const ch = text[i];
    let j = i + 1;
    while (j < commonLen && text[j] === ch) j += 1;
    if (j - i >= MIN_TRIM) lastPaddingEnd = j;
    i = j;
  }
  return lastPaddingEnd;
}

function cutSuffixPadding(text: string, commonEnd: number): number {
  if (commonEnd === 0) return 0;
  const origin = text.length - commonEnd;
  let i = 0;
  while (i < commonEnd) {
    const ch = text[origin + i];
    let j = i + 1;
    while (j < commonEnd && text[origin + j] === ch) j += 1;
    if (j - i >= MIN_TRIM) return commonEnd - i;
    i = j;
  }
  return 0;
}

function trimCommon(hunk: FixHunk): FixHunk {
  const { before, after, line } = hunk;
  let start = 0;
  const min = Math.min(before.length, after.length);
  while (start < min && before[start] === after[start]) start += 1;
  let end = 0;
  while (end < min - start && before[before.length - 1 - end] === after[after.length - 1 - end]) {
    end += 1;
  }
  start = cutAfterPadding(before, start);
  end = cutSuffixPadding(before, end);
  return {
    line,
    before: before.slice(start, before.length - end),
    after: after.slice(start, after.length - end),
  };
}

function splitUnits(text: string): string[] {
  const parts = splitSentences(text)
    .map((item) => item.text)
    .filter((item) => item.length > 0);
  return parts.length > 0 ? parts : [text];
}

function mergeUnitOps(
  ops: Array<{ index: number; before?: string; after?: string }>,
  line: number,
): FixHunk[] {
  const hunks: FixHunk[] = [];
  let current: FixHunk | undefined;
  let lastIndex = -2;
  for (const op of ops) {
    const contiguous = op.index <= lastIndex + 1;
    if (!current || !contiguous) {
      if (current && (current.before !== "" || current.after !== "")) hunks.push(current);
      current = { line, before: op.before ?? "", after: op.after ?? "" };
    } else {
      if (op.before) current.before = current.before ? `${current.before}${op.before}` : op.before;
      if (op.after) current.after = current.after ? `${current.after}${op.after}` : op.after;
    }
    lastIndex = op.index;
  }
  if (current && (current.before !== "" || current.after !== "")) hunks.push(current);
  return hunks;
}

function compactOne(hunk: FixHunk): FixHunk[] {
  if (hunk.before.length < LONG_SPAN && hunk.after.length < LONG_SPAN) return [hunk];
  const trimmed = trimCommon(hunk);
  if (trimmed.before === "" && trimmed.after === "") return [];
  if (trimmed.before.length < LONG_SPAN && trimmed.after.length < LONG_SPAN) return [trimmed];
  const a = splitUnits(trimmed.before);
  const b = splitUnits(trimmed.after);
  if (a.length === 1 && b.length === 1) return [trimmed];
  const inner = mergeUnitOps(lcsOps(a, b), hunk.line).map(trimCommon);
  const useful = inner.filter((item) => item.before !== "" || item.after !== "");
  return useful.length > 0 ? useful : [trimmed];
}

/** Shrink long-line hunks to changed sentences/spans. */
export function compactFixHunks(hunks: FixHunk[]): FixHunk[] {
  return hunks.flatMap(compactOne).filter((hunk) => hunk.before !== "" || hunk.after !== "");
}

/** Compact line hunks: changed spans with 1-based original line numbers. */
export function fixHunks(before: string, after: string): FixHunk[] {
  return compactFixHunks(lineHunks(before, after));
}

/** Unified-ish text diff for CLI `--fix --dry-run`. Empty when nothing changed. */
export function formatFixDiff(filename: string, original: string, next: string): string {
  if (original === next) return "";
  const hunks = fixHunks(original, next);
  const lines = [`--- ${filename}`, `+++ ${filename}`];
  const emit = (prefix: string, block: string) => {
    if (block === "") return;
    for (const line of block.split("\n")) lines.push(`${prefix}${line}`);
  };
  if (hunks.length === 0) {
    lines.push("@@ 1줄 @@");
    emit("-", original.endsWith("\n") ? original.slice(0, -1) : original);
    emit("+", next.endsWith("\n") ? next.slice(0, -1) : next);
    return `${lines.join("\n")}\n`;
  }
  for (const hunk of hunks) {
    lines.push(`@@ ${hunk.line}줄 @@`);
    emit("-", hunk.before);
    emit("+", hunk.after);
  }
  return `${lines.join("\n")}\n`;
}

/** Prefer compact diff hunks; fall back to full text when the diff payload is not smaller. */
export function chooseFixPayload(original: string, next: string, requested: FixReturn): ChosenFixPayload {
  if (requested !== "diff") {
    return { requested: "text", returned: "text", fixedText: next };
  }
  const hunks = fixHunks(original, next);
  const diffSize = JSON.stringify(hunks).length;
  const textSize = JSON.stringify(next).length;
  const longDoc = Math.max(original.length, next.length) >= LONG_DOC;
  if (longDoc && diffSize >= textSize) {
    return { requested: "diff", returned: "text", fixedText: next };
  }
  return { requested: "diff", returned: "diff", hunks };
}
