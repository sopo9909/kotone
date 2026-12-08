#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
if (!names.includes("lint_korean_text") || !names.includes("list_korean_rules")) {
  throw new Error(`unexpected tools: ${names.join(", ")}`);
}

const listedRules = await client.callTool({
  name: "list_korean_rules",
  arguments: {},
});
const listedText = listedRules.content?.[0]?.text ?? "";
const listedPayload = JSON.parse(listedText);
if (listedPayload.count !== 38 || listedPayload.rules?.length !== 38) {
  throw new Error(`expected 38 rules, got ${listedPayload.count}`);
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

await client.close();
console.log(`mcp smoke ok — ${payload.findings.length} findings, ${listedPayload.count} rules, tools: ${names.join(", ")}`);
