import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyFixes, findingsAtOrAbove, lint } from "../src/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

function markdownTargets(): Array<{ rel: string; text: string }> {
  const docsDir = join(root, "docs");
  const docs = readdirSync(docsDir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => `docs/${name}`);
  return ["README.md", ...docs].map((rel) => ({
    rel,
    text: readFileSync(join(root, rel), "utf8"),
  }));
}

describe("README GitHub Action example", () => {
  const files = markdownTargets();

  it("wraps the rules catalog so example phrases are not linted as prose", () => {
    const readme = files.find((file) => file.rel === "README.md")?.text ?? "";
    expect(readme).toMatch(/<!-- kotone-disable -->[\s\S]*KT004[\s\S]*<!-- kotone-enable -->/);
  });

  it("has no error-level findings on README.md and docs/**/*.md", () => {
    for (const file of files) {
      const errors = findingsAtOrAbove(lint(file.text).findings, "error");
      expect(
        errors.map((finding) => `${finding.ruleId}:${finding.line}:${finding.matchedText}`),
        file.rel,
      ).toEqual([]);
    }
  });
});

describe("issue #19 false positives stay unfixed", () => {
  it("does not rewrite 서울로부터의 거리", () => {
    const text = "서울로부터의 거리를 쟀다.";
    expect(lint(text, { only: ["KT039"] }).findings).toEqual([]);
    expect(applyFixes(text).text).toBe(text);
  });

  it("does not flag a single 무엇보다도 중요한", () => {
    const text = "무엇보다도 중요한 결정이다.";
    expect(lint(text, { only: ["KT047"] }).findings).toEqual([]);
    expect(applyFixes(text).text).toBe(text);
  });

  it("does not flag a single 다시 말해서", () => {
    const text = "다시 말해서 이해가 됐다.";
    expect(lint(text, { only: ["KT049"] }).findings).toEqual([]);
    expect(applyFixes(text).text).toBe(text);
  });
});
