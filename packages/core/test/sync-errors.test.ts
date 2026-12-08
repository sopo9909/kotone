import { describe, expect, it } from "vitest";
import { collectSyncProblems } from "../../../scripts/write-rules.mjs";

function stubRule(id: string, pattern: string) {
  return {
    id,
    name: id.toLowerCase(),
    severity: "info",
    category: "translationese",
    description: "test",
    reason: "test",
    suggestions: ["x"],
    examples: { hit: [pattern], miss: ["오늘은 비가 온다."] },
    matcher: { type: "regex", pattern, flags: "g" },
  };
}

describe("rules:sync collects errors", () => {
  it("reports overlap and ReDoS together instead of stopping at overlap", () => {
    const problems = collectSyncProblems([
      stubRule("KT901", "되어지"),
      stubRule("KT902", "되어지"),
      stubRule("KT903", "(a+)+b"),
    ]);
    const blob = problems.join("\n");
    expect(blob).toMatch(/overlap/i);
    expect(blob).toMatch(/ReDoS|nested quantifier/i);
    expect(blob).toMatch(/expected >= 30 rules/);
  });
});
