import { describe, expect, it } from "vitest";
import { applyFixes, chooseFixPayload, fixHunks, FIX_ORDER, lint, listRules, MAX_FIX_PASSES } from "../src/index.js";

/** 자동 치환이 남기면 안 되는 비문 조각. */
const UNGRAMMATICAL = /시키 수|다르할|만드할|듣할|되어지/;

const GOLDEN: Array<{ text: string; after: string }> = [
  { text: "사용자 경험을 향상시키는 것이 가능하다.", after: "사용자 경험을 향상시킬 수 있다." },
  { text: "신청하는 것이 가능하다.", after: "신청할 수 있다." },
  { text: "변경하는 것이 가능합니다.", after: "변경할 수 있습니다." },
  { text: "개선하는 것이 가능했습니다.", after: "개선할 수 있었습니다." },
  { text: "추출하는 것이 가능하며 저장한다.", after: "추출할 수 있으며 저장한다." },
  { text: "변경하는 것이 가능하고 되돌린다.", after: "변경할 수 있고 되돌린다." },
  { text: "개선하는 것이 가능하지만 늦다.", after: "개선할 수 있지만 늦다." },
  { text: "문제가 되어지고 있다.", after: "문제가 되고 있다." },
  { text: "기록이 되어진다.", after: "기록이 된다." },
  { text: "결정되어졌다.", after: "결정되었다." },
  { text: "처리되어질 예정이다.", after: "처리될 예정이다." },
  { text: "파일로 저장되어집니다.", after: "파일로 저장됩니다." },
  { text: "되어지는 것이 가능하다.", after: "될 수 있다." },
  { text: "기록이 되어지는 것이 가능합니다.", after: "기록이 될 수 있습니다." },
  { text: "문제가 되어지고 개선하는 것이 가능하다.", after: "문제가 되고 개선할 수 있다." },
  { text: "고객으로부터의 요청이다.", after: "고객의 요청이다." },
  { text: "본사는 서울에 위치하고 있다.", after: "본사는 서울에 있다." },
];

const SUGGESTION_ONLY: string[] = [
  "듣는 것이 가능하다.",
  "다르는 것이 가능하다.",
  "다른 것이 가능하다.",
  "굽는 것이 가능하다.",
  "짓는 것이 가능하다.",
  "좋은 것이 가능하다.",
];

describe("auto-fix inventory", () => {
  it("only single-alternative safe rules ship an auto-fix", () => {
    const auto = listRules().filter((rule) => rule.fix);
    const ids = auto.map((rule) => rule.id).sort();
    expect(ids).toEqual(["KT004", "KT005", "KT039", "KT044"]);
    for (const rule of auto) {
      if (rule.fix?.type === "replace") expect(rule.suggestions).toHaveLength(1);
    }
  });
});

describe("auto-fix golden (no ungrammatical output)", () => {
  for (const row of GOLDEN) {
    it(`${row.text} → ${row.after}`, () => {
      const result = lint(row.text);
      const fixed = applyFixes(row.text, result.findings);
      expect(fixed.text).toBe(row.after);
      expect(fixed.text).not.toMatch(UNGRAMMATICAL);
    });
  }

  for (const text of SUGGESTION_ONLY) {
    it(`does not auto-replace uncertain ${text}`, () => {
      const result = lint(text, { only: ["KT004"] });
      expect(result.findings.length).toBeGreaterThan(0);
      const fixed = applyFixes(text, result.findings);
      expect(fixed.applied).toBe(0);
      expect(fixed.text).toBe(text);
    });
  }
});

