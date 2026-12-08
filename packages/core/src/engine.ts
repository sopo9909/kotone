import { ruleSources } from "./catalog.js";
import { runMatcher } from "./matchers.js";
import { spanToLocation } from "./text.js";
import type {
  Finding,
  LintOptions,
  LintResult,
  LintStats,
  RuleSource,
  Severity,
} from "./types.js";
import { SEVERITY_RANK } from "./types.js";

export const VERSION = "0.1.0";

export function listRules(): RuleSource[] {
  return ruleSources.slice();
}

export function getRule(id: string): RuleSource | undefined {
  return ruleSources.find((rule) => rule.id === id || rule.name === id);
}

function selectedRules(options: LintOptions = {}): RuleSource[] {
  const disable = new Set((options.disable ?? []).map(normalizeId));
  const only = options.only?.map(normalizeId);
  return ruleSources.filter((rule) => {
    if (disable.has(rule.id) || disable.has(rule.name)) return false;
    if (only && only.length > 0) {
      return only.includes(rule.id) || only.includes(rule.name);
    }
    return true;
  });
}

function normalizeId(value: string): string {
  return value.trim();
}

export function lint(text: string, options: LintOptions = {}): LintResult {
  const findings: Finding[] = [];
  for (const rule of selectedRules(options)) {
    for (const match of runMatcher(text, rule.matcher)) {
      findings.push({
        ruleId: rule.id,
        name: rule.name,
        category: rule.category,
        severity: rule.severity,
        description: rule.description,
        reason: rule.reason,
        suggestions: rule.suggestions,
        matchedText: match.text,
        fix: rule.fix,
        ...spanToLocation(text, match.index, match.text.length),
      });
    }
  }
  findings.sort((a, b) => a.index - b.index || a.ruleId.localeCompare(b.ruleId));
  return { findings, stats: tally(findings), text };
}

function tally(findings: Finding[]): LintStats {
  const stats: LintStats = { error: 0, warning: 0, info: 0, total: findings.length };
  for (const finding of findings) stats[finding.severity] += 1;
  return stats;
}

export function findingsAtOrAbove(findings: Finding[], min: Severity | "never"): Finding[] {
  if (min === "never") return [];
  const rank = SEVERITY_RANK[min];
  return findings.filter((finding) => SEVERITY_RANK[finding.severity] >= rank);
}

export function applyFixes(text: string, findings: Finding[]): { text: string; applied: number } {
  const ordered = findings
    .filter((finding) => finding.fix)
    .sort((a, b) => b.index - a.index);
  let next = text;
  let applied = 0;
  for (const finding of ordered) {
    const fix = finding.fix;
    if (!fix) continue;
    const slice = next.slice(finding.index, finding.index + finding.length);
    if (slice !== finding.matchedText) continue;
    const replaced = slice.replace(new RegExp(fix.pattern), fix.with);
    if (replaced === slice) continue;
    next = next.slice(0, finding.index) + replaced + next.slice(finding.index + finding.length);
    applied += 1;
  }
  return { text: next, applied };
}
