import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
  ListToolsRequestSchema,
  type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";
import {
  VERSION,
  applyFixes,
  chooseFixPayload,
  firstUnknownRule,
  getRule,
  lint,
  listRules,
  serializeFinding,
  unknownRuleMessage,
  type LintResult,
  type LintStyle,
} from "kotone-core";

export const TOOL_LINT = "lint_korean_text";
export const TOOL_LIST = "list_korean_rules";
export const TOOL_APPLY = "apply_fixes";
export const TOOL_EXPLAIN = "explain_rule";
export const PROMPT_POLISH = "kotone으로 다듬기";
export const MAX_LINT_CHARS = 1_500_000;
export const DEFAULT_FINDINGS_LIMIT = 200;
export const MAX_FINDINGS_LIMIT = 2_000;

export const POLISH_INSTRUCTIONS = `당신은 한국어 산문 편집자입니다. 번역투와 상투적인 문장을 줄여, 소리 내어 읽어도 자연스러운 글로 다듬습니다.

도구:
- lint_korean_text: 원고를 검사합니다. 응답의 summary(건수와 심각도)와 findings(line/column=코드포인트, columnUtf16=에디터, 규칙 id, 이유, 제안)를 인용하세요. 글을 바로 덮어쓰지 마세요.
- apply_fixes: CLI --fix 와 같은 안전한 치환만 적용합니다. 기본은 fixedText. 긴 문서는 return=diff 로 바뀐 구간만 받으세요. 응답의 returned 가 실제 형식(text|diff)입니다.
- explain_rule / list_korean_rules: 규칙 이유와 예문.

style=formal 은 법률·공문·기사일 때만. disable 은 건너뛸 규칙 id 배열입니다. 뜻을 바꾸거나 새 사실을 넣지 마세요.

출력: (1) 고친 글 (2) [원문] → [고친 구절] — 규칙 id와 이유 (3) 손대지 않은 문장`;

export interface ToolResult {
  isError?: boolean;
  content: Array<{ type: "text"; text: string }>;
}

function ok(payload: unknown): ToolResult {
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] };
}

function fail(message: string): ToolResult {
  return { isError: true, content: [{ type: "text", text: message }] };
}

function toolText(result: ToolResult): string {
  return result.content[0]?.text ?? "{}";
}

function summarize(stats: LintResult["stats"]): string {
  return `${stats.total}건 (error ${stats.error}, warning ${stats.warning}, info ${stats.info})`;
}

function parseStyle(value: unknown): LintStyle | undefined | "bad" {
  if (value === undefined) return undefined;
  if (value === "formal" || value === "default") return value;
  return "bad";
}

function parseIdList(value: unknown): string[] | undefined | "bad" {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) return "bad";
  return value as string[];
}

export function lintPayload(
  text: string,
  disable?: string[],
  only?: string[],
  style?: LintStyle,
  fix = false,
  page?: { limit?: number; offset?: number },
) {
  const options = { disable, only, style };
  const result: LintResult = lint(text, options);
  const offset = Math.max(0, page?.offset ?? 0);
  const defaultCap = page?.limit === undefined && result.findings.length > DEFAULT_FINDINGS_LIMIT;
  const limit = Math.min(MAX_FINDINGS_LIMIT, Math.max(1, page?.limit ?? DEFAULT_FINDINGS_LIMIT));
  const sliced = result.findings.slice(offset, offset + limit);
  const truncated = offset > 0 || sliced.length < result.findings.length;
  const payload: {
    summary: string;
    stats: LintResult["stats"];
    findings: ReturnType<typeof serializeFinding>[];
    truncated?: boolean;
    offset?: number;
    limit?: number;
    shown?: number;
    fixedText?: string;
    applied?: number;
    fixWarning?: string;
  } = {
    summary: truncated
      ? `${summarize(result.stats)}. ${sliced.length}건만 표시합니다. offset=${offset + sliced.length} 로 다음 페이지를 요청하세요.`
      : summarize(result.stats),
    stats: result.stats,
    findings: sliced.map(serializeFinding),
  };
  if (truncated || page?.limit !== undefined || page?.offset !== undefined || defaultCap) {
    payload.truncated = truncated;
    payload.offset = offset;
    payload.limit = limit;
    payload.shown = sliced.length;
  }
  if (fix) {
    const fixed = applyFixes(text, result.findings, options);
    payload.fixedText = fixed.text;
    payload.applied = fixed.applied;
    if (fixed.warning) payload.fixWarning = fixed.warning;
  }
  return payload;
}

