export interface FixHunk {
  line: number;
  before: string;
  after: string;
}

function toLines(text: string): string[] {
  if (text.length === 0) return [];
  const lines = text.split("\n");
  if (text.endsWith("\n")) lines.pop();
  return lines;
}

/** Compact line hunks: changed spans with 1-based original line numbers. */
export function fixHunks(before: string, after: string): FixHunk[] {
  if (before === after) return [];
  const a = toLines(before);
  const b = toLines(after);
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i]![j] = a[i] === b[j] ? (dp[i + 1]![j + 1] ?? 0) + 1 : Math.max(dp[i + 1]![j] ?? 0, dp[i]![j + 1] ?? 0);
    }
  }
  type Op = { line: number; before?: string; after?: string };
  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    if ((dp[i + 1]![j] ?? 0) >= (dp[i]![j + 1] ?? 0)) {
      ops.push({ line: i + 1, before: a[i] });
      i += 1;
    } else {
      ops.push({ line: i + 1, after: b[j] });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ line: i + 1, before: a[i] });
    i += 1;
  }
  while (j < m) {
    ops.push({ line: Math.max(i, 1), after: b[j] });
    j += 1;
  }

  const hunks: FixHunk[] = [];
  let current: FixHunk | undefined;
  for (const op of ops) {
    if (!current) {
      current = { line: op.line, before: op.before ?? "", after: op.after ?? "" };
      continue;
    }
    const touching = op.line <= current.line + current.before.split("\n").filter(Boolean).length || current.before === "";
    if (!touching && (op.before || op.after) && current.before + current.after !== "") {
      hunks.push(current);
      current = { line: op.line, before: op.before ?? "", after: op.after ?? "" };
      continue;
    }
    if (op.before) current.before = current.before ? `${current.before}\n${op.before}` : op.before;
    if (op.after) current.after = current.after ? `${current.after}\n${op.after}` : op.after;
  }
  if (current && (current.before !== "" || current.after !== "")) hunks.push(current);
  return hunks;
}
