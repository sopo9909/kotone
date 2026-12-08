import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { expandPathPattern } from "../src/files.js";
import { Readable, Writable } from "node:stream";
import { runCli } from "../src/cli.js";

function tempDir() {
  return mkdtempSync(join(tmpdir(), "kotone-glob-"));
}

function mockIo() {
  let stdout = "";
  let stderr = "";
  const io = {
    stdin: Readable.from([""]) as unknown as NodeJS.ReadStream,
    stdout: new Writable({
      write(chunk: unknown, _enc: unknown, cb: (err?: Error | null) => void) {
        stdout += String(chunk);
        cb();
      },
    }) as unknown as NodeJS.WriteStream,
    stderr: new Writable({
      write(chunk: unknown, _enc: unknown, cb: (err?: Error | null) => void) {
        stderr += String(chunk);
        cb();
      },
    }) as unknown as NodeJS.WriteStream,
  };
  (io.stdout as unknown as { isTTY?: boolean }).isTTY = false;
  return {
    io: io as unknown as NodeJS.Process,
    read: () => ({ stdout, stderr }),
  };
}

describe("nested directory globs", () => {
  it("expands dir/**/*.txt across nested folders", () => {
    const dir = tempDir();
    mkdirSync(join(dir, "a", "b"), { recursive: true });
    writeFileSync(join(dir, "top.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "a", "mid.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "a", "b", "deep.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "a", "skip.md"), "오늘은 비가 온다.\n");
    const result = expandPathPattern(join(dir, "**", "*.txt"));
    expect(result.error).toBeUndefined();
    expect(result.files.map((file) => file.replace(/\\/g, "/")).sort()).toEqual(
      [
        join(dir, "a", "b", "deep.txt"),
        join(dir, "a", "mid.txt"),
        join(dir, "top.txt"),
      ]
        .map((file) => file.replace(/\\/g, "/"))
        .sort(),
    );
  });

  it("keeps one-level *.txt from matching nested files", () => {
    const dir = tempDir();
    mkdirSync(join(dir, "nested"));
    writeFileSync(join(dir, "top.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "nested", "deep.txt"), "오늘은 비가 온다.\n");
    const result = expandPathPattern(join(dir, "*.txt"));
    expect(result.files.map((file) => file.replace(/\\/g, "/"))).toEqual([
      join(dir, "top.txt").replace(/\\/g, "/"),
    ]);
  });

  it("lints nested glob from the CLI", async () => {
    const dir = tempDir();
    mkdirSync(join(dir, "essays", "2026"), { recursive: true });
    writeFileSync(join(dir, "essays", "2026", "one.txt"), "교육에 있어서 신뢰가 중요하다.\n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", join(dir, "essays", "**", "*.txt")], io);
    expect(code).toBe(1);
    const payload = JSON.parse(read().stdout) as { findings: unknown[] };
    expect(payload.findings.length).toBeGreaterThan(0);
  });
});
