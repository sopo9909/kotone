import { ruleSources } from "./catalog.js";
import { applyFindingFix, suggestGaneunghada } from "./fixes.js";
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

const FORMAL_INFO_RULES = new Set(["KT001", "KT002", "KT014", "KT015", "KT016", "KT018"]);

function effectiveSeverity(rule: RuleSource, options: LintOptions): Severity {
  if (options.style === "formal" && FORMAL_INFO_RULES.has(rule.id) && SEVERITY_RANK[rule.severity] > SEVERITY_RANK.info) {
    return "info";
  }
  return rule.severity;
}

export function lint(text: string, options: LintOptions = {}): LintResult {
  const findings: Finding[] = [];
  for (const rule of selectedRules(options)) {
    for (const match of runMatcher(text, rule.matcher, { style: options.style })) {
      const finding: Finding = {
        ruleId: rule.id,
        name: rule.name,
        category: rule.category,
        severity: effectiveSeverity(rule, options),
        description: rule.description,
        reason: rule.reason,
        suggestions: rule.suggestions,
        matchedText: match.text,
        fix: rule.fix,
        ...spanToLocation(text, match.index, match.text.length),
      };
      if (rule.fix?.type === "ganeunghada") {
        const change = applyFindingFix(text, finding);
        const suggestion = change?.replacement ?? suggestGaneunghada(text, finding);
        if (suggestion) finding.suggestions = [suggestion];
      }
      findings.push(finding);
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
    const change = applyFindingFix(next, finding);
    if (!change) continue;
    next = next.slice(0, change.start) + change.replacement + next.slice(change.end);
    applied += 1;
  }
  return { text: next, applied };
}
