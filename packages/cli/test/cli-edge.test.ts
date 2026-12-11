import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Writable } from "node:stream";
import { afterEach, describe, expect, it } from "vitest";
import { parseArgs, runCli } from "../src/cli.js";

function mockIo(input = "", env: { NO_COLOR?: string; isTTY?: boolean } = {}) {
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
    env: { ...process.env, ...env },
  };
  (io.stdin as unknown as { isTTY?: boolean }).isTTY = input.length === 0 ? true : false;
  (io.stdout as unknown as { isTTY?: boolean }).isTTY = env.isTTY ?? false;
  return {
    io: io as unknown as NodeJS.Process,
    read: () => ({ stdout, stderr }),
  };
}

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "kotone-edge-"));
}

const previousCwd = process.cwd();
afterEach(() => {
  process.chdir(previousCwd);
});

describe("CLI file args and exit codes", () => {
  it("lints several files and exits 1 if any has findings", async () => {
    const dir = tempDir();
    const clean = join(dir, "clean.txt");
    const dirty = join(dir, "dirty.txt");
    writeFileSync(clean, "오늘은 비가 온다.\n");
    writeFileSync(dirty, "신청하는 것이 가능하다.\n");
    const { io } = mockIo();
    const code = await runCli(["node", "kotone", "--no-color", clean, dirty], io);
    expect(code).toBe(1);
  });

  it("expands a glob and lints matching files", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "a.txt"), "신청하는 것이 가능하다.\n");
    writeFileSync(join(dir, "b.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "skip.md"), "신청하는 것이 가능하다.\n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", join(dir, "*.txt")], io);
    expect(code).toBe(1);
    expect(read().stdout).toMatch(/KT004/);
  });

  it("rejects a directory argument with exit 2", async () => {
    const dir = tempDir();
    mkdirSync(join(dir, "essays"));
    writeFileSync(join(dir, "essays", "a.txt"), "오늘은 비가 온다.\n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", join(dir, "essays")], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/디렉터리/);
  });

  it("exits 2 when a missing file is mixed with a good file, after reporting both", async () => {
    const dir = tempDir();
    const dirty = join(dir, "dirty.txt");
    writeFileSync(dirty, "신청하는 것이 가능하다.\n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", dirty, join(dir, "nope.txt")], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/파일을 찾을 수 없습니다/);
    expect(read().stdout).toMatch(/KT004/);
  });
});

