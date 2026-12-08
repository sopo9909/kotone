import { describe, expect, it } from "vitest";
import { firstUnknownRule, suggestRuleIds, unknownRuleMessage } from "../src/ids.js";

describe("unknown rule ids", () => {
  it("suggests nearby ids for KT999", () => {
    const hints = suggestRuleIds("KT999");
    expect(hints.length).toBeGreaterThan(0);
    expect(hints.every((id) => /^KT\d{3}$/.test(id))).toBe(true);
  });

  it("explains the unknown id in Korean", () => {
    expect(unknownRuleMessage("KT999")).toMatch(/알 수 없는 규칙입니다: KT999/);
    expect(unknownRuleMessage("KT999")).toMatch(/비슷한 규칙/);
  });

  it("returns the first id that is not in the catalog", () => {
    expect(firstUnknownRule(["KT004", "KT999"])).toBe("KT999");
    expect(firstUnknownRule(["KT004"])).toBeUndefined();
  });
});