function lintFromArgs(args: Record<string, unknown>, withFix: boolean | "arg"): ToolResult {
  const text = args.text;
  if (typeof text !== "string") {
    return fail("text 인자가 필요합니다. 한국어 원고 문자열을 넣으세요.");
  }
  if (text.trim() === "") {
    return fail("입력이 비어 있습니다. 검사할 한국어 글을 text 에 넣으세요.");
  }
  if (text.length > MAX_LINT_CHARS) {
    return fail(
      `입력이 너무 깁니다 (최대 ${MAX_LINT_CHARS.toLocaleString("ko-KR")} UTF-16 코드 유닛, JavaScript String.length, 받은 값 ${text.length.toLocaleString("ko-KR")}). 유니코드 코드포인트가 아닙니다. 파일을 나누거나 CLI를 쓰세요.`,
    );
  }
  const disable = parseIdList(args.disable);
  if (disable === "bad") return fail("disable 은 규칙 id 문자열 배열이어야 합니다. 예: [\"KT001\"]");
  const only = parseIdList(args.only);
  if (only === "bad") return fail("only 는 규칙 id 문자열 배열이어야 합니다. 예: [\"KT004\"]");
  const style = parseStyle(args.style);
  if (style === "bad") {
    return fail("style 은 default 또는 formal 이어야 합니다. formal 은 법률·공문·기사입니다.");
  }
  const unknown = firstUnknownRule([...(disable ?? []), ...(only ?? [])]);
  if (unknown) return fail(unknownRuleMessage(unknown));
  const page = parsePage(args);
  if (page === "bad") {
    return fail("limit 과 offset 은 0 이상의 정수여야 합니다. limit 기본은 200, 최대 2000입니다.");
  }
  const fix = withFix === "arg" ? args.fix === true : withFix;
  return ok(lintPayload(text, disable, only, style, fix, page));
}

function parsePage(args: Record<string, unknown>): { limit?: number; offset?: number } | undefined | "bad" {
  const hasLimit = args.limit !== undefined;
  const hasOffset = args.offset !== undefined;
  if (!hasLimit && !hasOffset) return undefined;
  const limit = hasLimit ? asNonNegativeInt(args.limit) : undefined;
  const offset = hasOffset ? asNonNegativeInt(args.offset) : undefined;
  if (limit === "bad" || offset === "bad") return "bad";
  if (limit !== undefined && (limit < 1 || limit > MAX_FINDINGS_LIMIT)) return "bad";
  return { limit, offset };
}

function asNonNegativeInt(value: unknown): number | "bad" {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return "bad";
  return value;
}

