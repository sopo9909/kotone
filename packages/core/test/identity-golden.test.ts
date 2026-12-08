import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyFixes, lint, locationsForSpans, spanToLocation } from "../src/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

function fingerprint(
  result: ReturnType<typeof lint>,
): string {
  return result.findings
    .map(
      (finding) =>
        `${finding.ruleId}\t${finding.index}\t${finding.length}\t${finding.matchedText}\t${finding.line}\t${finding.column}\t${finding.endLine}\t${finding.endColumn}\t${finding.columnUtf16}\t${finding.endColumnUtf16}`,
    )
    .join("\n");
}

describe("lint identity vs spanToLocation", () => {
  const files = ["examples/ai-sounding.txt", "examples/readme.txt", "examples/natural.txt"];

  for (const rel of files) {
    it(`locations match the original walker on ${rel}`, () => {
      const text = readFileSync(join(root, rel), "utf8");
      const result = lint(text);
      const rebuilt = locationsForSpans(
        result.text,
        result.findings.map((finding) => ({ index: finding.index, length: finding.length })),
      );
      for (const [index, finding] of result.findings.entries()) {
        const classic = spanToLocation(result.text, finding.index, finding.length);
        const batch = rebuilt[index];
        expect(classic, `${finding.ruleId}@${finding.index}`).toEqual({
          index: finding.index,
          length: finding.length,
          line: finding.line,
          column: finding.column,
          endLine: finding.endLine,
          endColumn: finding.endColumn,
          columnUtf16: finding.columnUtf16,
          endColumnUtf16: finding.endColumnUtf16,
        });
        expect(batch).toEqual(classic);
      }
    });

    it(`applyFixes is stable on ${rel}`, () => {
      const text = readFileSync(join(root, rel), "utf8");
      const once = applyFixes(text);
      const twice = applyFixes(once.text);
      expect(twice.text).toBe(once.text);
    });
  }

  it("emoji and CRLF columns stay byte-identical to spanToLocation", () => {
    const text = "👍 문제가 되어지고 있다.\r\n신청하는 것이 가능하다.";
    const result = lint(text);
    expect(fingerprint(result).length).toBeGreaterThan(0);
    for (const finding of result.findings) {
      expect(spanToLocation(result.text, finding.index, finding.length)).toMatchObject({
        line: finding.line,
        column: finding.column,
        columnUtf16: finding.columnUtf16,
        endColumnUtf16: finding.endColumnUtf16,
      });
    }
  });
});
