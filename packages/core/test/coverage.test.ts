import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { lint } from "../src/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

/** Rules testers never saw in their 8 texts — each must fire on a realistic fixture. */
const previouslySilent = [
  "KT006",
  "KT007",
  "KT011",
  "KT013",
  "KT015",
  "KT016",
  "KT018",
  "KT022",
  "KT024",
];

describe("previously silent rules", () => {
  const text = readFileSync(join(root, "examples/coverage.txt"), "utf8");
  const ids = new Set(lint(text).findings.map((finding) => finding.ruleId));

  for (const id of previouslySilent) {
    it(`fires ${id} on realistic coverage.txt`, () => {
      expect(ids.has(id), `${id} did not match coverage.txt`).toBe(true);
    });
  }

  it("does not fire those rules on human blog/diary", () => {
    const blog = lint(readFileSync(join(root, "examples/human-blog.txt"), "utf8"));
    const diary = lint(readFileSync(join(root, "examples/natural.txt"), "utf8"));
    for (const id of previouslySilent) {
      expect(blog.findings.some((finding) => finding.ruleId === id)).toBe(false);
      expect(diary.findings.some((finding) => finding.ruleId === id)).toBe(false);
    }
  });
});
