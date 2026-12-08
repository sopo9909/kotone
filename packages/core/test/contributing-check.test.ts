import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  assertBuildBeforeLint,
  assertKoreanEnglishCommandsMatch,
  extractFencedCommands,
  runnableSetupLines,
} from "../../../scripts/contributing-check.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

describe("CONTRIBUTING command order", () => {
  it("puts npm run build before npm run lint in Korean and English", () => {
    for (const name of ["CONTRIBUTING.md", "CONTRIBUTING.en.md"]) {
      const blocks = extractFencedCommands(readFileSync(join(root, name), "utf8"));
      expect(blocks.length, name).toBeGreaterThanOrEqual(3);
      const setup = runnableSetupLines(blocks[0] ?? []);
      expect(() => assertBuildBeforeLint(setup)).not.toThrow();
      expect(blocks[1]?.some((line) => line.includes("new-rule")), name).toBe(true);
      expect(blocks[1]?.join("\n"), name).toMatch(/colophon-widget/);
      expect(blocks[1]?.join("\n"), name).not.toMatch(/함에 있어서/);
      expect(blocks[2]?.some((line) => line.includes("mcp:smoke")), name).toBe(true);
    }
  });

  it("keeps Korean and English bash command lists identical", () => {
    const ko = readFileSync(join(root, "CONTRIBUTING.md"), "utf8");
    const en = readFileSync(join(root, "CONTRIBUTING.en.md"), "utf8");
    expect(() => assertKoreanEnglishCommandsMatch(ko, en)).not.toThrow();
  });
});
