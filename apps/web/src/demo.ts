import { applyFixes, lint, SEVERITY_RANK, type Finding, type LintResult, type LintStyle } from "@kotone/core";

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
