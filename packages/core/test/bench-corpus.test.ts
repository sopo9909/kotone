import { describe, expect, it } from "vitest";
import { corpusUnit, scaleCorpus } from "../../../scripts/bench.mjs";

describe("bench corpus", () => {
  it("builds Korean units with code blocks, tables, and a long line", () => {
    const unit = corpusUnit();
    expect(unit).toMatch(/되어지/);
    expect(unit).toMatch(/```/);
    expect(unit).toMatch(/\| 되어지는 \|/);
    expect(unit).toMatch(/가{10,}/);
  });

  it("scales to the requested UTF-8 byte size", () => {
    const text = scaleCorpus(4096);
    const bytes = Buffer.byteLength(text, "utf8");
    expect(bytes).toBeLessThanOrEqual(4096);
    expect(bytes).toBeGreaterThan(3000);
  });
});
