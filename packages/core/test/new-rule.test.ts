import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { overlappingRuleIds } from "../../../scripts/rule-overlap.mjs";
import { fillTemplate, nextRuleId, parseArgs, scaffoldRule, slugName } from "../../../scripts/new-rule.mjs";

const template = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../rules/_template.json"),
  "utf8",
);

describe("new-rule scaffold", () => {
  it("parses flags and picks the next id", () => {
    expect(parseArgs(["--name", "Foo Bar", "--dry-run"])).toMatchObject({ name: "Foo Bar", dryRun: true });
    expect(slugName("Foo Bar")).toBe("foo-bar");
    expect(nextRuleId(["KT038-sanggihan.json", "KT007-jeogin-overuse.json"])).toBe("KT039");
  });

  it("writes a JSON file from the template", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-rules-"));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "_template.json"), template);
    writeFileSync(join(dir, "KT038-sanggihan.json"), "{}\n");
    const result = scaffoldRule({ name: "colophon-widget", rulesDir: dir });
    expect(result.id).toBe("KT039");
    expect(result.filename).toBe("KT039-colophon-widget.json");
    const json = JSON.parse(readFileSync(result.path, "utf8")) as { id: string; name: string; examples: { hit: string[] } };
    expect(json.id).toBe("KT039");
    expect(json.name).toBe("colophon-widget");
    expect(json.examples.hit.length).toBeGreaterThanOrEqual(2);
    expect(fillTemplate(template, "KT040", "demo")).toMatch(/"id": "KT040"/);
  });

  it("refuses to overwrite an existing id", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-rules-"));
    writeFileSync(join(dir, "_template.json"), template);
    writeFileSync(join(dir, "KT038-sanggihan.json"), "{}\n");
    expect(() => scaffoldRule({ name: "dup", id: "KT038", rulesDir: dir })).toThrow(/이미 있습니다/);
  });

  it("rejects a pattern that overlaps KT003 (함에 있어서)", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-rules-"));
    writeFileSync(join(dir, "_template.json"), template);
    writeFileSync(
      join(dir, "KT003-e-isseoseo.json"),
      `${JSON.stringify({
        id: "KT003",
        matcher: { type: "regex", pattern: "에 있어서(?:는|도)?|함에 있어(?:서)?", flags: "g" },
        examples: { hit: ["교육에 있어서 신뢰가 중요하다."], miss: ["집에 있어."] },
      })}\n`,
    );
    expect(
      overlappingRuleIds(
        {
          id: "KT039",
          matcher: { type: "regex", pattern: "함에 있어서", flags: "g" },
          examples: { hit: ["함에 있어서 중요하다."], miss: [] },
        },
        [
          {
            id: "KT003",
            matcher: { type: "regex", pattern: "에 있어서(?:는|도)?|함에 있어(?:서)?", flags: "g" },
            examples: { hit: ["교육에 있어서 신뢰가 중요하다."], miss: [] },
          },
        ],
      ),
    ).toContain("KT003");
  });
});
