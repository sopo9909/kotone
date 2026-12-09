import { describe, expect, it } from "vitest";
import { findBareNpxKotone, scanRepo, spanHasBareNpxKotone } from "../../../scripts/check-repo.mjs";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const bin = "kotone";
const bare = ["npx", bin].join(" ");
const local = ["npx", "--no", "--", bin].join(" ");
const scoped = ["npx", "-y", "kotone-cli"].join(" ");

describe("bare unscoped npx + bin in copy-pasteable code", () => {
  it("flags inline backticks and fenced blocks", () => {
    expect(spanHasBareNpxKotone(bare)).toBe(true);
    expect(findBareNpxKotone("do not run `" + bare + "`")).toHaveLength(1);
    expect(findBareNpxKotone("```bash\n" + bare + " essay.txt\n```")).toHaveLength(1);
  });

  it("allows --no, kotone-cli, and prose without backticks", () => {
    expect(spanHasBareNpxKotone(local)).toBe(false);
    expect(spanHasBareNpxKotone(scoped)).toBe(false);
    expect(spanHasBareNpxKotone(["npx", "-y", "kotone-mcp"].join(" "))).toBe(false);
    expect(findBareNpxKotone("npm의 unscoped 패키지 " + bin + "(1.3.0)은 다른 프로젝트입니다.")).toEqual([]);
    expect(findBareNpxKotone("`" + scoped + "`")).toEqual([]);
    expect(findBareNpxKotone("`" + local + " --version`")).toEqual([]);
  });

  it("scanRepo reports a markdown file with a bare command", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-npx-"));
    writeFileSync(join(dir, "note.md"), "run `" + bare + "` today\n");
    const failures = scanRepo(dir);
    expect(failures.some((line) => line.includes("unscoped npx"))).toBe(true);
  });
});
