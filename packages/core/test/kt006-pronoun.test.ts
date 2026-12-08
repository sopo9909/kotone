import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

describe("KT006 she/he repetition vs novel once", () => {
  it("flags 그녀는 and 그는 in the same paragraph without expository keywords", () => {
    const text = "그녀는 문을 열었다. 그는 뒤를 따랐다.";
    const result = lint(text, { only: ["KT006"] });
    expect(result.findings.length).toBeGreaterThanOrEqual(2);
    expect(result.findings.every((finding) => finding.ruleId === "KT006")).toBe(true);
  });

  it("flags two 그녀는 in one paragraph (translation prose)", () => {
    const text = "그녀는 말했다. 그녀는 곧 자리를 떴다.";
    expect(lint(text, { only: ["KT006"] }).findings.length).toBeGreaterThanOrEqual(2);
  });

  it("still flags a single expository 그녀", () => {
    const result = lint("그녀는 사용자의 니즈를 반영한다.", { only: ["KT006"] });
    expect(result.findings).toHaveLength(1);
  });

  it("lets a one-shot novel 그녀는 pass", () => {
    expect(lint("그녀는 계단을 오르다 말고 뒤를 보았다.", { only: ["KT006"] }).findings).toEqual([]);
  });

  it("lets a one-shot 그는 pass", () => {
    expect(lint("그는 문을 열었다.", { only: ["KT006"] }).findings).toEqual([]);
  });
});