describe("auto-fix idempotency", () => {
  it("applies KT005 before KT004", () => {
    expect(FIX_ORDER[0]).toBe("KT005");
    expect(FIX_ORDER[1]).toBe("KT004");
    expect(MAX_FIX_PASSES).toBe(5);
  });

  it("is stable: fix(fix(x)) == fix(x)", () => {
    for (const row of GOLDEN) {
      const once = applyFixes(row.text);
      const twice = applyFixes(once.text);
      expect(twice.text, row.text).toBe(once.text);
      expect(once.text).toBe(row.after);
      expect(once.warning).toBeUndefined();
    }
  });

  it("does not leave 비문 when overlapping KT005 and KT004 fire", () => {
    const overlapping = GOLDEN.filter((row) => row.text.includes("되어지") && row.text.includes("가능"));
    expect(overlapping.length).toBeGreaterThanOrEqual(2);
    for (const row of overlapping) {
      const fixed = applyFixes(row.text);
      expect(fixed.text).not.toMatch(UNGRAMMATICAL);
      expect(fixed.text).toBe(row.after);
      expect(fixed.text).not.toMatch(/되어질/);
    }
  });
});

describe("trailing newline preservation", () => {
  it("keeps a final newline when the source has one", () => {
    const text = "신청하는 것이 가능하다.\n";
    expect(applyFixes(text).text).toBe("신청할 수 있다.\n");
  });

  it("does not add a final newline when the source has none", () => {
    const text = "신청하는 것이 가능하다.";
    expect(applyFixes(text).text).toBe("신청할 수 있다.");
    expect(applyFixes(text).text.endsWith("\n")).toBe(false);
  });

  it("keeps CRLF when the source uses it", () => {
    const text = "신청하는 것이 가능하다.\r\n";
    expect(applyFixes(text).text).toBe("신청할 수 있다.\r\n");
  });
});

describe("fix hunks", () => {
  it("returns only the changed span with a line number", () => {
    const before = "오늘은 맑다.\n신청하는 것이 가능하다.\n끝.\n";
    const after = applyFixes(before).text;
    const hunks = fixHunks(before, after);
    expect(hunks).toEqual([
      { line: 2, before: "신청하는 것이 가능하다.", after: "신청할 수 있다." },
    ]);
  });

  it("shrinks a long single line to the changed span", () => {
    const pad = "가".repeat(500);
    const before = `${pad}신청하는 것이 가능하다.${pad}`;
    const after = applyFixes(before).text;
    const hunks = fixHunks(before, after);
    expect(hunks).toHaveLength(1);
    expect(hunks[0]?.line).toBe(1);
    expect(hunks[0]?.before).toBe("신청하는 것이 가능하다.");
    expect(hunks[0]?.after).toBe("신청할 수 있다.");
    expect(hunks[0]?.before.length).toBeLessThan(40);
    expect(hunks[0]?.after.length).toBeLessThan(40);
  });

  it("keeps 20k one-line and multi-line diffs no larger than text, or falls back", () => {
    const oneLine = `${"가".repeat(10_000)}신청하는 것이 가능하다.${"가".repeat(10_000)}`;
    const manyLines = `${"오늘은 맑다.\n".repeat(2_500)}신청하는 것이 가능하다.\n`;
    expect(oneLine.length).toBeGreaterThan(20_000);
    expect(manyLines.length).toBeGreaterThan(20_000);

    for (const text of [oneLine, manyLines]) {
      const after = applyFixes(text).text;
      const payload = chooseFixPayload(text, after, "diff");
      const textSize = JSON.stringify(after).length;
      if (payload.returned === "diff") {
        expect(JSON.stringify(payload.hunks).length).toBeLessThanOrEqual(textSize);
      } else {
        expect(payload.returned).toBe("text");
        expect(payload.fixedText).toBe(after);
      }
    }
  });

  it("falls back to text when every line changes and the diff is larger", () => {
    const text = "신청하는 것이 가능하다.\n".repeat(1_600);
    expect(text.length).toBeGreaterThan(20_000);
    const after = applyFixes(text).text;
    const payload = chooseFixPayload(text, after, "diff");
    expect(payload.returned).toBe("text");
    expect(payload.fixedText).toBe(after);
    expect(payload.requested).toBe("diff");
  });
});
