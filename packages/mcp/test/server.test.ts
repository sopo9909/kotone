import { describe, expect, it } from "vitest";
import { lintPayload, TOOL_LINT, TOOL_LIST } from "../src/server.js";

describe("MCP lint payload", () => {
  it("returns findings for translationese", () => {
    const payload = lintPayload("신청하는 것이 가능하다.");
    expect(payload.stats.total).toBeGreaterThan(0);
    expect(payload.findings.some((finding) => finding.ruleId === "KT004")).toBe(true);
    expect(payload.findings[0]).toHaveProperty("reason");
    expect(payload.findings[0]).toHaveProperty("suggestions");
    expect(payload.findings[0]).toHaveProperty("line");
  });

  it("honors disable", () => {
    const payload = lintPayload("신청하는 것이 가능하다.", ["KT004"]);
    expect(payload.findings.every((finding) => finding.ruleId !== "KT004")).toBe(true);
  });

  it("exports tool names used in docs", () => {
    expect(TOOL_LINT).toBe("lint_korean_text");
    expect(TOOL_LIST).toBe("list_korean_rules");
  });
});
