import { describe, expect, it } from "vitest";
import {
  applyFindingFix,
  applyFixes,
  formatFixDiff,
  isSafeAutofix,
  lint,
  type Finding,
} from "../src/index.js";

describe("autofix span positions", () => {
  it("keeps finding.index aligned with matchedText on overlapping KT014+KT005", () => {
    const text = "팀에 의해 계획이 되어졌고 끝났다.";
    const result = lint(text);
    const kt014 = result.findings.find((finding) => finding.ruleId === "KT014");
    const kt005 = result.findings.find((finding) => finding.ruleId === "KT005");
    expect(kt014).toBeTruthy();
    expect(kt005).toBeTruthy();
    expect(text.slice(kt014!.index, kt014!.index + kt014!.length)).toBe(kt014!.matchedText);
    expect(text.slice(kt005!.index, kt005!.index + kt005!.length)).toBe(kt005!.matchedText);
    expect(kt014!.index + kt014!.length).toBeGreaterThan(kt005!.index);

    expect(isSafeAutofix(kt014!)).toBe(false);
    expect(isSafeAutofix(kt005!)).toBe(true);
    const change = applyFindingFix(text, kt005!);
    expect(change).toBeTruthy();
    expect(change!.start).toBe(kt005!.index);
    expect(text.slice(change!.start, change!.end)).toMatch(/^되어졌/);

    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toContain("되었");
    expect(fixed.text).not.toContain("되어졌");
    expect(fixed.text).toContain("팀에 의해");
  });

  it("applies two non-overlapping replace fixes without shifting the later span twice", () => {
    const text = "고객으로부터의 요청과 직원으로부터의 제보다.";
    const result = lint(text, { only: ["KT039"] });
    expect(result.findings).toHaveLength(2);
    const [first, second] = result.findings;
    expect(first && second).toBeTruthy();
    expect(first!.index).toBeLessThan(second!.index);
    expect(text.slice(first!.index, first!.index + first!.length)).toBe(first!.matchedText);
    expect(text.slice(second!.index, second!.index + second!.length)).toBe(second!.matchedText);

    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toBe("고객의 요청과 직원의 제보다.");
    expect(fixed.applied).toBe(2);
  });

  it("does not auto-fix 서울로부터의 거리", () => {
    const text = "서울로부터의 거리를 쟀다.";
    expect(lint(text, { only: ["KT039"] }).findings).toEqual([]);
    expect(applyFixes(text).text).toBe(text);
  });

  it("does not auto-apply a replace rule with more than one suggestion", () => {
    const text = "고객으로부터의 요청이다.";
    const result = lint(text, { only: ["KT039"] });
    const finding = result.findings[0];
    expect(finding).toBeTruthy();
    const unsafe: Finding = { ...finding!, suggestions: ["고객의 요청", "고객 요청"] };
    expect(isSafeAutofix(unsafe)).toBe(false);
    expect(applyFixes(text, [unsafe]).text).toBe(text);
  });

  it("formatFixDiff uses original-line hunk positions", () => {
    const before = "오늘은 맑다.\n기록이 되어지는 경우가 있습니다.\n끝.\n";
    const after = applyFixes(before).text;
    const diff = formatFixDiff("draft.txt", before, after);
    expect(diff).toMatch(/^--- draft\.txt\n\+\+\+ draft\.txt\n/);
    expect(diff).toMatch(/@@ 2줄 @@/);
    expect(diff).toContain("-기록이 되어지는 경우가 있습니다.");
    expect(diff).toContain("+기록이 되는 경우가 있습니다.");
    expect(diff).not.toContain("오늘은 맑다");
  });

  it("formatFixDiff is empty when nothing changed", () => {
    expect(formatFixDiff("a.txt", "오늘은 맑다.\n", "오늘은 맑다.\n")).toBe("");
  });
});
