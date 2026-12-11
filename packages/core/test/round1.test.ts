import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ruleCount } from "../../../scripts/rule-files.mjs";
import { lint, listRules } from "../src/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

/** Round-1 tester phrases: must fire the named rule (and not be empty). */
const hits: Array<[string, string]> = [
  ["KT004", "개선하는 것이 가능하지만 시간이 걸린다."],
  ["KT004", "신청하는 것이 가능하면 오늘 한다."],
  ["KT004", "저장하는 것이 가능하도록 권한을 연다."],
  ["KT004", "듣는 것이 가능하다."],
  ["KT036", "주저하지 마시고 연락 주시기 바랍니다."],
  ["KT028", "본 보고서에서는 결과를 정리한다."],
  ["KT028", "본고에서는 방법을 설명한다."],
  ["KT028", "다음으로 살펴보겠습니다."],
  ["KT028", "그 원인을 살펴보고자 합니다."],
  ["KT028", "사용법을 알아보겠습니다."],
  ["KT037", "그것은 중요하다. 이것은 핵심이다."],
  ["KT022", "완료로 간주되어야 한다."],
  ["KT022", "사실로 간주된다."],
  ["KT013", "더 빠르게, 더 스마트하게, 그리고 더 아름답게 만든다."],
  ["KT020", "솔루션을 제공합니다."],
  ["KT020", "인사이트를 제공합니다."],
  ["KT020", "시너지 창출을 목표로 한다."],
  ["KT038", "상기한 바와 같이 절차를 따른다."],
  ["KT038", "타당한 것으로 사료됩니다."],
  ["KT006", "그녀는 사용자의 니즈를 반영한다."],
  ["KT039", "고객으로부터의 요청을 반영했다."],
  ["KT040", "이 결과는 큰 의미를 가진다."],
  ["KT044", "본사는 서울에 위치하고 있다."],
  ["KT048", "혁신이라고 해도 과언이 아니다."],
];

/** Round-1 false positives: the named rule must stay silent. */
const misses: Array<[string, string]> = [
  ["KT006", "그녀는 계단을 오르다 말고 뒤를 보았다."],
  ["KT001", "위반한 자에 대하여는 과태료를 부과한다."],
  ["KT001", "접근성에 대한 지침이다."],
  ["KT014", "법령에 의하여 제출한다."],
  ["KT014", "주무관에 의해 허가되었다."],
  ["KT002", "제보를 통해 사실을 알았다."],
  ["KT015", "직원의 경우 할인이 된다."],
  ["KT016", "사고로 인해 병원에 갔다."],
  ["KT018", "관련 법령을 확인한다."],
  ["KT018", "법령과 관련하여 문의한다."],
  ["KT023", "해당 경험을 통해 배웠다."],
  ["KT008", "중요한 것은 속도가 아니라 방향이다."],
  ["KT028", "본 연구는 예비 조사다."],
  ["KT038", "아래와 같이 제출한다."],
  ["KT038", "패러다임을 바꿨다."],
  ["KT038", "첫째로 준비한다."],
  ["KT038", "전반적으로 무난하다."],
  ["KT039", "서울로부터 출발한다."],
  ["KT039", "서울로부터의 거리"],
  ["KT047", "무엇보다도 중요한 결정이다."],
  ["KT049", "다시 말해서 이해가 됐다."],
  ["KT040", "가방을 가졌다."],
  ["KT041", "결혼이 이루어졌다."],
  ["KT042", "사진을 보여줬다."],
  ["KT043", "수년에 걸쳐 고쳤다."],
  ["KT044", "위치를 확인하고 있다."],
  ["KT045", "그에 관한 한 나는 모른다."],
  ["KT046", "따라서 3이다."],
  ["KT047", "무엇보다 먼저 손을 씻으세요."],
  ["KT049", "다시 말했다."],
  ["KT050", "우선 검토한다."],
];

const colloquial = ["examples/natural.txt", "examples/human-blog.txt", "examples/chat.txt", "examples/review.txt"];

describe("round 1 fixtures", () => {
  for (const [id, text] of hits) {
    it(`hits ${id}: ${text.slice(0, 24)}`, () => {
      const result = lint(text, { only: [id] });
      expect(result.findings.some((finding) => finding.ruleId === id), text).toBe(true);
    });
  }

  for (const [id, text] of misses) {
    it(`misses ${id}: ${text.slice(0, 24)}`, () => {
      const result = lint(text, { only: [id] });
      expect(result.findings, text).toEqual([]);
    });
  }

  it("keeps diary, blog, chat, and review at 0 findings", () => {
    for (const rel of colloquial) {
      const text = readFileSync(join(root, rel), "utf8");
      expect(lint(text).findings, rel).toEqual([]);
    }
  });

  it("ships one engine rule per JSON file", () => {
    expect(listRules()).toHaveLength(ruleCount());
  });

  it("suggests the matched irregular verb, not 신청할 수 있다", () => {
    const result = lint("듣는 것이 가능하다.", { only: ["KT004"] });
    expect(result.findings[0]?.suggestions).toEqual(["들을 수 있다"]);
    expect(result.findings[0]?.suggestions.join(" ")).not.toMatch(/신청할 수 있다/);
  });

  it("shows ~할 수 있다 for an unknown ㄷ stem instead of 신청할 수 있다", () => {
    const result = lint("닫는 것이 가능하다.", { only: ["KT004"] });
    expect(result.findings[0]?.suggestions).toEqual(["닫할 수 있다"]);
    expect(result.findings[0]?.suggestions.join(" ")).not.toMatch(/신청할 수 있다/);
  });

  it("lowers remaining warning-level formal rules to info", () => {
    const text = "위원회에 의하여 결정되었다.";
    expect(lint(text, { only: ["KT014"] }).findings[0]?.severity).toBe("warning");
    expect(lint(text, { only: ["KT014"], style: "formal" }).findings[0]?.severity).toBe("info");
  });
});
