import { applyFixes, lint, SEVERITY_RANK, type Finding, type LintResult, type LintStyle } from "kotone-core";

export const LINT_DEBOUNCE_MS = 220;
export const LONG_DOC_CHARS = 80_000;
export const LIST_GROUP_CAP = 80;
export const THEME_STORAGE_KEY = "kotone-theme";

export function debounceMsForLength(length: number): number {
  if (length >= LONG_DOC_CHARS) return 480;
  if (length >= 20_000) return 320;
  return LINT_DEBOUNCE_MS;
}

export type ThemeChoice = "light" | "dark";

export function themeFromStorage(raw: string | null | undefined): ThemeChoice | null {
  return raw === "light" || raw === "dark" ? raw : null;
}

export function isDarkTheme(saved: ThemeChoice | null, prefersDark: boolean): boolean {
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return prefersDark;
}

export function nextTheme(isDarkNow: boolean): ThemeChoice {
  return isDarkNow ? "light" : "dark";
}

export type LintTrigger = "skip" | "debounce" | "now";

export function lintTrigger(
  event: { type: string; isComposing?: boolean },
  composing: boolean,
): LintTrigger {
  if (event.type === "compositionstart") return "skip";
  if (event.type === "compositionend") return "now";
  if (composing || event.isComposing) return "skip";
  if (event.type === "input") return "debounce";
  return "skip";
}

export function currentStyle(formal: boolean): LintStyle {
  return formal ? "formal" : "default";
}

export function lintDraft(text: string, formal: boolean): LintResult {
  return lint(text, { style: currentStyle(formal) });
}

export function applyDraftFixes(text: string, formal: boolean) {
  const result = lintDraft(text, formal);
  return applyFixes(text, result.findings, { style: currentStyle(formal) });
}

export function clusterFindings(findings: Finding[], cap = Infinity): Finding[][] {
  const sorted = [...findings].sort(
    (a, b) => a.index - b.index || SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity],
  );
  const groups: Finding[][] = [];
  const large = sorted.length > 400;
  for (const finding of sorted) {
    if (groups.length >= cap) break;
    const haystack = large ? groups.slice(-4) : groups;
    const hit = haystack.find((group) => group.some((other) => nestedOverlap(other, finding)));
    if (hit) {
      if (!hit.some((other) => other.ruleId === finding.ruleId)) hit.push(finding);
    } else groups.push([finding]);
  }
  return groups;
}

function nestedOverlap(a: Finding, b: Finding): boolean {
  const start = Math.max(a.index, b.index);
  const end = Math.min(a.index + a.length, b.index + b.length);
  const overlapLen = Math.max(0, end - start);
  const shorter = Math.min(a.length, b.length);
  return shorter > 0 && overlapLen >= shorter;
}

export interface HighlightSpan {
  start: number;
  end: number;
  findings: Finding[];
}

function groupRange(group: Finding[]): { start: number; end: number } | null {
  if (group.length === 0) return null;
  const start = Math.min(...group.map((entry) => entry.index));
  const end = Math.max(...group.map((entry) => entry.index + entry.length));
  if (!(start < end)) return null;
  return { start, end };
}

/** Merge overlapping highlight ranges so each source index is painted once. */
export function highlightSpans(text: string, findings: Finding[], cap = Infinity): HighlightSpan[] {
  const spans: HighlightSpan[] = [];
  for (const group of clusterFindings(findings, cap)) {
    const range = groupRange(group);
    if (!range) continue;
    const start = Math.max(0, Math.min(range.start, text.length));
    const end = Math.max(0, Math.min(range.end, text.length));
    if (!(start < end)) continue;
    const last = spans.at(-1);
    if (last && start < last.end) {
      last.end = Math.max(last.end, end);
      for (const finding of group) {
        if (!last.findings.some((other) => other.ruleId === finding.ruleId && other.index === finding.index)) {
          last.findings.push(finding);
        }
      }
    } else {
      spans.push({ start, end, findings: [...group] });
    }
  }
  return spans;
}

export function highlightPrimary(findings: Finding[]): Finding | undefined {
  return [...findings].sort(
    (a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] || a.index - b.index,
  )[0];
}

/** Concatenate highlight slices; must equal the source even when findings overlap. */
export function highlightedPlainText(text: string, findings: Finding[]): string {
  const spans = highlightSpans(text, findings);
  let cursor = 0;
  let out = "";
  for (const span of spans) {
    const start = Math.max(span.start, cursor);
    if (span.start > cursor) out += text.slice(cursor, span.start);
    if (start < span.end) out += text.slice(start, span.end);
    cursor = Math.max(cursor, span.end);
  }
  if (cursor < text.length) out += text.slice(cursor);
  return out;
}

export function severityLabel(severity: Finding["severity"]): string {
  if (severity === "error") return "오류";
  if (severity === "warning") return "경고";
  return "정보";
}

export function countsLabel(result: LintResult): string {
  const { stats } = result;
  if (stats.total === 0) return "0건";
  if (stats.total > 400) {
    return `${stats.total}건 · 오류 ${stats.error} · 경고 ${stats.warning} · 정보 ${stats.info}`;
  }
  const groups = clusterFindings(result.findings);
  if (groups.length < stats.total) {
    return `${groups.length}개 표시 · 규칙 ${stats.total}건 (겹침 합침) · 오류 ${stats.error} · 경고 ${stats.warning} · 정보 ${stats.info}`;
  }
  return `${stats.total}건 · 오류 ${stats.error} · 경고 ${stats.warning} · 정보 ${stats.info}`;
}

export function liveAnnouncement(result: LintResult): string {
  const { stats } = result;
  if (stats.total === 0) return "걸리는 구문이 없습니다.";
  return `검사 결과 ${countsLabel(result)}`;
}

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
