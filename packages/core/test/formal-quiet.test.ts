import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

describe("formal style hides official/news collocations", () => {
  it("keeps 건과 관련하여 as info in default, hides it in formal", () => {
    const text = "이 건과 관련하여 회신합니다.";
    const casual = lint(text, { only: ["KT018"] });
    expect(casual.findings).toHaveLength(1);
    expect(casual.findings[0]?.severity).toBe("info");
    expect(lint(text, { only: ["KT018"], style: "formal" }).findings).toEqual([]);
  });

  it("keeps 시설의 경우 as info in default, hides it in formal", () => {
    const text = "해당 시설의 경우 출입을 제한한다.";
    const casual = lint(text, { only: ["KT015"] });
    expect(casual.findings).toHaveLength(1);
    expect(casual.findings[0]?.severity).toBe("info");
    expect(lint(text, { only: ["KT015"], style: "formal" }).findings).toEqual([]);
  });

  it("keeps 폭우로 인해 as info in default, hides it in formal", () => {
    const text = "폭우로 인해 경기가 취소됐다.";
    const casual = lint(text, { only: ["KT016"] });
    expect(casual.findings).toHaveLength(1);
    expect(casual.findings[0]?.severity).toBe("info");
    expect(lint(text, { only: ["KT016"], style: "formal" }).findings).toEqual([]);
  });

  it("still reports other 로 인해 hits in formal as info", () => {
    const text = "실수로 인하여 데이터가 지워졌다.";
    const formal = lint(text, { only: ["KT016"], style: "formal" });
    expect(formal.findings).toHaveLength(1);
    expect(formal.findings[0]?.severity).toBe("info");
  });

  it("hides 해당 내용에 변동 in formal but still flags 해당 내용 by default", () => {
    const text = "해당 내용에 변동이 있으면 알려 주세요.";
    expect(lint(text, { only: ["KT023"] }).findings).toHaveLength(1);
    expect(lint(text, { only: ["KT023"], style: "formal" }).findings).toEqual([]);
    expect(lint("해당 내용에 답한다.", { only: ["KT023"], style: "formal" }).findings).toHaveLength(1);
  });
});
