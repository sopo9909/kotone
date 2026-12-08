import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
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
    const result = scaffoldRule({ name: "wihan-overuse", rulesDir: dir });
    expect(result.id).toBe("KT039");
    expect(result.filename).toBe("KT039-wihan-overuse.json");
    const json = JSON.parse(readFileSync(result.path, "utf8")) as { id: string; name: string; examples: { hit: string[] } };
    expect(json.id).toBe("KT039");
    expect(json.name).toBe("wihan-overuse");
    expect(json.examples.hit.length).toBeGreaterThanOrEqual(2);
    expect(fillTemplate(template, "KT040", "demo")).toMatch(/"id": "KT040"/);
  });

  it("refuses to overwrite an existing id", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-rules-"));
    writeFileSync(join(dir, "_template.json"), template);
    writeFileSync(join(dir, "KT038-sanggihan.json"), "{}\n");
    expect(() => scaffoldRule({ name: "dup", id: "KT038", rulesDir: dir })).toThrow(/이미 있습니다/);
  });
});
