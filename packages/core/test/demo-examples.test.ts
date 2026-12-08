import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

describe("demo examples stay factual", () => {
  it("natural diary has zero findings", () => {
    const text = readFileSync(join(root, "examples/natural.txt"), "utf8");
    expect(lint(text).findings).toEqual([]);
  });

  it("human blog keeps zero findings", () => {
    const text = readFileSync(join(root, "examples/human-blog.txt"), "utf8");
    expect(lint(text).findings).toEqual([]);
  });

  it("readme before includes 되어지다 and after does not invent names", () => {
    const before = readFileSync(join(root, "examples/readme.txt"), "utf8");
    const after = readFileSync(join(root, "examples/readme.after.txt"), "utf8");
    expect(before).toMatch(/되어지/);
    expect(after).toMatch(/되는 경우/);
    expect(after).not.toMatch(/민수|지현|설문|100부|동아리/);
    expect(before).not.toMatch(/민수|지현|설문|100부/);
  });

  it("web samples after does not add facts", () => {
    const src = readFileSync(join(root, "apps/web/src/samples.ts"), "utf8");
    expect(src).not.toMatch(/민수|지현|설문 100부|동아리에서/);
    expect(src).toMatch(/되어지/);
  });

  it("blog after keeps 콘텐츠 and 서비스", () => {
    const src = readFileSync(join(root, "apps/web/src/samples.ts"), "utf8");
    expect(src).toMatch(/콘텐츠를 써서 서비스를 연다/);
    expect(src).not.toMatch(/글을 써서 안내한다/);
  });

  it("cli-demo.txt is full stylish output for readme.txt", () => {
    const dump = readFileSync(join(root, "assets/cli-demo.txt"), "utf8");
    const result = lint(readFileSync(join(root, "examples/readme.txt"), "utf8"));
    expect(dump).toMatch(`${result.stats.total} findings`);
    expect(dump).toMatch(/KT005/);
    expect(dump).toMatch(/되어지/);
    expect(dump).toMatch(/제안:/);
    expect(dump.split("KT").length - 1).toBeGreaterThanOrEqual(result.stats.total);
  });
});
