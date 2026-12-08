import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lint, listRules } from "../src/index.js";
import { overlappingRuleIds } from "../../../scripts/rule-overlap.mjs";
import { readRules, ruleCount } from "../../../scripts/rule-files.mjs";
import { renderCatalog } from "../../../scripts/write-rules.mjs";
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const catalogPath = join(dirname(fileURLToPath(import.meta.url)), "../src/catalog.ts");

describe("JSON is the rule source of truth", () => {
  afterEach(() => {
    delete process.env.KOTONE_RULES_DIR;
  });

  it("listRules follows JSON files on disk", () => {
    expect(listRules()).toHaveLength(ruleCount());
  });

  it("catalog.ts is generated from JSON", () => {
    expect(readFileSync(catalogPath, "utf8")).toBe(renderCatalog());
  });

  it("loads a JSON-only rule without regenerating catalog.ts", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-json-rules-"));
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "KT999-colophon-widget.json"),
      `${JSON.stringify({
        id: "KT999",
        name: "colophon-widget",
        category: "ai-style",
        severity: "warning",
        description: "콜로폰위젯",
        reason: "JSON만 추가해도 엔진이 읽는지 확인합니다.",
        suggestions: ["콜로폰위젯만 남긴다"],
        matcher: { type: "regex", pattern: "콜로폰위젯", flags: "g" },
        examples: { hit: ["콜로폰위젯을 실행했다."], miss: ["위젯만 돌렸다."] },
      })}\n`,
    );
    process.env.KOTONE_RULES_DIR = dir;
    expect(listRules().map((rule) => rule.id)).toEqual(["KT999"]);
    expect(lint("콜로폰위젯을 실행했다.").findings.some((finding) => finding.ruleId === "KT999")).toBe(true);
  });

  it("treats 함에 있어서 as overlapping KT003", () => {
    expect(
      overlappingRuleIds(
        {
          id: "KT999",
          matcher: { type: "regex", pattern: "함에 있어서", flags: "g" },
          examples: { hit: ["교육함에 있어서 신뢰가 중요하다."], miss: [] },
        },
        readRules(),
      ),
    ).toContain("KT003");
  });
});
