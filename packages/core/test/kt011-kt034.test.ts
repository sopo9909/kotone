import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

describe("KT011 할 수 있다 반복", () => {
  it("flags three 수 있다/습니다 in one text", () => {
    const result = lint("저장할 수 있다. 공유할 수 있다. 삭제할 수 있다.", { only: ["KT011"] });
    expect(result.findings.length).toBeGreaterThanOrEqual(3);
  });

  it("lets one or two 수 있다 pass (false-positive guard)", () => {
    expect(lint("밥은 먹을 수 있다.", { only: ["KT011"] }).findings).toEqual([]);
    expect(lint("밥은 먹을 수 있다. 물은 마실 수 있다.", { only: ["KT011"] }).findings).toEqual([]);
  });

  it("lets 수 있는 관형사형 pass", () => {
    expect(lint("저장할 수 있는 방법을 알려 준다.", { only: ["KT011"] }).findings).toEqual([]);
  });
});

describe("KT034 것이다 남발", () => {
  it("flags two 것이다/것입니다 as one bundled info finding", () => {
    const result = lint("핵심인 것이다. 중요한 것이다.", { only: ["KT034"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.severity).toBe("info");
  });

  it("keeps short aphoristic 그런 것이다 repeats at info, bundled", () => {
    const result = lint("인생이란 그런 것이다. 사랑도 그런 것이다.", { only: ["KT034"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.severity).toBe("info");
  });

  it("lets a single 것이다 pass (false-positive guard)", () => {
    expect(lint("그런 것이다.", { only: ["KT034"] }).findings).toEqual([]);
    expect(lint("여행이란 그런 것이다.", { only: ["KT034"] }).findings).toEqual([]);
    expect(lint("내일 갈 것이다.", { only: ["KT034"] }).findings).toEqual([]);
  });
});
