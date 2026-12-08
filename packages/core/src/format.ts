import type { Finding, LintResult, Severity } from "./types.js";

export interface StylishOptions {
  filename?: string;
  color?: boolean;
}

const RESET = "\u001b[0m";
const BOLD = "\u001b[1m";
const DIM = "\u001b[2m";
const RED = "\u001b[31m";
const YELLOW = "\u001b[33m";
const CYAN = "\u001b[36m";
const GRAY = "\u001b[90m";

function paint(enabled: boolean, code: string, value: string): string {
  return enabled ? `${code}${value}${RESET}` : value;
}

function severityColor(severity: Severity, enabled: boolean, label: string): string {
  if (severity === "error") return paint(enabled, RED, label);
  if (severity === "warning") return paint(enabled, YELLOW, label);
  return paint(enabled, CYAN, label);
}

export function formatStylish(result: LintResult, options: StylishOptions = {}): string {
  const color = options.color ?? false;
  const filename = options.filename ?? "stdin";
  const { findings, stats } = result;
  if (findings.length === 0) {
    return `${paint(color, BOLD, filename)}  ${paint(color, GRAY, "finding 없음 — 자연스럽게 읽힙니다.")}`;
  }

  const lines: string[] = [
    `${paint(color, BOLD, filename)}  ${stats.total} finding${stats.total === 1 ? "" : "s"}`,
    "",
  ];
  for (const finding of findings) {
    const where = `${finding.line}:${finding.column}`;
    const sev = severityColor(finding.severity, color, finding.severity.padEnd(7));
    lines.push(
      `  ${paint(color, DIM, where.padEnd(8))} ${sev} ${paint(color, BOLD, finding.ruleId)}  ${finding.description}`,
    );
    lines.push(`           ${paint(color, YELLOW, quote(finding.matchedText))}`);
    lines.push(`           ${finding.reason}`);
    lines.push(`           제안: ${finding.suggestions.join(" · ")}`);
    lines.push("");
  }
  lines.push(
    `  ${severityColor("error", color, `${stats.error} error`)}   ${severityColor("warning", color, `${stats.warning} warning`)}   ${severityColor("info", color, `${stats.info} info`)}`,
  );
  return lines.join("\n");
}

function quote(value: string): string {
  const compact = value.replace(/\s+/g, " ").trim();
  return `“${compact}”`;
}

export function formatJson(result: LintResult, filename?: string): string {
  return JSON.stringify(
    {
      filename: filename ?? "stdin",
      stats: result.stats,
      findings: result.findings.map((finding) => serializeFinding(finding)),
    },
    null,
    2,
  );
}

export const JSON_FINDING_KEYS = [
  "ruleId",
  "name",
  "severity",
  "category",
  "description",
  "reason",
  "suggestions",
  "matchedText",
  "index",
  "length",
  "line",
  "column",
  "endLine",
  "endColumn",
  "columnUtf16",
  "endColumnUtf16",
] as const;

export function serializeFinding(finding: Finding) {
  return {
    ruleId: finding.ruleId,
    name: finding.name,
    severity: finding.severity,
    category: finding.category,
    description: finding.description,
    reason: finding.reason,
    suggestions: finding.suggestions,
    matchedText: finding.matchedText,
    index: finding.index,
    length: finding.length,
    line: finding.line,
    column: finding.column,
    endLine: finding.endLine,
    endColumn: finding.endColumn,
    columnUtf16: finding.columnUtf16,
    endColumnUtf16: finding.endColumnUtf16,
  };
}

export function formatRuleTable(rules: Array<{ id: string; severity: string; category: string; description: string }>): string {
  const rows = [
    ["id", "severity", "category", "description"],
    ["-----", "--------", "----------", "-----------"],
    ...rules.map((rule) => [rule.id, rule.severity, rule.category, rule.description]),
  ];
  return rows.map((row) => row.join("  ")).join("\n");
}
