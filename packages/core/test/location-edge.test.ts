import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { formatJson, JSON_FINDING_KEYS, lint } from "../src/index.js";

const coreRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("locations and report schema", () => {
  it("keeps line/column on CRLF the same as LF", () => {
    const lf = lint("문제가 되어지고 있다.", { only: ["KT005"] });
    const crlf = lint("문제가 되어지고 있다.\r\n", { only: ["KT005"] });
    expect(lf.findings[0]?.line).toBe(1);
    expect(lf.findings[0]?.column).toBe(5);
    expect(crlf.findings[0]?.line).toBe(1);
    expect(crlf.findings[0]?.column).toBe(5);
  });

  it("does not shift columns because of a UTF-8 BOM", () => {
    const bom = lint("\uFEFF문제가 되어지고 있다.", { only: ["KT005"] });
    expect(bom.findings[0]?.line).toBe(1);
    expect(bom.findings[0]?.column).toBe(5);
  });

  it("counts an emoji as one column, not a surrogate pair", () => {
    const result = lint("👍 문제가 되어지고 있다.", { only: ["KT005"] });
    expect(result.findings[0]?.line).toBe(1);
    expect(result.findings[0]?.column).toBe(7);
  });

  it("exposes UTF-16 columns for editors while column stays in code points", () => {
    const parsed = JSON.parse(formatJson(lint("👍 문제가 되어지고 있다.", { only: ["KT005"] }), "emo.txt")) as {
      findings: Array<{ column: number; columnUtf16: number; endColumn: number; endColumnUtf16: number; index: number }>;
    };
    const hit = parsed.findings[0];
    expect(hit?.column).toBe(7);
    expect(hit?.columnUtf16).toBe(8);
    expect(hit?.endColumnUtf16).toBeGreaterThan(hit?.columnUtf16 ?? 0);
    expect(hit?.index).toBeGreaterThan(0);
  });

  it("handles tabs and a very long line without dropping the hit", () => {
    const long = `${"가".repeat(4000)}되어지는 경우`;
    const tabbed = lint("\t문제가 되어지고 있다.", { only: ["KT005"] });
    expect(tabbed.findings[0]?.column).toBe(6);
    expect(lint(long, { only: ["KT005"] }).findings[0]?.matchedText).toMatch(/되어지/);
  });

  it("locks the JSON finding schema", () => {
    const parsed = JSON.parse(formatJson(lint("신청하는 것이 가능하다."), "demo.txt")) as {
      filename: string;
      stats: { error: number; warning: number; info: number; total: number };
      findings: Array<Record<string, unknown>>;
    };
    expect(parsed.filename).toBe("demo.txt");
    expect(Object.keys(parsed.stats).sort()).toEqual(["error", "info", "total", "warning"]);
    expect(Object.keys(parsed.findings[0] ?? {}).sort()).toEqual([...JSON_FINDING_KEYS].sort());
  });

  it("keeps json-report.schema.json in sync with serializeFinding keys", () => {
    const schema = JSON.parse(readFileSync(join(coreRoot, "json-report.schema.json"), "utf8")) as {
      description: string;
      oneOf: Array<{
        properties?: {
          findings?: { items: { required: string[] } };
          error?: { required: string[]; properties: { code: unknown; message: unknown } };
        };
      }>;
    };
    expect(schema.description).toMatch(/code points/i);
    expect(schema.description).toMatch(/UTF-16/);
    const success = schema.oneOf.find((entry) => entry.properties?.findings);
    expect(success?.properties?.findings?.items.required.sort()).toEqual([...JSON_FINDING_KEYS].sort());
    const error = schema.oneOf.find((entry) => entry.properties?.error);
    expect(error?.properties?.error?.required).toEqual(["code", "message"]);
  });
});
