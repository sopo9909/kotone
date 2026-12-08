import { describe, expect, it } from "vitest";
import { applyFixes, lint } from "../src/index.js";

/** 활용표: 입력 → 제안. 불규칙은 자동 치환하지 않는다. */
const SUGGESTION_TABLE: Array<{
  group: string;
  text: string;
  suggestion: string;
  autoFix: boolean;
}> = [
  { group: "ㄷ", text: "듣는 것이 가능하다.", suggestion: "들을 수 있다", autoFix: false },
  { group: "ㄷ", text: "걷는 것이 가능하다.", suggestion: "걸을 수 있다", autoFix: false },
  { group: "ㄷ", text: "묻는 것이 가능하다.", suggestion: "물을 수 있다", autoFix: false },
  { group: "ㄷ", text: "싣는 것이 가능하다.", suggestion: "실을 수 있다", autoFix: false },
  { group: "ㅂ", text: "돕는 것이 가능하다.", suggestion: "도울 수 있다", autoFix: false },
  { group: "ㅂ", text: "빵을 굽는 것이 가능하다.", suggestion: "구울 수 있다", autoFix: false },
  { group: "ㅅ", text: "짓는 것이 가능하다.", suggestion: "지을 수 있다", autoFix: false },
  { group: "ㅅ", text: "잇는 것이 가능하다.", suggestion: "이을 수 있다", autoFix: false },
  { group: "르", text: "다르는 것이 가능하다.", suggestion: "다를 수 있다", autoFix: false },
  { group: "르", text: "다른 것이 가능하다.", suggestion: "다를 수 있다", autoFix: false },
  { group: "르", text: "고르는 것이 가능하다.", suggestion: "고를 수 있다", autoFix: false },
  { group: "르", text: "부르는 것이 가능하다.", suggestion: "부를 수 있다", autoFix: false },
  { group: "르", text: "흐르는 것이 가능하다.", suggestion: "흐를 수 있다", autoFix: false },
  { group: "르", text: "모르는 것이 가능하다.", suggestion: "모를 수 있다", autoFix: false },
  { group: "ㅎ", text: "좋은 것이 가능하다.", suggestion: "좋을 수 있다", autoFix: false },
  { group: "으 탈락", text: "쓰는 것이 가능하다.", suggestion: "쓸 수 있다", autoFix: true },
  { group: "으 탈락", text: "뜨는 것이 가능하다.", suggestion: "뜰 수 있다", autoFix: true },
  { group: "ㄹ 탈락", text: "만드는 것이 가능하다.", suggestion: "만들 수 있다", autoFix: true },
  { group: "ㄹ 탈락", text: "아는 것이 가능하다.", suggestion: "알 수 있다", autoFix: true },
];

describe("KT004 irregular suggestion table", () => {
  for (const row of SUGGESTION_TABLE) {
    it(`${row.group}: ${row.text} → ${row.suggestion}`, () => {
      const result = lint(row.text, { only: ["KT004"] });
      expect(result.findings, row.text).toHaveLength(1);
      expect(result.findings[0]?.suggestions).toEqual([row.suggestion]);
      expect(result.findings[0]?.suggestions.join(" ")).not.toMatch(/신청할 수 있다/);
      expect(result.findings[0]?.suggestions.join(" ")).not.toMatch(/다르할/);
      const fixed = applyFixes(row.text, result.findings);
      if (row.autoFix) {
        expect(fixed.applied).toBe(1);
        expect(fixed.text).toContain(row.suggestion);
      } else {
        expect(fixed.applied).toBe(0);
        expect(fixed.text).toBe(row.text);
      }
    });
  }

  it("does not flag 그런 것이 가능하다 (demonstrative, not ㅎ)", () => {
    const result = lint("그런 것이 가능하다.", { only: ["KT004"] });
    expect(result.findings).toEqual([]);
  });
});
