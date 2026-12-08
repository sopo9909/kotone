import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyFixes, findingsAtOrAbove, formatJson, lint } from "../src/index.js";

const samplePath = join(dirname(fileURLToPath(import.meta.url)), "../../../examples/ai-sounding.txt");

describe("lint engine", () => {
  it("reports line and column for a known span", () => {
    const text = "문제가 되어지고 있다.";
    const result = lint(text);
    const hit = result.findings.find((finding) => finding.ruleId === "KT005");
    expect(hit).toBeDefined();
    expect(hit?.matchedText).toMatch(/^되어지/);
    expect(hit?.line).toBe(1);
    expect(hit?.column).toBe(5);
  });

  it("applies the 되어지다 fix", () => {
    const text = "문제가 되어지고 있다.";
    const result = lint(text);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.applied).toBeGreaterThan(0);
    expect(fixed.text).toBe("문제가 되고 있다.");
  });

  it("serializes JSON without dropping location fields", () => {
    const result = lint("신청하는 것이 가능하다.");
    const parsed = JSON.parse(formatJson(result, "demo.txt")) as {
      findings: Array<{ line: number; ruleId: string }>;
    };
    expect(parsed.findings[0]?.line).toBe(1);
    expect(parsed.findings.some((finding) => finding.ruleId === "KT004")).toBe(true);
  });

  it("respects fail-on severity ranks", () => {
    const result = lint("이 문제에 대해 설명하겠습니다.");
    expect(findingsAtOrAbove(result.findings, "error")).toEqual([]);
    expect(findingsAtOrAbove(result.findings, "info").length).toBeGreaterThan(0);
    expect(findingsAtOrAbove(result.findings, "never")).toEqual([]);
  });

  it("lowers formal-register rules to info with style formal", () => {
    const text = "위원회에 의하여 결정되었다.";
    const casual = lint(text, { only: ["KT014"] });
    expect(casual.findings[0]?.severity).toBe("warning");
    const formal = lint(text, { only: ["KT014"], style: "formal" });
    expect(formal.findings[0]?.severity).toBe("info");
  });

  it("flags many patterns in the fixture essay", () => {
    const text = readFileSync(samplePath, "utf8");
    const result = lint(text);
    expect(result.stats.total).toBeGreaterThanOrEqual(8);
    const ids = new Set(result.findings.map((finding) => finding.ruleId));
    expect(ids.has("KT009")).toBe(true);
    expect(ids.has("KT028")).toBe(true);
  });
});
