import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

describe("markdown and ignore comments", () => {
  it("skips fenced code blocks", () => {
    const text = ["본문은 괜찮다.", "```", "신청하는 것이 가능하다.", "```", ""].join("\n");
    expect(lint(text, { only: ["KT004"] }).findings).toEqual([]);
  });

  it("skips inline code", () => {
    expect(lint("예: `신청하는 것이 가능하다.`", { only: ["KT004"] }).findings).toEqual([]);
  });

  it("skips URLs", () => {
    expect(
      lint("참고: https://example.com/신청하는-것이-가능하다.html 끝.", { only: ["KT004"] }).findings,
    ).toEqual([]);
  });

  it("skips markdown block quotes", () => {
    const text = "본문.\n> 교육에 있어서 신뢰가 중요하다.\n";
    expect(lint(text, { only: ["KT003"] }).findings).toEqual([]);
  });

  it("honors <!-- kotone-disable-next-line -->", () => {
    const text = "<!-- kotone-disable-next-line -->\n신청하는 것이 가능하다.\n";
    expect(lint(text, { only: ["KT004"] }).findings).toEqual([]);
  });

  it("honors <!-- kotone-disable-next-line KT004 --> for that rule only", () => {
    const text = "<!-- kotone-disable-next-line KT004 -->\n신청하는 것이 가능하다. 교육에 있어서 신뢰가 중요하다.\n";
    const result = lint(text, { only: ["KT004", "KT003"] });
    expect(result.findings.some((finding) => finding.ruleId === "KT004")).toBe(false);
    expect(result.findings.some((finding) => finding.ruleId === "KT003")).toBe(true);
  });

  it("still flags prose outside ignored spans", () => {
    const text = "신청하는 것이 가능하다.\n```\n되어지는 기록\n```\n";
    expect(lint(text, { only: ["KT004"] }).findings.length).toBeGreaterThan(0);
    expect(lint(text, { only: ["KT005"] }).findings).toEqual([]);
  });
});
