import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { lintPayload, TOOL_LINT, TOOL_LIST } from "../src/server.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");

describe("MCP lint payload", () => {
  it("returns findings for translationese", () => {
    const payload = lintPayload("신청하는 것이 가능하다.");
    expect(payload.stats.total).toBeGreaterThan(0);
    expect(payload.findings.some((finding) => finding.ruleId === "KT004")).toBe(true);
    expect(payload.findings[0]).toHaveProperty("reason");
    expect(payload.findings[0]).toHaveProperty("suggestions");
    expect(payload.findings[0]).toHaveProperty("line");
  });

  it("honors disable", () => {
    const payload = lintPayload("신청하는 것이 가능하다.", ["KT004"]);
    expect(payload.findings.every((finding) => finding.ruleId !== "KT004")).toBe(true);
  });

  it("lowers KT014 to info with style formal", () => {
    const casual = lintPayload("위원회에 의하여 결정되었다.");
    expect(casual.findings.find((finding) => finding.ruleId === "KT014")?.severity).toBe("warning");
    const formal = lintPayload("위원회에 의하여 결정되었다.", undefined, ["KT014"], "formal");
    expect(formal.findings[0]?.severity).toBe("info");
  });

  it("exports tool names used in docs", () => {
    expect(TOOL_LINT).toBe("lint_korean_text");
    expect(TOOL_LIST).toBe("list_korean_rules");
  });

  it("applies the same idempotent fix loop as CLI --fix", () => {
    const payload = lintPayload("되어지는 것이 가능하다.", undefined, undefined, undefined, true);
    expect(payload.fixedText).toBe("될 수 있다.");
    expect(payload.applied).toBeGreaterThan(0);
    expect(payload.fixWarning).toBeUndefined();
  });

  it("ships a copy-paste MCP JSON that mcp:smoke can resolve", () => {
    const config = JSON.parse(readFileSync(join(repoRoot, "examples/mcp.json"), "utf8")) as {
      mcpServers: { kotone: { command: string; args: string[] } };
    };
    expect(config.mcpServers.kotone.command).toBe("node");
    expect(config.mcpServers.kotone.args).toEqual(["<ABS>/packages/mcp/dist/bin.js"]);
  });

  it("ships a Windows MCP JSON with escaped backslashes", () => {
    const config = JSON.parse(readFileSync(join(repoRoot, "examples/mcp.windows.json"), "utf8")) as {
      mcpServers: { kotone: { command: string; args: string[] } };
    };
    expect(config.mcpServers.kotone.command).toBe("node");
    expect(config.mcpServers.kotone.args[0]).toBe("C:\\Users\\me\\kotone\\packages\\mcp\\dist\\bin.js");
  });
});
