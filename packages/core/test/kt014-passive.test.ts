import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

const hits = [
  "위원회에 의해 마련된 계획이다.",
  "일정은 태풍에 의해 미뤄지는 중이다.",
  "창이 바람에 의해 깨어진 뒤였다.",
  "옷이 비에 의해 적셔진 채였다.",
  "요청이 시스템에 의해 처리되는 방식이다.",
];

const misses = [
  "법령에 의하여 제출한다.",
  "주무관에 의해 허가되었다.",
  "뉴스에 의하면 내일 비가 온다.",
];

describe("KT014 extended passive endings", () => {
  for (const text of hits) {
    it(`hits: ${text}`, () => {
      const result = lint(text, { only: ["KT014"] });
      expect(result.findings.some((finding) => finding.ruleId === "KT014"), text).toBe(true);
    });
  }

  for (const text of misses) {
    it(`misses: ${text}`, () => {
      expect(lint(text, { only: ["KT014"] }).findings, text).toEqual([]);
    });
  }
});
