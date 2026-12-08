import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findingsAtOrAbove, lint } from "../src/index.js";
import { formatAccuracyTable, measureFolder, perHundred } from "../../../scripts/measure.mjs";

describe("scripts/measure", () => {
  it("formats findings per 100 characters and docs with findings", () => {
    const table = formatAccuracyTable({
      generated: { docs: 18, chars: 18000, findings: 562, docsWithFindings: 18, formalNonInfo: 400 },
      human: { docs: 12, chars: 12000, findings: 13, docsWithFindings: 2, formalNonInfo: 0 },
      commit: "5796567",
      date: "2026-12-09",
    });
    expect(table).toMatch(/\| 규모 \| 30편 \(생성 글 18, 사람 글 12\) \|/);
    expect(table).toMatch(/\| 생성 글 \| 100자당 3\.12건 \|/);
    expect(table).toMatch(/\| 사람 글 \| 100자당 0\.11건 \|/);
    expect(table).toMatch(/\| 사람 글 중 1건 이상 \| 2\/12 \|/);
    expect(table).toMatch(/\| `--style formal`에서 info 제외 \| 사람 글 0건 \|/);
    expect(table).toMatch(/\| 측정 커밋 \| `5796567` \|/);
    expect(table).toMatch(/\| 측정 날짜 \| 2026-12-09 \|/);
  });

  it("scores generated vs human folders", () => {
    const folder = mkdtempSync(join(tmpdir(), "kotone-measure-"));
    mkdirSync(join(folder, "generated"));
    mkdirSync(join(folder, "human"));
    writeFileSync(join(folder, "generated", "a.txt"), "신청하는 것이 가능하다.");
    writeFileSync(join(folder, "human", "b.txt"), "오늘 밥을 먹었다.");
    const table = measureFolder(
      folder,
      { commit: "abc1234", date: "2026-12-09" },
      { lint, findingsAtOrAbove },
    );
    expect(table).toMatch(/생성 글 1, 사람 글 1/);
    expect(table).toMatch(/사람 글 중 1건 이상 \| 0\/1/);
    expect(table).toMatch(/생성 글 \| 100자당 /);
    expect(table).toMatch(/측정 커밋 \| `abc1234`/);
    expect(Number(perHundred(1, 100))).toBe(1);
  });
});
