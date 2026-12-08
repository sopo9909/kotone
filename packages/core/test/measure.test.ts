import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findingsAtOrAbove, lint } from "../src/index.js";
import {
  charCount,
  detectGroups,
  formatAccuracyTable,
  measureFolder,
  perHundred,
  UNSPLIT_WARNING,
} from "../../../scripts/measure.mjs";

const stubLint = (text: string, options?: { style?: string }) => {
  const hit = text.includes("가능하다");
  if (!hit) return { findings: [] };
  if (options?.style === "formal") {
    return { findings: [{ severity: "info" as const }] };
  }
  return { findings: [{ severity: "error" as const }] };
};

const stubAtOrAbove = (findings: Array<{ severity: string }>, min: string) => {
  if (min === "warning") return findings.filter((finding) => finding.severity !== "info");
  return findings;
};

describe("scripts/measure", () => {
  it("counts length with trim, not raw text.length", () => {
    expect(charCount("  안녕\n")).toBe("안녕".length);
    expect(charCount("  안녕\n")).not.toBe("  안녕\n".length);
  });

  it("formats default, formal, and info-excluded AI/human rows", () => {
    const table = formatAccuracyTable({
      ai: {
        docs: 18,
        chars: 10000,
        defaultFindings: 325,
        defaultDocsWith: 18,
        formalFindings: 200,
        formalDocsWith: 15,
        formalNonInfo: 128,
      },
      human: {
        docs: 12,
        chars: 10000,
        defaultFindings: 14,
        defaultDocsWith: 2,
        formalFindings: 0,
        formalDocsWith: 0,
        formalNonInfo: 0,
      },
      commit: "8b32d43",
      date: "2026-12-09",
    });
    expect(table).toMatch(/\| 규모 \| 30편 \(AI 18, 사람 12\) \|/);
    expect(table).toMatch(/\| 기본 · AI \| 100자당 3\.25건 \|/);
    expect(table).toMatch(/\| 기본 · 사람 \| 100자당 0\.14건 \|/);
    expect(table).toMatch(/\| 기본 · 오탐 있는 사람 글 \| 2\/12 \|/);
    expect(table).toMatch(/\| `--style formal` · 사람 \| 100자당 0\.00건 \|/);
    expect(table).toMatch(/\| `--style formal` · 오탐 있는 사람 글 \| 0\/12 \|/);
    expect(table).toMatch(/\| formal info 제외 · AI \| 100자당 1\.28건 \|/);
    expect(table).toMatch(/\| formal info 제외 · 사람 \| 100자당 0\.00건 \|/);
    expect(table).toMatch(/\| 측정 커밋 \| `8b32d43` \|/);
    expect(table).toMatch(/\| 측정 날짜 \| 2026-12-09 \|/);
  });

  it("prefers ai/ and human/ subfolders", () => {
    const folder = mkdtempSync(join(tmpdir(), "kotone-measure-dirs-"));
    mkdirSync(join(folder, "ai"));
    mkdirSync(join(folder, "human"));
    writeFileSync(join(folder, "ai", "x.txt"), "  신청하는 것이 가능하다.  \n");
    writeFileSync(join(folder, "human", "y.txt"), "  오늘 밥을 먹었다.  \n");
    expect(detectGroups(folder).mode).toBe("folders");
    const { table, warning, mode } = measureFolder(
      folder,
      { commit: "abc1234", date: "2026-12-09" },
      { lint, findingsAtOrAbove },
    );
    expect(mode).toBe("folders");
    expect(warning).toBeUndefined();
    expect(table).toMatch(/AI 1, 사람 1/);
    expect(table).toMatch(/기본 · 오탐 있는 사람 글 \| 0\/1/);
    expect(table).toMatch(/측정 커밋 \| `abc1234`/);
    const padded = "  신청하는 것이 가능하다.  \n";
    expect(charCount(padded)).toBe(padded.trim().length);
  });

  it("splits a flat folder by A/H filename prefixes", () => {
    const folder = mkdtempSync(join(tmpdir(), "kotone-measure-prefix-"));
    writeFileSync(join(folder, "A01.txt"), "신청하는 것이 가능하다.");
    writeFileSync(join(folder, "H03.txt"), "오늘 밥을 먹었다.");
    writeFileSync(join(folder, "notes.txt"), "신청하는 것이 가능하다.");
    expect(detectGroups(folder).mode).toBe("prefix");
    const { table, warning } = measureFolder(
      folder,
      { commit: "abc1234", date: "2026-12-09" },
      { lint: stubLint, findingsAtOrAbove: stubAtOrAbove },
    );
    expect(warning).toBeUndefined();
    expect(table).toMatch(/AI 1, 사람 1/);
    expect(table).toMatch(/기본 · 오탐 있는 사람 글 \| 0\/1/);
    expect(table).toMatch(/기본 · AI \| 100자당 /);
    expect(Number(perHundred(1, 100))).toBe(1);
  });

  it("warns and prints overall when there is no AI/human split", () => {
    const folder = mkdtempSync(join(tmpdir(), "kotone-measure-flat-"));
    writeFileSync(join(folder, "essay.txt"), "신청하는 것이 가능하다.");
    const { table, warning, mode } = measureFolder(
      folder,
      { commit: "abc1234", date: "2026-12-09" },
      { lint, findingsAtOrAbove },
    );
    expect(mode).toBe("all");
    expect(warning).toBe(UNSPLIT_WARNING);
    expect(table).toMatch(/기본 · 전체 \| 100자당 /);
    expect(table).not.toMatch(/기본 · AI/);
  });
});
