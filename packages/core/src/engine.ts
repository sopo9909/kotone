import { applyFindingFix, suggestGaneunghada } from "./fixes.js";
import { loadRuleSources } from "./load-rules.js";
import { ignoreIndexFor, indexIgnoresSpan } from "./ignore.js";
import { runMatcher } from "./matchers.js";
import { locationsForSpans, stripBom } from "./text.js";
import type {
  ApplyFixesResult,
  Finding,
  LintOptions,
  LintResult,
  LintStats,
  RuleSource,
  Severity,
} from "./types.js";
import { SEVERITY_RANK } from "./types.js";

export const VERSION = "0.2.0";

export function listRules(): RuleSource[] {
  return loadRuleSources().slice();
}

export function getRule(id: string): RuleSource | undefined {
  const key = id.trim().toLowerCase();
  if (!key) return undefined;
  return loadRuleSources().find((rule) => rule.id.toLowerCase() === key || rule.name.toLowerCase() === key);
}

function selectedRules(options: LintOptions = {}): RuleSource[] {
  const disable = new Set((options.disable ?? []).map((value) => value.trim().toLowerCase()));
  const only = options.only?.map((value) => value.trim().toLowerCase());
  return loadRuleSources().filter((rule) => {
    const id = rule.id.toLowerCase();
    const name = rule.name.toLowerCase();
    if (disable.has(id) || disable.has(name)) return false;
    if (only && only.length > 0) return only.includes(id) || only.includes(name);
    return true;
  });
}

const FORMAL_INFO_RULES = new Set(["KT001", "KT002", "KT014", "KT015", "KT016", "KT018"]);

function effectiveSeverity(rule: RuleSource, options: LintOptions): Severity {
  if (options.style === "formal" && FORMAL_INFO_RULES.has(rule.id) && SEVERITY_RANK[rule.severity] > SEVERITY_RANK.info) {
    return "info";
  }
  return rule.severity;
}

