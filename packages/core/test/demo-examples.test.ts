import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BANNED_PHRASES } from "../../../scripts/banned-phrases.mjs";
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

  it("blog after keeps claims and items", () => {
    const src = readFileSync(join(root, "apps/web/src/samples.ts"), "utf8");
    expect(src).toMatch(/중요한 건 독자에게 가치를 주는 것이다/);
    expect(src).toMatch(/데이터를 바탕으로 콘텐츠로 서비스를 제공한다/);
    expect(src).toMatch(/그래서 우리는 새롭고 효과적인 개선을 꾸준히 할 수 있다/);
    expect(src).not.toMatch(/서비스를 연다/);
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

  it("README fold is a writing tool with one install line, not detector talk", () => {
    const md = readFileSync(join(root, "README.md"), "utf8");
    const fold = md.slice(0, md.indexOf("## 목차"));
    expect(fold).toMatch(/자연스러운 한국어 글쓰기 도구/);
    expect(fold).toMatch(/npx -y kotone-cli 파일\.txt/);
    expect(fold).toMatch(/<!-- demo-pair:start -->/);
    expect(fold).toMatch(/무료 프롬프트 팩/);
    expect(fold).toMatch(/브라우저에서 바로 써 보기/);
    expect(fold).toMatch(/https:\/\/sopo9909\.github\.io\/kotone\//);
    for (const item of BANNED_PHRASES) {
      expect(fold).not.toMatch(item.re);
    }
    expect(md).toMatch(/설명 신호가 없는 번역문에서 「그녀는」이 반복돼도 놓치는 것은 소설 오탐을 피하기 위한 대가/);
    expect(md).not.toMatch(/배포 후 \(아직 없음\)/);
    expect(md).not.toMatch(/아직 404/);
    expect(md).toMatch(/npx -y kotone-cli 파일\.txt/);
    expect(md).toMatch(/npx -y kotone-mcp/);
    expect(md).toMatch(/img\.shields\.io\/npm\/v\/kotone-cli/);
    expect(md).toMatch(/후\(제안을 사람이 반영한 예\)/);
    expect(md).toMatch(/100자당 3\.24건/);
    expect(md).toMatch(/UTF-16 코드 유닛/);
    expect(md).toMatch(/12,582,912 \*\*바이트\*\*/);
    expect(md).toMatch(/1,500,000 UTF-16 코드 유닛/);
    expect(md).toMatch(/name: kotone/);
    expect(md).toMatch(/npx -y kotone-cli --fail-on error README.md/);
    expect(md).toMatch(/additional_dependencies: \["kotone-cli"\]/);
    expect(md).toMatch(/entry: kotone --fail-on error/);
    const en = readFileSync(join(root, "README.en.md"), "utf8");
    expect(en).toMatch(/npx -y kotone-cli --fail-on error README.md/);
    expect(en).toMatch(/entry: kotone --fail-on error/);
  });
});
