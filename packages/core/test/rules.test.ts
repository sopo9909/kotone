import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getRule, lint, listRules } from "../src/index.js";

const rulesDir = join(dirname(fileURLToPath(import.meta.url)), "../rules");

describe("rule catalog", () => {
  const rules = listRules();

  it("ships at least 30 rules with unique ids", () => {
    expect(rules.length).toBeGreaterThanOrEqual(45);
    expect(rules.length).toBeLessThanOrEqual(55);
    const ids = rules.map((rule) => rule.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("loads every JSON rule file", () => {
    const files = readdirSync(rulesDir).filter((name) => /^KT\d{3}-.+\.json$/.test(name));
    expect(files.length).toBe(rules.length);
    for (const rule of rules) {
      expect(files.some((name) => name.startsWith(`${rule.id}-`))).toBe(true);
    }
  });

  it("requires examples, reason, and suggestions on every rule", () => {
    for (const rule of rules) {
      expect(rule.examples.hit.length).toBeGreaterThanOrEqual(2);
      expect(rule.examples.miss.length).toBeGreaterThanOrEqual(2);
      if (Number(rule.id.slice(2)) >= 39 && Number(rule.id.slice(2)) <= 50) {
        expect(rule.examples.miss.length, `${rule.id} miss`).toBeGreaterThanOrEqual(6);
      }
      expect(rule.suggestions.length).toBeGreaterThanOrEqual(1);
      expect(rule.reason.length).toBeGreaterThan(10);
    }
  });

  it("prose suggestions do not trip other rules", () => {
    for (const rule of rules) {
      for (const suggestion of rule.suggestions) {
        if (isInstructionSuggestion(suggestion)) continue;
        const others = lint(suggestion).findings.filter((finding) => finding.ruleId !== rule.id);
        expect(
          others.map((finding) => `${finding.ruleId}:${finding.matchedText}`),
          `${rule.id} 제안 «${suggestion}»`,
        ).toEqual([]);
      }
    }
  });
});

describe("per-rule examples", () => {
  for (const rule of listRules()) {
    describe(`${rule.id} ${rule.name}`, () => {
      for (const sample of rule.examples.hit) {
        it(`flags: ${truncate(sample)}`, () => {
          const result = lint(sample, { only: [rule.id] });
          expect(result.findings.length, `expected a hit in: ${sample}`).toBeGreaterThan(0);
          expect(result.findings.every((finding) => finding.ruleId === rule.id)).toBe(true);
        });
      }
      for (const sample of rule.examples.miss) {
        it(`ignores: ${truncate(sample)}`, () => {
          const result = lint(sample, { only: [rule.id] });
          expect(result.findings, `false positive in: ${sample}`).toEqual([]);
        });
      }
    });
  }
});

describe("engine options", () => {
  it("disables a rule by id", () => {
    const text = "교육에 있어서 가장 중요한 것은 신뢰다.";
    expect(lint(text).findings.some((finding) => finding.ruleId === "KT003")).toBe(true);
    expect(lint(text, { disable: ["KT003"] }).findings.some((finding) => finding.ruleId === "KT003")).toBe(
      false,
    );
  });

  it("looks up rules by id or name", () => {
    expect(getRule("KT005")?.name).toBe("doeeojida");
    expect(getRule("doeeojida")?.id).toBe("KT005");
  });
});

function isInstructionSuggestion(text: string): boolean {
  return /[→()]/.test(text) || /삭제|남기기|생략|합치기|쪼개기|바꾸기|받기|쓰기|섞기|나누기/.test(text);
}

function truncate(value: string): string {
  return value.length > 42 ? `${value.slice(0, 42)}…` : value;
}