export async function dispatchTool(name: string, args: Record<string, unknown> = {}): Promise<ToolResult> {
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
    return ok({
      summary: `규칙 ${rules.length}개`,
      count: rules.length,
      rules,
    });
  }
  if (name === TOOL_EXPLAIN) {
    const id = args.id ?? args.ruleId;
    if (typeof id !== "string" || !id.trim()) {
      return fail("id 인자가 필요합니다. 예: KT004. 목록은 list_korean_rules 로 보세요.");
    }
    const rule = getRule(id);
    if (!rule) return fail(unknownRuleMessage(id));
    return ok({
      summary: `${rule.id} ${rule.severity} — ${rule.description}`,
      id: rule.id,
      name: rule.name,
      severity: rule.severity,
      category: rule.category,
      description: rule.description,
      reason: rule.reason,
      suggestions: rule.suggestions,
      examples: rule.examples,
      fix: rule.fix ?? null,
    });
  }
  if (name === TOOL_LINT) return lintFromArgs(args, "arg");
  if (name === TOOL_APPLY) {
    const mode = args.return ?? "text";
    if (mode !== "text" && mode !== "diff") {
      return fail('return 은 "text" 또는 "diff" 여야 합니다. 긴 문서는 diff 를 권장합니다.');
    }
    const result = lintFromArgs(args, true);
    if (result.isError) return result;
    const payload = JSON.parse(toolText(result)) as {
      summary: string;
      applied?: number;
      fixedText?: string;
      fixWarning?: string;
      requested?: "text" | "diff";
      returned?: "text" | "diff";
      return?: "text" | "diff";
    };
    const next = payload.fixedText ?? String(args.text);
    const choice = chooseFixPayload(String(args.text), next, mode);
    if (choice.returned === "diff") {
      return ok({
        summary: `안전한 치환 ${payload.applied ?? 0}회, 바뀐 구간 ${choice.hunks?.length ?? 0}곳. 원문을 덮어쓰지 마세요. 긴 문서는 이 hunks 만 인용하세요.`,
        applied: payload.applied ?? 0,
        requested: choice.requested,
        returned: "diff",
        return: "diff",
        hunks: choice.hunks,
        ...(payload.fixWarning ? { fixWarning: payload.fixWarning } : {}),
      });
    }
    payload.summary =
      choice.requested === "diff"
        ? `안전한 치환 ${payload.applied ?? 0}회. diff가 본문보다 커서 text로 돌렸습니다. 원문을 덮어쓰지 마세요.`
        : `안전한 치환 ${payload.applied ?? 0}회. 원문을 덮어쓰지 말고 fixedText 를 제안하세요.`;
    payload.requested = choice.requested;
    payload.returned = "text";
    payload.return = "text";
    return ok(payload);
  }
  return fail(`알 수 없는 도구입니다: ${name}. lint_korean_text, list_korean_rules, apply_fixes, explain_rule 만 있습니다.`);
}

export function polishPromptMessages(text = ""): Array<{ role: "user"; content: { type: "text"; text: string } }> {
  const draft = text.trim();
  const body = draft
    ? `다음 한국어 원고를 kotone으로 다듬어 주세요.\n\n${draft}`
    : "사용자가 한국어 원고를 주면 lint_korean_text 로 검사한 뒤 다듬어 주세요.";
  return [{ role: "user", content: { type: "text", text: `${POLISH_INSTRUCTIONS}\n\n${body}` } }];
}