export function lint(text: string, options: LintOptions = {}): LintResult {
  const source = stripBom(text);
  const { index: ignored } = ignoreIndexFor(source);
  const hits: Array<{ rule: RuleSource; text: string; index: number }> = [];
  for (const rule of selectedRules(options)) {
    let visible: Array<{ text: string; index: number }> = [];
    for (const match of runMatcher(source, rule.matcher, { style: options.style })) {
      const end = match.index + match.text.length;
      if (indexIgnoresSpan(ignored, match.index, end, rule.id)) continue;
      visible.push({ text: match.text, index: match.index });
    }
    if (rule.matcher.type === "density") {
      if (visible.length < rule.matcher.min) continue;
      if (rule.matcher.collapse) visible = visible.slice(0, 1);
    }
    for (const match of visible) hits.push({ rule, ...match });
  }
  const locations = locationsForSpans(
    source,
    hits.map((hit) => ({ index: hit.index, length: hit.text.length })),
  );
  const findings: Finding[] = hits.map((hit, index) => {
    const finding: Finding = {
      ruleId: hit.rule.id,
      name: hit.rule.name,
      category: hit.rule.category,
      severity: effectiveSeverity(hit.rule, options),
      description: hit.rule.description,
      reason: hit.rule.reason,
      suggestions: hit.rule.suggestions,
      matchedText: hit.text,
      fix: hit.rule.fix,
      ...locations[index]!,
    };
    if (hit.rule.fix?.type === "ganeunghada") {
      const change = applyFindingFix(text, finding);
      const suggestion = change?.replacement ?? suggestGaneunghada(text, finding);
      if (suggestion) finding.suggestions = [suggestion];
    }
    return finding;
  });
  findings.sort((a, b) => a.index - b.index || a.ruleId.localeCompare(b.ruleId));
  return { findings, stats: tally(findings), text: source };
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

/** Earlier ids win when spans overlap. KT005 before KT004 so 되어지는 것이 가능하다 → 되는 것이 가능하다, then 될 수 있다. */
export const FIX_ORDER = ["KT005", "KT004"] as const;
export const MAX_FIX_PASSES = 5;

function preserveEnding(original: string, next: string): string {
  const suffix = original.endsWith("\r\n") ? "\r\n" : original.endsWith("\n") ? "\n" : "";
  const body = next.endsWith("\r\n") ? next.slice(0, -2) : next.endsWith("\n") ? next.slice(0, -1) : next;
  return `${body}${suffix}`;
}

export function applyFixes(
  text: string,
  findings?: Finding[],
  options: LintOptions = {},
): ApplyFixesResult {
  const source = stripBom(text);
  const finish = (result: ApplyFixesResult): ApplyFixesResult => ({
    ...result,
    text: preserveEnding(source, result.text),
  });
  let next = source;
  let applied = 0;
  let pending = findings;
  for (let pass = 0; pass < MAX_FIX_PASSES; pass += 1) {
    const list = pending ?? lint(next, lintOptionsForFixPass(options)).findings;
    pending = undefined;
    const once = applyFixesOnce(next, list);
    if (once.applied === 0 || once.text === next) {
      return finish({ text: next, applied });
    }
    next = once.text;
    applied += once.applied;
  }
  const extra = applyFixesOnce(next, lint(next, lintOptionsForFixPass(options)).findings);
  if (extra.applied > 0 && extra.text !== next) {
    return finish({
      text: next,
      applied,
      warning: `자동 수정을 ${MAX_FIX_PASSES}회 적용했지만 아직 바뀌는 부분이 있어 멈췄습니다.`,
    });
  }
  return finish({ text: next, applied });
}

function lintOptionsForFixPass(options: LintOptions): LintOptions {
  if (options.only?.length) return options;
  const only = loadRuleSources().filter((rule) => rule.fix).map((rule) => rule.id);
  return { ...options, only };
}

function fixRank(ruleId: string): number {
  const index = (FIX_ORDER as readonly string[]).indexOf(ruleId);
  return index === -1 ? FIX_ORDER.length : index;
}

/** 활용이 결정적인 규칙, 또는 대안이 하나인 replace만 자동 적용합니다. */
export function isSafeAutofix(finding: Finding): boolean {
  const fix = finding.fix;
  if (!fix) return false;
  if (fix.type === "ganeunghada" || fix.type === "doeeojida") return true;
  if (fix.type === "replace") {
    return finding.suggestions.length === 1 && Boolean(fix.pattern) && typeof fix.with === "string";
  }
  return false;
}

function applyFixesOnce(text: string, findings: Finding[]): { text: string; applied: number } {
  const cover = new Uint8Array(text.length);
  const chosen: Finding[] = [];
  const ranked = findings
    .filter((finding) => isSafeAutofix(finding))
    .sort((a, b) => fixRank(a.ruleId) - fixRank(b.ruleId) || b.index - a.index);
  for (const finding of ranked) {
    const start = finding.index;
    const end = finding.index + finding.length;
    if (start < 0 || end > text.length || start >= end) continue;
    let blocked = false;
    for (let i = start; i < end; i += 1) {
      if (cover[i]) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    chosen.push(finding);
    cover.fill(1, start, end);
  }
  const edits: Array<{ start: number; end: number; replacement: string }> = [];
  for (const finding of chosen) {
    const change = applyFindingFix(text, finding);
    if (change) edits.push(change);
  }
  edits.sort((a, b) => a.start - b.start);
  const parts: string[] = [];
  let cursor = 0;
  let applied = 0;
  for (const edit of edits) {
    if (edit.start < cursor) continue;
    parts.push(text.slice(cursor, edit.start));
    parts.push(edit.replacement);
    cursor = edit.end;
    applied += 1;
  }
  parts.push(text.slice(cursor));
  return { text: parts.join(""), applied };
}
