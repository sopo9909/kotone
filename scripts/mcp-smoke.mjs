#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ruleCount } from "./rule-files.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "examples/mcp.json"), "utf8"));
const server = config.mcpServers?.kotone;
if (server?.command !== "node" || !Array.isArray(server.args) || server.args.length !== 1) {
  throw new Error("examples/mcp.json must be { mcpServers.kotone: { command: node, args: [<ABS>/packages/mcp/dist/bin.js] } }");
}
const bin = String(server.args[0]).replace("<ABS>", root);
if (!bin.endsWith("/packages/mcp/dist/bin.js")) {
  throw new Error(`examples/mcp.json args should end with packages/mcp/dist/bin.js, got ${bin}`);
}

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [bin],
});

const client = new Client({ name: "kotone-smoke", version: "0.1.0" });
await client.connect(transport);

const listed = await client.listTools();
const names = listed.tools.map((tool) => tool.name).sort();
const required = ["lint_korean_text", "list_korean_rules", "apply_fixes", "explain_rule"];
for (const name of required) {
  if (!names.includes(name)) throw new Error(`missing tool ${name}: ${names.join(", ")}`);
}

const listedRules = await client.callTool({
  name: "list_korean_rules",
  arguments: {},
});
const listedText = listedRules.content?.[0]?.text ?? "";
const listedPayload = JSON.parse(listedText);
const expectedRules = ruleCount();
if (listedPayload.count !== expectedRules || listedPayload.rules?.length !== expectedRules) {
  throw new Error(`expected ${expectedRules} rules, got ${listedPayload.count}`);
}

const result = await client.callTool({
  name: "lint_korean_text",
  arguments: { text: "신청하는 것이 가능하다. 교육에 있어서 신뢰가 중요하다." },
});
const text = result.content?.[0]?.text ?? "";
const payload = JSON.parse(text);
if (!payload.findings?.length) {
  throw new Error("lint_korean_text returned no findings");
}

const formal = await client.callTool({
  name: "lint_korean_text",
  arguments: {
    text: "위원회에 의하여 결정되었다.",
    only: ["KT014"],
    style: "formal",
  },
});
const formalPayload = JSON.parse(formal.content?.[0]?.text ?? "");
if (formalPayload.findings?.[0]?.severity !== "info") {
  throw new Error(`style=formal should lower KT014 to info, got ${formalPayload.findings?.[0]?.severity}`);
}

const fixed = await client.callTool({
  name: "lint_korean_text",
  arguments: { text: "되어지는 것이 가능하다.", fix: true },
});
const fixedPayload = JSON.parse(fixed.content?.[0]?.text ?? "");
if (fixedPayload.fixedText !== "될 수 있다.") {
  throw new Error(`fix=true should yield 될 수 있다, got ${JSON.stringify(fixedPayload.fixedText)}`);
}
if (typeof payload.summary !== "string" || !payload.summary.includes("건")) {
  throw new Error(`lint_korean_text should include a Korean summary, got ${JSON.stringify(payload.summary)}`);
}

const applied = await client.callTool({
  name: "apply_fixes",
  arguments: { text: "되어지는 것이 가능하다." },
});
const appliedPayload = JSON.parse(applied.content?.[0]?.text ?? "");
if (appliedPayload.fixedText !== "될 수 있다.") {
  throw new Error(`apply_fixes should yield 될 수 있다, got ${JSON.stringify(appliedPayload.fixedText)}`);
}

const explained = await client.callTool({
  name: "explain_rule",
  arguments: { id: "KT004" },
});
const explainedPayload = JSON.parse(explained.content?.[0]?.text ?? "");
if (explainedPayload.id !== "KT004") {
  throw new Error(`explain_rule KT004 failed: ${explained.content?.[0]?.text}`);
}

const empty = await client.callTool({
  name: "lint_korean_text",
  arguments: { text: "  " },
});
if (!empty.isError) throw new Error("empty text should be isError");

const prompts = await client.listPrompts();
const promptNames = prompts.prompts.map((prompt) => prompt.name);
if (!promptNames.includes("kotone으로 다듬기")) {
  throw new Error(`missing prompt kotone으로 다듬기: ${promptNames.join(", ")}`);
}
const prompt = await client.getPrompt({ name: "kotone으로 다듬기", arguments: { text: "신청하는 것이 가능하다." } });
const promptText = prompt.messages?.[0]?.content?.text ?? "";
if (!String(promptText).includes("lint_korean_text")) {
  throw new Error("prompt should mention lint_korean_text");
}

await client.close();
console.log(`mcp smoke ok — ${payload.findings.length} findings, ${listedPayload.count} rules, tools: ${names.join(", ")}`);
