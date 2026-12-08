#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(root, "packages/mcp/dist/bin.js");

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

const result = await client.callTool({
  name: "lint_korean_text",
  arguments: { text: "신청하는 것이 가능하다. 교육에 있어서 신뢰가 중요하다." },
});
const text = result.content?.[0]?.text ?? "";
const payload = JSON.parse(text);
if (!payload.findings?.length) {
  throw new Error("lint_korean_text returned no findings");
}

await client.close();
console.log(`mcp smoke ok — ${payload.findings.length} findings, tools: ${names.join(", ")}`);
