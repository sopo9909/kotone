import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { parseArgs, runCli, UsageError } from "../src/cli.js";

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
  };
  (io.stdin as unknown as { isTTY?: boolean }).isTTY = input.length === 0 ? true : false;
  (io.stdout as unknown as { isTTY?: boolean }).isTTY = false;
  return {
    io: io as unknown as NodeJS.Process,
    read: () => ({ stdout, stderr }),
  };
}

describe("parseArgs", () => {
  it("parses disable lists and fail-on", () => {
    const options = parseArgs(["node", "kotone", "--json", "--disable", "KT001,KT002", "--fail-on", "error", "a.txt"]);
    expect(options.json).toBe(true);
    expect(options.disable).toEqual(["KT001", "KT002"]);
    expect(options.failOn).toBe("error");
    expect(options.files).toEqual(["a.txt"]);
  });

  it("parses --style formal", () => {
    const options = parseArgs(["node", "kotone", "--style", "formal", "a.txt"]);
    expect(options.style).toBe("formal");
  });

  it("parses --fix", () => {
    const options = parseArgs(["node", "kotone", "--fix", "a.txt"]);
    expect(options.fix).toBe(true);
  });

  it("rejects unknown flags", () => {
    expect(() => parseArgs(["node", "kotone", "--nope"])).toThrow(UsageError);
  });
});

describe("runCli", () => {
  it("prints version", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--version"], io);
    expect(code).toBe(0);
    expect(read().stdout).toMatch(/0\.2\.0/);
  });

  it("lints a file and exits 1 when warnings exist", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--no-color", "examples/ai-sounding.txt"], io);
    expect(code).toBe(1);
    const { stdout } = read();
    expect(stdout).toMatch(/KT009/);
    expect(stdout).toMatch(/finding/);
  });

  it("emits JSON with findings", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--json", "examples/ai-sounding.txt"], io);
    expect(code).toBe(1);
    const payload = JSON.parse(read().stdout) as { findings: unknown[] };
    expect(payload.findings.length).toBeGreaterThan(0);
  });

  it("honors --fail-on never", async () => {
    const { io } = mockIo();
    const code = await runCli(["node", "kotone", "--fail-on", "never", "examples/ai-sounding.txt"], io);
    expect(code).toBe(0);
  });

  it("lints stdin", async () => {
    const { io, read } = mockIo("신청하는 것이 가능하다.\n");
    const code = await runCli(["node", "kotone", "--json", "--stdin"], io);
    expect(code).toBe(1);
    expect(read().stdout).toMatch(/KT004/);
  });

  it("applies --fix for regular KT004 and leaves irregulars", async () => {
    const { io, read } = mockIo("신청하는 것이 가능하다.\n듣는 것이 가능하다.\n");
    const code = await runCli(["node", "kotone", "--fix", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).toBe("신청할 수 있다.\n듣는 것이 가능하다.\n");
  });

  it("repeats --fix until overlapping KT005 and KT004 are stable", async () => {
    const { io, read } = mockIo("되어지는 것이 가능하다.\n");
    const code = await runCli(["node", "kotone", "--fix", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).toBe("될 수 있다.\n");
    expect(read().stderr).not.toMatch(/warning:/);
  });

  it("lists rules", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--list-rules"], io);
    expect(code).toBe(0);
    expect(read().stdout).toMatch(/KT001/);
  });

  it("shows usage when piped stdin is empty", async () => {
    const { io, read } = mockIo("");
    (io.stdin as unknown as { isTTY?: boolean }).isTTY = false;
    const code = await runCli(["node", "kotone"], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/입력이 비어 있습니다/);
    expect(read().stdout).not.toMatch(/finding 없음/);
  });

  it("prints Korean --help with a copy-paste example", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--help"], io);
    expect(code).toBe(0);
    expect(read().stdout).toMatch(/자연스러운 한국어 글쓰기/);
    const usage = read().stdout.split("사용법:")[1]?.split("예시:")[0] ?? "";
    const first = usage
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.includes("examples/readme.txt"));
    expect(first).toBe("node packages/cli/dist/bin.js examples/readme.txt");
    expect(read().stdout).toMatch(/종료 코드/);
  });

  it("preserves a missing trailing newline on --fix", async () => {
    const { io, read } = mockIo("신청하는 것이 가능하다.");
    const code = await runCli(["node", "kotone", "--fix", "--stdin"], io);
    expect(code).toBe(0);
    expect(read().stdout).toBe("신청할 수 있다.");
  });

  it("explains a missing file in Korean and exits 2", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "no-such-essay.txt"], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/파일을 찾을 수 없습니다: no-such-essay\.txt/);
  });

  it("explains an empty file in Korean and exits 2", async () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-cli-"));
    const file = join(dir, "empty.txt");
    writeFileSync(file, "  \n");
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", file], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/입력이 비어 있습니다/);
  });

  it("explains broken encoding in Korean and exits 2", async () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-cli-enc-"));
    const file = join(dir, "broken.txt");
    writeFileSync(file, Buffer.from([0xff, 0xfe, 0x80, 0x81]));
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", file], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/인코딩을 읽을 수 없습니다/);
    expect(read().stderr).toMatch(/UTF-8/);
  });

  it("explains an unknown option in Korean and exits 2", async () => {
    const { io, read } = mockIo();
    const code = await runCli(["node", "kotone", "--nope", "a.txt"], io);
    expect(code).toBe(2);
    expect(read().stderr).toMatch(/알 수 없는 옵션입니다: --nope/);
    expect(read().stderr).toMatch(/--help/);
  });

  it("README GitHub Action example exits 0", async () => {
    const { io, read } = mockIo();
    const code = await runCli(
      ["node", "kotone", "--fail-on", "error", "README.md", "docs/**/*.md"],
      io,
    );
    expect(read().stderr).toBe("");
    expect(code).toBe(0);
  });
});
