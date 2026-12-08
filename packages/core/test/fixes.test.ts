import { describe, expect, it } from "vitest";
import { applyFixes, lint, toEulSuStem } from "../src/index.js";

describe("KT004 auto-fix conjugation", () => {
  it("turns 향상시키는 것이 가능하다 into 향상시킬 수 있다", () => {
    const text = "사용자 경험을 향상시키는 것이 가능하다.";
    const result = lint(text, { only: ["KT004"] });
    const fixed = applyFixes(text, result.findings);
    expect(fixed.applied).toBe(1);
    expect(fixed.text).toBe("사용자 경험을 향상시킬 수 있다.");
    expect(fixed.text).not.toContain("향상시키 수");
  });

  it("turns 신청하는 것이 가능하다 into 신청할 수 있다", () => {
    const text = "신청하는 것이 가능하다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT004"] }).findings);
    expect(fixed.text).toBe("신청할 수 있다.");
  });

  it("keeps 습니다 after 가능합니다", () => {
    const text = "변경하는 것이 가능합니다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT004"] }).findings);
    expect(fixed.text).toBe("변경할 수 있습니다.");
  });

  it("handles past 가능했습니다", () => {
    const text = "개선하는 것이 가능했습니다.";
    const result = lint(text, { only: ["KT004"] });
    expect(result.findings).toHaveLength(1);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toBe("개선할 수 있었습니다.");
  });

  it("does not auto-replace ㄷ-irregular 듣다 and suggests 들을 수 있다", () => {
    const text = "듣는 것이 가능하다.";
    const result = lint(text, { only: ["KT004"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.suggestions).toEqual(["들을 수 있다"]);
    expect(result.findings[0]?.suggestions.join(" ")).not.toMatch(/신청할 수 있다/);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.applied).toBe(0);
    expect(fixed.text).toBe(text);
  });

  it("does not auto-replace 르-irregular 자르다 and suggests 자를 수 있다", () => {
    const text = "자르는 것이 가능하다.";
    const result = lint(text, { only: ["KT004"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.suggestions).toEqual(["자를 수 있다"]);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.applied).toBe(0);
    expect(fixed.text).toBe(text);
  });

  it("does not auto-replace ㅂ-irregular 굽다 and suggests 구울 수 있다", () => {
    const text = "빵을 굽는 것이 가능하다.";
    const result = lint(text, { only: ["KT004"] });
    expect(result.findings[0]?.suggestions).toEqual(["구울 수 있다"]);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.applied).toBe(0);
    expect(fixed.text).toBe(text);
  });

  it("adds 을 after a 받침 stem", () => {
    const text = "값을 찾는 것이 가능하다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT004"] }).findings);
    expect(fixed.text).toBe("값을 찾을 수 있다.");
  });

  it("maps 할 수 있는 것이 가능하다 to 할 수 있다", () => {
    const text = "할 수 있는 것이 가능하다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT004"] }).findings);
    expect(fixed.text).toBe("할 수 있다.");
  });

  it("flags and fixes connective 가능하며", () => {
    const text = "추출하는 것이 가능하며 저장한다.";
    const result = lint(text, { only: ["KT004"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.suggestions).toEqual(["추출할 수 있으며"]);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toBe("추출할 수 있으며 저장한다.");
  });

  it("flags and fixes connective 가능하고", () => {
    const text = "변경하는 것이 가능하고 되돌린다.";
    const result = lint(text, { only: ["KT004"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.suggestions).toEqual(["변경할 수 있고"]);
    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toBe("변경할 수 있고 되돌린다.");
  });

  it("suggests the matched verb instead of a generic 신청할 수 있다", () => {
    const result = lint("추출하는 것이 가능하며 저장한다.", { only: ["KT004"] });
    expect(result.findings[0]?.suggestions[0]).toBe("추출할 수 있으며");
    expect(result.findings[0]?.suggestions.join(" ")).not.toMatch(/신청할 수 있다/);
  });

  it("flags and conjugates 가능하지만/하면/하도록", () => {
    const but = lint("개선하는 것이 가능하지만 늦다.", { only: ["KT004"] });
    expect(but.findings).toHaveLength(1);
    expect(but.findings[0]?.suggestions).toEqual(["개선할 수 있지만"]);
    expect(applyFixes("개선하는 것이 가능하지만 늦다.", but.findings).text).toBe(
      "개선할 수 있지만 늦다.",
    );
    const ifOk = lint("신청하는 것이 가능하면 오늘 한다.", { only: ["KT004"] });
    expect(ifOk.findings[0]?.suggestions).toEqual(["신청할 수 있으면"]);
    const so = lint("저장하는 것이 가능하도록 연다.", { only: ["KT004"] });
    expect(so.findings[0]?.suggestions).toEqual(["저장할 수 있도록"]);
  });
});

describe("KT005 auto-fix conjugation", () => {
  it("maps 되어지고 to 되고", () => {
    const text = "문제가 되어지고 있다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT005"] }).findings);
    expect(fixed.text).toBe("문제가 되고 있다.");
  });

  it("maps 되어진다 to 된다", () => {
    const text = "기록이 되어진다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT005"] }).findings);
    expect(fixed.text).toBe("기록이 된다.");
  });

  it("maps 되어졌다 to 되었다", () => {
    const text = "결정되어졌다.";
    const fixed = applyFixes(text, lint(text, { only: ["KT005"] }).findings);
    expect(fixed.text).toBe("결정되었다.");
  });

  it("maps 되어질 to 될", () => {
    const text = "처리되어질 예정이다.";
    const result = lint(text, { only: ["KT005"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.matchedText).toBe("되어질");
    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toBe("처리될 예정이다.");
  });

  it("maps 되어집니다 to 됩니다", () => {
    const text = "파일로 저장되어집니다.";
    const result = lint(text, { only: ["KT005"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.matchedText).toBe("되어집니다");
    const fixed = applyFixes(text, result.findings);
    expect(fixed.text).toBe("파일로 저장됩니다.");
  });
});

describe("toEulSuStem", () => {
  it("adds ㄹ when there is no 받침", () => {
    expect(toEulSuStem("향상시키")).toBe("향상시킬");
    expect(toEulSuStem("신청하")).toBe("신청할");
  });

  it("adds 을 when there is a 받침", () => {
    expect(toEulSuStem("찾")).toBe("찾을");
  });

  it("returns null for uncertain irregulars", () => {
    expect(toEulSuStem("듣")).toBeNull();
    expect(toEulSuStem("굽")).toBeNull();
    expect(toEulSuStem("잇")).toBeNull();
    expect(toEulSuStem("좋")).toBeNull();
    expect(toEulSuStem("자르")).toBeNull();
  });
});
