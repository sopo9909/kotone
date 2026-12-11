export type Severity = "error" | "warning" | "info";
export type Category = "translationese" | "ai-style" | "redundancy";

export type Matcher =
  | {
      type: "regex";
      pattern: string;
      flags?: string;
      skipIf?: string;
      skipAround?: string;
      skipAroundFormal?: string;
      requireAround?: string;
    }
  | {
      type: "density";
      pattern: string;
      flags?: string;
      min: number;
      collapse?: boolean;
      skipAround?: string;
    }
  | {
      type: "paragraph-density";
      pattern: string;
      flags?: string;
      min: number;
      requireAround?: string;
      skipMostlyPast?: boolean;
    }
  | { type: "sentence-start"; pattern: string; flags?: string }
  | { type: "punctuation"; items: Array<{ char: string; min: number }> }
  | { type: "consecutive-ending"; ending: string; min: number }
  | { type: "triple-list" }
  | { type: "any"; matchers: Matcher[] };

export type RuleFix =
  | { type: "replace"; pattern: string; with: string }
  | { type: "ganeunghada" }
  | { type: "doeeojida" };

export interface RuleSource {
  id: string;
  name: string;
  category: Category;
  severity: Severity;
  description: string;
  reason: string;
  suggestions: string[];
  matcher: Matcher;
  fix?: RuleFix;
  examples: {
    hit: string[];
    miss: string[];
  };
}

export interface Location {
  index: number;
  length: number;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  /** 1-based column in UTF-16 code units (editor ranges). `column` is Unicode code points. */
  columnUtf16: number;
  endColumnUtf16: number;
}

export interface Finding extends Location {
  ruleId: string;
  name: string;
  category: Category;
  severity: Severity;
  description: string;
  reason: string;
  suggestions: string[];
  matchedText: string;
  fix?: RuleFix;
}

export type LintStyle = "default" | "formal";

export interface LintOptions {
  disable?: string[];
  only?: string[];
  /** formal: 법률·공문·기사. KT001·002·014·015·016·018을 info로 낮춘다. 공문·신문 관용구는 skipAroundFormal로 숨긴다. 장르 자동 감지 없음. */
  style?: LintStyle;
}

export interface LintStats {
  error: number;
  warning: number;
  info: number;
  total: number;
}

export interface LintResult {
  findings: Finding[];
  stats: LintStats;
  text: string;
}

export interface ApplyFixesResult {
  text: string;
  applied: number;
  warning?: string;
}

export const SEVERITY_RANK: Record<Severity, number> = {
  error: 2,
  warning: 1,
  info: 0,
};