export function createKotoneServer(): Server {
  const server = new Server(
    { name: "kotone", version: VERSION },
    { capabilities: { tools: {}, prompts: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: TOOL_LINT,
        description:
          "한국어 초고를 검사합니다. 번역투·상투 구를 찾아 위치(line, column=유니코드 코드포인트, columnUtf16=에디터 UTF-16), 규칙 id, 한국어 이유, 대안을 반환합니다. 글을 바로 고치지 말고 이 결과를 인용한 뒤 제안하세요. style=formal 은 법률·공문·기사. disable 은 건너뛸 규칙 id 배열. fix=true 이면 CLI --fix 와 같은 안전한 치환만 fixedText 로 붙입니다(KT005→KT004, 최대 5회). 빈 문자열과 1,500,000 UTF-16 코드 유닛(JavaScript String.length, 유니코드 코드포인트 아님)을 넘는 입력은 isError. findings 가 많으면 기본 200건만 주고 limit/offset 으로 페이지를 넘깁니다. stats.total 이 전체 건수입니다.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["text"],
          properties: {
            text: {
              type: "string",
              description:
                "검사할 한국어 본문. 비우면 안 됩니다. 최대 1,500,000 UTF-16 코드 유닛(JavaScript String.length). 유니코드 코드포인트가 아닙니다.",
            },
            limit: {
              type: "number",
              description: "반환할 findings 최대 개수. 기본 200, 최대 2000. 전체 건수는 stats.total.",
            },
            offset: {
              type: "number",
              description: "건너뛸 findings 수. 페이지용.",
            },
            disable: {
              type: "array",
              items: { type: "string" },
              description: "건너뛸 규칙 id 또는 이름. 예: [\"KT001\",\"KT002\"]",
            },
            only: {
              type: "array",
              items: { type: "string" },
              description: "이 규칙만 실행. 예: [\"KT004\"]",
            },
            style: {
              type: "string",
              enum: ["default", "formal"],
              description:
                "default: 일반 산문. formal: 법률·공문·기사. KT001, KT002, KT014, KT015, KT016, KT018을 info로 낮추고 공문 머리·신문 원인 관용구는 숨깁니다. 장르를 추측하지 않습니다.",
            },
            fix: {
              type: "boolean",
              description:
                "true면 안전한 치환만 적용한 fixedText 를 붙입니다. 원문을 덮어쓰지 마세요. 전용 도구는 apply_fixes.",
            },
          },
        },
      },
      {
        name: TOOL_LIST,
        description:
          "kotone v0.2 규칙 목록(id, 심각도, 한국어 설명). 특정 규칙의 이유·예문은 explain_rule 을 쓰세요.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {},
        },
      },
      {
        name: TOOL_APPLY,
        description:
          "CLI --fix 와 같은 안전한 치환만 적용합니다(대안이 하나인 규칙, KT005→KT004 활용, 안정될 때까지 최대 5회). 기본 return=text 는 fixedText 전체. 긴 문서(수천 자 이상)는 return=diff 를 쓰세요. 긴 한 줄은 문장 단위로 쪼개고, diff 가 본문보다 크면 text 로 돌립니다. 응답의 returned 가 실제 형식입니다. 원본 파일을 덮어쓰지 마세요.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["text"],
          properties: {
            text: { type: "string", description: "치환할 한국어 본문" },
            disable: {
              type: "array",
              items: { type: "string" },
              description: "건너뛸 규칙 id. 대소문자 무시(kt004=KT004).",
            },
            style: {
              type: "string",
              enum: ["default", "formal"],
              description: "lint_korean_text 와 같은 style",
            },
            return: {
              type: "string",
              enum: ["text", "diff"],
              description:
                "text(기본): 전체 fixedText. diff: 바뀐 구간만(line, before, after). diff 가 본문보다 크면 text 로 돌리고 returned 에 실제 형식을 넣습니다.",
            },
          },
        },
      },
      {
        name: TOOL_EXPLAIN,
        description:
          "규칙 하나(KT004 등)의 한국어 이유, 제안, hit/miss 예문을 반환합니다. 없는 id 는 비슷한 규칙을 알려 줍니다.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["id"],
          properties: {
            id: { type: "string", description: "규칙 id 또는 이름. 대소문자 무시. 예: KT004, kt004" },
          },
        },
      },
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const name = request.params.name;
    const args = (request.params.arguments ?? {}) as Record<string, unknown>;
    return dispatchTool(name, args) as Promise<CallToolResult>;
  });

  server.setRequestHandler(ListPromptsRequestSchema, async () => ({
    prompts: [
      {
        name: PROMPT_POLISH,
        title: PROMPT_POLISH,
        description: "한국어 초고를 kotone 도구로 검사한 뒤 읽히는 글로 다듬습니다.",
        arguments: [{ name: "text", description: "다듬을 한국어 원고", required: true }],
      },
    ],
  }));

  server.setRequestHandler(GetPromptRequestSchema, async (request) => {
    const name = request.params.name;
    if (name !== PROMPT_POLISH) {
      throw new Error(`알 수 없는 프롬프트입니다: ${name}. '${PROMPT_POLISH}' 만 있습니다.`);
    }
    return {
      description: "한국어 초고를 kotone으로 다듬기",
      messages: polishPromptMessages(request.params.arguments?.text ?? ""),
    };
  });

  return server;
}

export async function startMcpServer(): Promise<void> {
  const server = createKotoneServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
