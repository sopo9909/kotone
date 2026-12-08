import { getRule, listRules } from "./engine.js";

export function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const grid = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i += 1) grid[i]![0] = i;
  for (let j = 0; j < cols; j += 1) grid[0]![j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      grid[i]![j] = Math.min(grid[i - 1]![j]! + 1, grid[i]![j - 1]! + 1, grid[i - 1]![j - 1]! + cost);
    }
  }
  return grid[a.length]![b.length]!;
}

export function suggestRuleIds(query: string, limit = 3): string[] {
  const needle = query.trim();
  if (!needle) return [];
  const scored = listRules().map((rule) => ({
    id: rule.id,
    d: Math.min(levenshtein(needle.toUpperCase(), rule.id), levenshtein(needle, rule.name)),
  }));
  scored.sort((a, b) => a.d - b.d || a.id.localeCompare(b.id));
  return [...new Set(scored.filter((row) => row.d > 0 && row.d <= 3).map((row) => row.id))].slice(0, limit);
}

export function unknownRuleMessage(id: string): string {
  const suggestions = suggestRuleIds(id);
  const hint = suggestions.length > 0 ? `\n비슷한 규칙: ${suggestions.join(", ")}` : "";
  return `알 수 없는 규칙입니다: ${id}${hint}\n사용법은 kotone --help 또는 list_korean_rules 를 보세요.`;
}

export function firstUnknownRule(ids: string[]): string | undefined {
  for (const id of ids) {
    if (!getRule(id)) return id;
  }
  return undefined;
}