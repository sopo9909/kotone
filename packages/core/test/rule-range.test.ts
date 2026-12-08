import { describe, expect, it } from "vitest";
import { applyGeneratedRanges, rangeDriftInText, ruleRangeFromRules } from "../../../scripts/rule-range.mjs";
import { readRules } from "../../../scripts/rule-files.mjs";
import { overlapReport, unexpectedOverlaps } from "../../../scripts/rule-overlap.mjs";

describe("generated rule range", () => {
  const range = ruleRangeFromRules(readRules());

  it("matches JSON first/last id and count", () => {
    expect(range.count).toBe(readRules().length);
    expect(range.first).toMatch(/^KT\d{3}$/);
    expect(range.last).toMatch(/^KT\d{3}$/);
    expect(range.label).toBe(`${range.first}–${range.last}`);
    expect(range.badge).toBe(`rules-${range.count}`);
  });

  it("rewrites badges and KT ranges from JSON", () => {
    const src = "[![rules](https://img.shields.io/badge/rules-1-1c1714)](x) Pack restates KT000–KT000. 9 data-driven rules";
    const next = applyGeneratedRanges(src, range);
    expect(next).toContain(`badge/${range.badge}`);
    expect(next).toContain(range.label);
    expect(next).toContain(`${range.count} data-driven rules`);
    expect(rangeDriftInText("README.md", next, range)).toEqual([]);
  });

  it("reports drift when a badge is wrong", () => {
    const hits = rangeDriftInText("README.md", "badge/rules-1", range);
    expect(hits.some((line) => line.includes("badge"))).toBe(true);
  });
});

describe("catalog overlap", () => {
  it("has no unexpected pairs (JSON edits after scaffold still fail)", () => {
    const report = overlapReport(readRules());
    expect(report.unexpected, report.unexpected.join(", ")).toEqual([]);
    expect(report.stale, report.stale.join(", ")).toEqual([]);
  });

  it("catches 함에 있어서 colliding with KT003 after a JSON-only edit", () => {
    const rules = [
      ...readRules(),
      {
        id: "KT999",
        matcher: { type: "regex", pattern: "함에 있어서", flags: "g" },
        examples: { hit: ["교육함에 있어서 신뢰가 중요하다."], miss: [] },
      },
    ];
    expect(unexpectedOverlaps(rules).some((pair) => pair.includes("KT999") && pair.includes("KT003"))).toBe(true);
  });
});
