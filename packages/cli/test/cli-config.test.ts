import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Writable } from "node:stream";
import { afterEach, describe, expect, it } from "vitest";
import { runCli } from "../src/cli.js";

function mockIo(input = "") {
  let stdout = "";
  let stderr = "";
  const io = {
    stdin: Readable.from([input]) as unknown as NodeJS.ReadStream,
    stdout: new Writable({
      write(chunk, _enc, cb) {
        stdout += String(chunk);
        cb();
      },
    }) as unknown as NodeJS.WriteStream,
    stderr: new Writable({
      write(chunk, _enc, cb) {
        stderr += String(chunk);
        cb();
      },
    }) as unknown as NodeJS.WriteStream,
    env: process.env,
  };
  (io.stdin as unknown as { isTTY?: boolean }).isTTY = input.length === 0 ? true : false;
  (io.stdout as unknown as { isTTY?: boolean }).isTTY = false;
  return {
    io: io as unknown as NodeJS.Process,
    read: () => ({ stdout, stderr }),
  };
}

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "kotone-rc-"));
}

const previousCwd = process.cwd();
afterEach(() => {
  process.chdir(previousCwd);
});

describe("broken .kotonerc.json", () => {
  it("exits 2 with Korean path and position", async () => {
    const dir = tempDir();
    const file = join(dir, "ok.txt");
    writeFileSync(file, "오늘은 비가 온다.\n");
    writeFileSync(join(dir, ".kotonerc.json"), "{ disable: [\n");
    process.chdir(dir);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", file], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/\.kotonerc\.json/);
    expect(read().stderr).toMatch(/줄|위치/);
  });

  it("prints JSON error on stdout with --format json", async () => {
    const dir = tempDir();
    const file = join(dir, "ok.txt");
    writeFileSync(file, "오늘은 비가 온다.\n");
    writeFileSync(join(dir, ".kotonerc.json"), "{ disable: [\n");
    process.chdir(dir);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--format", "json", file], io);
    expect(code).toBe(2);
    const payload = JSON.parse(read().stdout) as { error: { code: string; message: string } };
    expect(payload.error.code).toBe("CONFIG_INVALID");
    expect(payload.error.message).toMatch(/\.kotonerc\.json/);
  });
});

describe("unknown rule ids", () => {
  it("accepts --disable kt004 case-insensitively", async () => {
    const { io, read } = mockIo("신청하는 것이 가능하다.\n");
    const code = await runCli(["node", "kotone", "--json", "--disable", "kt004", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).not.toMatch(/KT004/);
  });

  it("accepts lowercase ids in .kotonerc.json", async () => {
    const dir = tempDir();
    const file = join(dir, "ok.txt");
    writeFileSync(file, "신청하는 것이 가능하다.\n");
    writeFileSync(join(dir, ".kotonerc.json"), `${JSON.stringify({ disable: ["kt004"] })}\n`);
    process.chdir(dir);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", file], io);
    expect(code).toBe(0);
    expect(read().stdout).not.toMatch(/KT004/);
  });

  it("rejects --disable KT999 with similar ids and exit 2", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--disable", "KT999", "examples/readme.txt"], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/알 수 없는 규칙입니다: KT999/);
    expect(read().stderr).toMatch(/비슷한 규칙/);
    expect(read().stderr).toMatch(/KT0/);
  });

  it("rejects unknown ids in .kotonerc.json", async () => {
    const dir = tempDir();
    const file = join(dir, "ok.txt");
    writeFileSync(file, "오늘은 비가 온다.\n");
    writeFileSync(join(dir, ".kotonerc.json"), `${JSON.stringify({ disable: ["KT999"] })}\n`);
    process.chdir(dir);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", file], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/KT999/);
    expect(read().stderr).toMatch(/비슷한 규칙/);
  });

  it("warns on unknown keys in .kotonerc.json and still lints", async () => {
    const dir = tempDir();
    const file = join(dir, "ok.txt");
    writeFileSync(file, "오늘은 비가 온다.\n");
    writeFileSync(join(dir, ".kotonerc.json"), `${JSON.stringify({ disable: [], extra: true })}\n`);
    process.chdir(dir);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", file], io);
    expect(code).toBe(0);
    expect(read().stderr).toMatch(/알 수 없는 설정 키/);
    expect(read().stderr).toMatch(/extra/);
  });
});

describe("JSON error envelope", () => {
  it("emits FILE_NOT_FOUND on stdout for a missing file", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", "no-such-essay.txt"], io);
    expect(code).toBe(2);
    const payload = JSON.parse(read().stdout) as { error: { code: string; message: string } };
    expect(payload.error.code).toBe("FILE_NOT_FOUND");
    expect(payload.error.message).toMatch(/파일을 찾을 수 없습니다: no-such-essay\.txt/);
  });

  it("emits UNKNOWN_RULE on stdout for --disable KT999", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--format", "json", "--disable", "KT999", "examples/readme.txt"], io);
    expect(code).toBe(2);
    const payload = JSON.parse(read().stdout) as { error: { code: string; message: string } };
    expect(payload.error.code).toBe("UNKNOWN_RULE");
    expect(payload.error.message).toMatch(/알 수 없는 규칙입니다: KT999/);
    expect(payload.error.message).toMatch(/비슷한 규칙/);
  });

  it("does not append an error envelope after a successful JSON report", async () => {
    const dir = tempDir();
    const dirty = join(dir, "dirty.txt");
    writeFileSync(dirty, "신청하는 것이 가능하다.\n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", dirty, join(dir, "nope.txt")], io);
    expect(code).toBe(2);
    const payload = JSON.parse(read().stdout) as { findings: unknown[]; error?: unknown };
    expect(payload.findings.length).toBeGreaterThan(0);
    expect(payload.error).toBeUndefined();
    expect(read().stderr).toMatch(/파일을 찾을 수 없습니다/);
  });
});

describe("--help examples", () => {
  it("uses examples/readme.txt from the repo", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--help"], io);
    expect(code).toBe(0);
    expect(read().stdout).toMatch(/examples\/readme\.txt/);
    expect(read().stdout).toMatch(/node packages\/cli\/dist\/bin\.js examples\/readme\.txt/);
  });
});
