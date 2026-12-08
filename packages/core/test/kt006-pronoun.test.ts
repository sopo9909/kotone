import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

const novelStairs =
  "그녀는 계단을 오르다 말고 뒤를 보았다. 그녀는 주머니 속 열쇠를 꺼냈다.";

const translationExpo =
  "그녀는 고객의 니즈를 반영한다. 그는 서비스를 통해 개선할 수 있다.";

describe("KT006 she/he repetition vs novel", () => {
  it("does not flag a novel paragraph that only repeats 그녀는 in the past", () => {
    expect(lint(novelStairs, { only: ["KT006"] }).findings).toEqual([]);
  });

  it("does not flag past-narrative 그녀는/그는 pairs", () => {
    expect(lint("그녀는 문을 열었다. 그는 뒤를 따랐다.", { only: ["KT006"] }).findings).toEqual([]);
    expect(lint("그녀는 말했다. 그녀는 곧 자리를 떴다.", { only: ["KT006"] }).findings).toEqual([]);
  });

  it("flags translation exposition that repeats 그녀는/그는 with 수 있다/통해/한다", () => {
    const result = lint(translationExpo, { only: ["KT006"] });
    expect(result.findings.length).toBeGreaterThanOrEqual(2);
    expect(result.findings.every((finding) => finding.ruleId === "KT006")).toBe(true);
    expect(result.findings.every((finding) => finding.severity === "info")).toBe(true);
  });

  it("still flags a single expository 그녀", () => {
    const result = lint("그녀는 사용자의 니즈를 반영한다.", { only: ["KT006"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.severity).toBe("info");
  });

  it("lets a one-shot novel 그녀는 pass", () => {
    expect(lint("그녀는 계단을 오르다 말고 뒤를 보았다.", { only: ["KT006"] }).findings).toEqual([]);
  });

  it("lets a one-shot 그는 pass", () => {
    expect(lint("그는 문을 열었다.", { only: ["KT006"] }).findings).toEqual([]);
  });
});
