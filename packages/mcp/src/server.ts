import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import {
  VERSION,
  applyFixes,
  lint,
  listRules,
  serializeFinding,
  type LintResult,
  type LintStyle,
} from "@kotone/core";

export const TOOL_LINT = "lint_korean_text";
export const TOOL_LIST = "list_korean_rules";

function lintPayload(
  text: string,
  disable?: string[],
  only?: string[],
  style?: LintStyle,
  fix = false,
) {
  const options = { disable, only, style };
  const result: LintResult = lint(text, options);
  const payload: {
    stats: LintResult["stats"];
    findings: ReturnType<typeof serializeFinding>[];
    fixedText?: string;
    applied?: number;
    fixWarning?: string;
  } = {
    stats: result.stats,
    findings: result.findings.map(serializeFinding),
  };
  if (fix) {
    const fixed = applyFixes(text, result.findings, options);
    payload.fixedText = fixed.text;
    payload.applied = fixed.applied;
    if (fixed.warning) payload.fixWarning = fixed.warning;
  }
  return payload;
}

export function createKotoneServer(): Server {
  const server = new Server(
    { name: "kotone", version: VERSION },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: TOOL_LINT,
        description:
          "Lint Korean prose for translationese (번역투) and stiff, machine-like phrasing. Returns findings with location, rule id, Korean reason, and suggested alternatives. Use this before rewriting so edits stay natural and readable — not to evade detectors.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["text"],
          properties: {
            text: { type: "string", description: "Korean text to lint" },
            disable: {
              type: "array",
              items: { type: "string" },
              description: "Rule ids or names to skip, e.g. [\"KT001\"]",
            },
            only: {
              type: "array",
              items: { type: "string" },
              description: "If set, run only these rule ids or names",
            },
            style: {
              type: "string",
              enum: ["default", "formal"],
              description:
                "formal: legal/official/news register. Lowers KT001, KT002, KT014, KT015, KT016, KT018 to info. Hides official headers and news-cause collocations. Default is general prose. No automatic genre detection.",
            },
            fix: {
              type: "boolean",
              description:
                "If true, also return fixedText from the same applyFixes loop as CLI --fix and the web demo (KT005 before KT004, repeat until stable, max 5).",
            },
          },
        },
      },
      {
        name: TOOL_LIST,
        description: "List kotone v0.1 lint rules (id, severity, category, Korean description).",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {},
        },
      },
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const name = request.params.name;
    const args = (request.params.arguments ?? {}) as Record<string, unknown>;
    if (name === TOOL_LIST) {
      const rules = listRules().map((rule) => ({
        id: rule.id,
        name: rule.name,
        severity: rule.severity,
        category: rule.category,
        description: rule.description,
        reason: rule.reason,
        suggestions: rule.suggestions,
      }));
      return {
        content: [{ type: "text", text: JSON.stringify({ count: rules.length, rules }, null, 2) }],
      };
    }
    if (name === TOOL_LINT) {
      const text = args.text;
      if (typeof text !== "string") {
        return {
          isError: true,
          content: [{ type: "text", text: "text must be a string" }],
        };
      }
      const disable = Array.isArray(args.disable)
        ? args.disable.filter((item): item is string => typeof item === "string")
        : undefined;
      const only = Array.isArray(args.only)
        ? args.only.filter((item): item is string => typeof item === "string")
        : undefined;
      const styleArg = args.style;
      const style: LintStyle | undefined =
        styleArg === "formal" || styleArg === "default" ? styleArg : undefined;
      const payload = lintPayload(text, disable, only, style, args.fix === true);
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      };
    }
    return {
      isError: true,
      content: [{ type: "text", text: `unknown tool: ${name}` }],
    };
  });

  return server;
}

export async function startMcpServer(): Promise<void> {
  const server = createKotoneServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

export { lintPayload };
