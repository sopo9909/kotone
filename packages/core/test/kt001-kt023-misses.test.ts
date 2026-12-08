import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

describe("KT001 에 대한 vs 접근성 exception", () => {
  it("flags 일자리에 대한 as translationese about", () => {
    const result = lint("일자리에 대한 대책을 마련한다.", { only: ["KT001"] });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.matchedText).toMatch(/에 대한/);
  });

  it("keeps 접근성에 대한 as a lexical noun complement", () => {
    expect(lint("접근성에 대한 지침이다.", { only: ["KT001"] }).findings).toEqual([]);
  });

  it("keeps 자에 대하여는", () => {
    expect(lint("위반한 자에 대하여는 과태료를 부과한다.", { only: ["KT001"] }).findings).toEqual([]);
  });
});

describe("KT023 해당 내용", () => {
  it("flags 해당 내용", () => {
    expect(lint("해당 내용에 답한다.", { only: ["KT023"] }).findings).toHaveLength(1);
  });

  it("still skips 해당 경험 and news 해당 구간", () => {
    expect(lint("해당 경험을 통해 배웠다.", { only: ["KT023"] }).findings).toEqual([]);
    expect(lint("해당 구간은 통제된다.", { only: ["KT023"] }).findings).toEqual([]);
  });
});