describe("CLI --fix and --dry-run", () => {
  it("prints --fix on stdin to stdout", async () => {
    const { io, read } = mockIo("기록이 되어지는 경우가 있습니다.\n");
    const code = await runCli(["node", "kotone", "--fix", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).toBe("기록이 되는 경우가 있습니다.\n");
  });

  it("does not overwrite the source file on --fix", async () => {
    const dir = tempDir();
    const file = join(dir, "draft.txt");
    const original = "기록이 되어지는 경우가 있습니다.\n";
    writeFileSync(file, original);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--fix", file], io);
    expect(code).toBe(0);
    expect(read().stdout).toBe("기록이 되는 경우가 있습니다.\n");
    expect(readFileSync(file, "utf8")).toBe(original);
  });

  it("prints only a diff on --fix --dry-run and leaves the file", async () => {
    const dir = tempDir();
    const file = join(dir, "draft.txt");
    const original = "기록이 되어지는 경우가 있습니다.\n";
    writeFileSync(file, original);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--fix", "--dry-run", file], io);
    expect(code).toBe(0);
    expect(read().stdout).toMatch(/^--- /);
    expect(read().stdout).toContain("-기록이 되어지는 경우가 있습니다.");
    expect(read().stdout).toContain("+기록이 되는 경우가 있습니다.");
    expect(read().stdout).not.toMatch(/^기록이 되는/);
    expect(read().stderr).not.toMatch(/원본/);
    expect(readFileSync(file, "utf8")).toBe(original);
  });

  it("prints empty stdout when --fix --dry-run has nothing to change", async () => {
    const { io, read } = mockIo("오늘은 비가 온다.\n");
    const code = await runCli(["node", "kotone", "--fix", "--dry-run", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).toBe("");
  });
});

describe("CLI format, color, disable, config", () => {
  it("parses --format json as --json", () => {
    const options = parseArgs(["node", "kotone", "--format", "json", "a.txt"]);
    expect(options.json).toBe(true);
  });

  it("emits JSON with --format json", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--format", "json", "examples/ai-sounding.txt"], io);
    expect(code).toBe(1);
    const payload = JSON.parse(read().stdout) as { findings: unknown[]; filename: string };
    expect(payload.filename).toBe("examples/ai-sounding.txt");
    expect(payload.findings.length).toBeGreaterThan(0);
  });

  it("strips color when NO_COLOR is set even if stdout is a TTY", async () => {
    const { io, read } = mockIo("", { NO_COLOR: "1", isTTY: true });
    const code = await runCli(["node", "kotone", "examples/ai-sounding.txt"], io);
    expect(code).toBe(1);
    expect(read().stdout).not.toMatch(/\u001b\[/);
  });

  it("honors --disable KT004", async () => {
    const { io, read } = mockIo("신청하는 것이 가능하다.\n");
    const code = await runCli(["node", "kotone", "--json", "--disable", "KT004", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).not.toMatch(/KT004/);
  });

  it("loads disable from .kotonerc.json in the working directory", async () => {
    const dir = tempDir();
    const file = join(dir, "essay.txt");
    writeFileSync(file, "신청하는 것이 가능하다.\n");
    writeFileSync(join(dir, ".kotonerc.json"), `${JSON.stringify({ disable: ["KT004"] })}\n`);
    process.chdir(dir);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", file], io);
    expect(code).toBe(0);
    expect(read().stdout).not.toMatch(/KT004/);
  });

  it("shows the pre-publish node binary in --help", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--help"], io);
    expect(code).toBe(0);
    expect(read().stdout).toMatch(/node packages\/cli\/dist\/bin\.js examples\/readme\.txt/);
    expect(read().stdout).toMatch(/--max-file-size/);
  });
});

describe("CLI size and glob limits", () => {
  it("parses --max-file-size and --max-files", () => {
    const options = parseArgs(["node", "kotone", "--max-file-size", "2048", "--max-files=10", "a.txt"]);
    expect(options.maxFileSize).toBe(2048);
    expect(options.maxFiles).toBe(10);
  });

  it("exits 2 when a file exceeds --max-file-size", async () => {
    const dir = tempDir();
    const file = join(dir, "big.txt");
    writeFileSync(file, `${"가".repeat(200)}신청하는 것이 가능하다.\n`);
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", "--max-file-size", "40", file], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/너무 큽니다/);
    expect(read().stdout).toMatch(/FILE_TOO_LARGE/);
  });

  it("exits 2 when stdin exceeds --max-file-size", async () => {
    const { io, read } = mockIo(`${"오늘은 맑다. ".repeat(50)}신청하는 것이 가능하다.\n`);
    const code = await runCli(["node", "kotone", "--json", "--stdin", "--max-file-size", "40"], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/표준입력/);
    expect(read().stdout).toMatch(/STDIN_TOO_LARGE/);
  });

  it("exits 2 when the glob expands past --max-files", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "a.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "b.txt"), "오늘은 비가 온다.\n");
    writeFileSync(join(dir, "c.txt"), "오늘은 비가 온다.\n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--max-files", "2", join(dir, "*.txt")], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/너무 많습니다/);
  });

  it("lints a glob of 1000 small files", async () => {
    const dir = tempDir();
    const nested = join(dir, "batch");
    mkdirSync(nested);
    for (let i = 0; i < 1000; i += 1) {
      writeFileSync(join(nested, `n${String(i).padStart(4, "0")}.txt`), "오늘은 비가 온다.\n");
    }
    const { io } = mockIo();
    const started = Date.now();
    const code = await runCli(["node", "kotone", "--fail-on", "never", join(nested, "*.txt")], io);
    expect(code).toBe(0);
    expect(Date.now() - started).toBeLessThan(20_000);
  });
});
