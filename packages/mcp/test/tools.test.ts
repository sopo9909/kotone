import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { formatJson, lint } from "@kotone/core";
import {
  dispatchTool,
  MAX_LINT_CHARS,
  polishPromptMessages,
  PROMPT_POLISH,
  TOOL_APPLY,
  TOOL_EXPLAIN,
  TOOL_LINT,
  TOOL_LIST,
} from "../src/server.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");

function textOf(result: { content: Array<{ type: string; text?: string }> }): string {
  return result.content[0]?.text ?? "";
}

describe("MCP tools for agents", () => {
  it("keeps legacy tool names and adds apply_fixes and explain_rule", () => {
    expect(TOOL_LINT).toBe("lint_korean_text");
    expect(TOOL_LIST).toBe("list_korean_rules");
    expect(TOOL_APPLY).toBe("apply_fixes");
    expect(TOOL_EXPLAIN).toBe("explain_rule");
    expect(PROMPT_POLISH).toBe("kotone으로 다듬기");
  });

  it("returns a Korean summary plus findings that match the CLI JSON", async () => {
    const sample = "신청하는 것이 가능하다.";
    const mcp = await dispatchTool(TOOL_LINT, { text: sample });
    expect(mcp.isError).toBeFalsy();
    const payload = JSON.parse(textOf(mcp)) as {
      summary: string;
      stats: { total: number; error: number; warning: number; info: number };
      findings: Array<{ ruleId: string; line: number; column: number; suggestions: string[] }>;
    };
    expect(payload.summary).toMatch(/건/);
    expect(payload.summary).toMatch(/error|warning|info/);
    expect(payload.stats.total).toBeGreaterThan(0);
    expect(payload.findings[0]?.suggestions.length).toBeGreaterThan(0);

    const cli = JSON.parse(formatJson(lint(sample), "stdin")) as {
      findings: Array<{ ruleId: string; line: number; column: number }>;
    };
    expect(payload.findings.map((finding) => `${finding.ruleId}:${finding.line}:${finding.column}`)).toEqual(
      cli.findings.map((finding) => `${finding.ruleId}:${finding.line}:${finding.column}`),
    );
  });

  it("marks empty text as isError with a Korean reason", async () => {
    const empty = await dispatchTool(TOOL_LINT, { text: "   " });
    expect(empty.isError).toBe(true);
    expect(textOf(empty)).toMatch(/입력이 비어 있습니다/);
  });

  it("marks a bad style as isError with a Korean reason", async () => {
    const bad = await dispatchTool(TOOL_LINT, { text: "오늘은 비가 온다.", style: "legal" });
    expect(bad.isError).toBe(true);
    expect(textOf(bad)).toMatch(/style/);
  });

  it("apply_fixes matches CLI --fix", async () => {
    const mcp = await dispatchTool(TOOL_APPLY, { text: "되어지는 것이 가능하다." });
    expect(mcp.isError).toBeFalsy();
    const payload = JSON.parse(textOf(mcp)) as { fixedText: string; applied: number; summary: string };
    expect(payload.fixedText).toBe("될 수 있다.");
    expect(payload.applied).toBeGreaterThan(0);
    expect(payload.summary).toMatch(/치환/);
  });

  it("apply_fixes preserves a missing trailing newline", async () => {
    const mcp = await dispatchTool(TOOL_APPLY, { text: "신청하는 것이 가능하다." });
    const payload = JSON.parse(textOf(mcp)) as { fixedText: string };
    expect(payload.fixedText).toBe("신청할 수 있다.");
  });

  it("apply_fixes return=diff yields line hunks without the full text", async () => {
    const mcp = await dispatchTool(TOOL_APPLY, {
      text: "오늘은 맑다.\n신청하는 것이 가능하다.\n",
      return: "diff",
    });
    expect(mcp.isError).toBeFalsy();
    const payload = JSON.parse(textOf(mcp)) as {
      return: string;
      returned: string;
      hunks: Array<{ line: number; before: string; after: string }>;
      fixedText?: string;
    };
    expect(payload.return).toBe("diff");
    expect(payload.returned).toBe("diff");
    expect(payload.fixedText).toBeUndefined();
    expect(payload.hunks).toEqual([{ line: 2, before: "신청하는 것이 가능하다.", after: "신청할 수 있다." }]);
  });

  it("apply_fixes return=diff stays ≤ text or falls back on 20k one-line and multi-line", async () => {
    const oneLine = `${"가".repeat(10_000)}신청하는 것이 가능하다.${"가".repeat(10_000)}`;
    const manyLines = `${"오늘은 맑다.\n".repeat(2_500)}신청하는 것이 가능하다.\n`;
    expect(oneLine.length).toBeGreaterThan(20_000);
    expect(manyLines.length).toBeGreaterThan(20_000);

    for (const text of [oneLine, manyLines]) {
      const mcp = await dispatchTool(TOOL_APPLY, { text, return: "diff" });
      expect(mcp.isError).toBeFalsy();
      const payload = JSON.parse(textOf(mcp)) as {
        requested: string;
        returned: "text" | "diff";
        hunks?: unknown;
        fixedText?: string;
      };
      expect(payload.requested).toBe("diff");
      expect(["text", "diff"]).toContain(payload.returned);
      const after = JSON.parse(textOf(await dispatchTool(TOOL_APPLY, { text, return: "text" }))).fixedText as string;
      if (payload.returned === "diff") {
        expect(payload.fixedText).toBeUndefined();
        expect(JSON.stringify(payload.hunks).length).toBeLessThanOrEqual(JSON.stringify(after).length);
      } else {
        expect(payload.fixedText).toBe(after);
      }
    }
  });

  it("explain_rule accepts kt004", async () => {
    const mcp = await dispatchTool(TOOL_EXPLAIN, { id: "kt004" });
    expect(mcp.isError).toBeFalsy();
    expect(JSON.parse(textOf(mcp)).id).toBe("KT004");
  });

  it("explain_rule returns Korean reason and examples for KT004", async () => {
    const mcp = await dispatchTool(TOOL_EXPLAIN, { id: "KT004" });
    expect(mcp.isError).toBeFalsy();
    const payload = JSON.parse(textOf(mcp)) as {
      id: string;
      reason: string;
      examples: { hit: string[]; miss: string[] };
    };
    expect(payload.id).toBe("KT004");
    expect(payload.reason.length).toBeGreaterThan(10);
    expect(payload.examples.hit.length).toBeGreaterThan(0);
  });

  it("explain_rule isError for KT999", async () => {
    const mcp = await dispatchTool(TOOL_EXPLAIN, { id: "KT999" });
    expect(mcp.isError).toBe(true);
    expect(textOf(mcp)).toMatch(/알 수 없는 규칙/);
    expect(textOf(mcp)).toMatch(/비슷한 규칙/);
  });

  it("isError for an unknown disable id with a similar-id hint", async () => {
    const mcp = await dispatchTool(TOOL_LINT, { text: "오늘은 비가 온다.", disable: ["KT999"] });
    expect(mcp.isError).toBe(true);
    expect(textOf(mcp)).toMatch(/알 수 없는 규칙입니다: KT999/);
  });

  it("handles a 20k-character document without dropping the summary", async () => {
    const body = `${"오늘은 맑다. ".repeat(2500)}신청하는 것이 가능하다.\n`;
    expect(body.length).toBeGreaterThan(20_000);
    const started = Date.now();
    const mcp = await dispatchTool(TOOL_LINT, { text: body });
    const elapsed = Date.now() - started;
    expect(mcp.isError).toBeFalsy();
    const payload = JSON.parse(textOf(mcp)) as { summary: string; stats: { total: number } };
    expect(payload.summary).toMatch(/건/);
    expect(payload.stats.total).toBeGreaterThan(0);
    expect(textOf(mcp).length).toBeLessThan(body.length);
    expect(elapsed).toBeLessThan(5_000);
  });

  it("isError when text exceeds MAX_LINT_CHARS", async () => {
    const mcp = await dispatchTool(TOOL_LINT, { text: "가".repeat(MAX_LINT_CHARS + 1) });
    expect(mcp.isError).toBe(true);
    expect(textOf(mcp)).toMatch(/너무 깁니다/);
    expect(textOf(mcp)).toMatch(/UTF-16/);
    expect(textOf(mcp)).toMatch(/코드포인트가 아닙니다/);
  });

  it("pages findings with limit and offset", async () => {
    const text = "신청하는 것이 가능하다. 기록이 되어지는 경우가 있습니다. 교육에 있어서 신뢰가 중요하다.";
    const all = await dispatchTool(TOOL_LINT, { text, limit: 2000 });
    const payload = JSON.parse(textOf(all)) as { stats: { total: number }; findings: unknown[]; truncated?: boolean };
    expect(payload.stats.total).toBeGreaterThan(1);
    const page = await dispatchTool(TOOL_LINT, { text, limit: 1, offset: 0 });
    const sliced = JSON.parse(textOf(page)) as {
      stats: { total: number };
      findings: unknown[];
      truncated: boolean;
      shown: number;
      offset: number;
      limit: number;
    };
    expect(sliced.stats.total).toBe(payload.stats.total);
    expect(sliced.findings).toHaveLength(1);
    expect(sliced.truncated).toBe(true);
    expect(sliced.shown).toBe(1);
    expect(sliced.limit).toBe(1);
  });

  it("ships an MCP prompt that tells the model how to use the tools", () => {
    const messages = polishPromptMessages("신청하는 것이 가능하다.");
    expect(PROMPT_POLISH).toBe("kotone으로 다듬기");
    expect(messages[0]?.content.text).toMatch(/lint_korean_text/);
    expect(messages[0]?.content.text).toMatch(/apply_fixes/);
    expect(messages[0]?.content.text).toMatch(/신청하는 것이 가능하다/);
  });

  it("README MCP transcript matches a real tool response", async () => {
    const fixture = JSON.parse(readFileSync(join(repoRoot, "examples/mcp-session.json"), "utf8")) as {
      request: { name: string; arguments: Record<string, unknown> };
      response: unknown;
    };
    const mcp = await dispatchTool(fixture.request.name, fixture.request.arguments);
    expect(JSON.parse(textOf(mcp))).toEqual(fixture.response);
    const readme = readFileSync(join(repoRoot, "README.md"), "utf8");
    expect(readme).toContain("kotone으로 다듬기");
    expect(readme).toContain(JSON.stringify(fixture.response, null, 2));
  });
});
