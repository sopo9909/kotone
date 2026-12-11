import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable, Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { formatJson, lint } from "kotone-core";
import { runCli } from "../../../packages/cli/src/cli.js";
import {
  applyDraftFixes,
  countsLabel,
  highlightSpans,
  highlightedPlainText,
  isDarkTheme,
  debounceMsForLength,
  LINT_DEBOUNCE_MS,
  lintDraft,
  lintTrigger,
  nextTheme,
  severityLabel,
  themeFromStorage,
} from "../src/demo.js";
import { promptBareHint, promptPacks } from "../src/prompt-packs.js";
import { samples } from "../src/samples.js";

function mockIo(input = "") {
  let stdout = "";
  const io = {
    stdin: Readable.from([input]) as unknown as NodeJS.ReadStream,
    stdout: new Writable({
      write(chunk: string, _enc: unknown, cb: () => void) {
        stdout += String(chunk);
        cb();
      },
    }) as unknown as NodeJS.WriteStream,
    stderr: new Writable({
      write(_chunk: string, _enc: unknown, cb: () => void) {
        cb();
      },
    }) as unknown as NodeJS.WriteStream,
  };
  (io.stdin as unknown as { isTTY?: boolean }).isTTY = false;
  (io.stdout as unknown as { isTTY?: boolean }).isTTY = false;
  return { io: io as unknown as NodeJS.Process, read: () => stdout };
}

describe("web demo engine", () => {
  it("matches CLI JSON findings on the AI sample", async () => {
    const text = samples.ai?.text ?? "";
    const web = lintDraft(text, false);
    const { io, read } = mockIo(`${text}\n`);
    const code = await runCli(["node", "kotone", "--json", "--stdin"], io);
    expect(code).toBe(1);
    const cli = JSON.parse(read()) as { findings: Array<{ ruleId: string; line: number; column: number }> };
    expect(web.findings.map((finding) => `${finding.ruleId}:${finding.line}:${finding.column}`)).toEqual(
      cli.findings.map((finding) => `${finding.ruleId}:${finding.line}:${finding.column}`),
    );
    expect(JSON.parse(formatJson(lint(text), "stdin")).findings.length).toBe(web.findings.length);
  });

  it("lowers formal rules with the 격식체 toggle", () => {
    const text = "위원회에 의하여 결정되었다.";
    expect(lintDraft(text, false).findings.find((finding) => finding.ruleId === "KT014")?.severity).toBe("warning");
    expect(lintDraft(text, true).findings.find((finding) => finding.ruleId === "KT014")?.severity).toBe("info");
  });

  it("apply-fix matches CLI --fix including trailing newline", () => {
    expect(applyDraftFixes("되어지는 것이 가능하다.", false).text).toBe("될 수 있다.");
    expect(applyDraftFixes("되어지는 것이 가능하다.\n", false).text).toBe("될 수 있다.\n");
  });

  it("lengthens debounce for long drafts", () => {
    expect(debounceMsForLength(10)).toBe(LINT_DEBOUNCE_MS);
    expect(debounceMsForLength(80_000)).toBeGreaterThan(LINT_DEBOUNCE_MS);
  });

  it("does not lint while IME composition is in progress", () => {
    expect(lintTrigger({ type: "compositionstart" }, false)).toBe("skip");
    expect(lintTrigger({ type: "input", isComposing: true }, true)).toBe("skip");
    expect(lintTrigger({ type: "compositionend" }, false)).toBe("now");
    expect(lintTrigger({ type: "input", isComposing: false }, false)).toBe("debounce");
  });

  it("labels severity in Korean, not color alone", () => {
    expect(severityLabel("error")).toBe("오류");
    expect(severityLabel("warning")).toBe("경고");
    expect(countsLabel(lintDraft("오늘은 비가 온다.", false))).toBe("0건");
  });
});

describe("highlight overlay", () => {
  it("emits each source index once when findings overlap (cover 되어졌고)", () => {
    const text = samples.cover?.text ?? "";
    const third = text.split("\n")[2] ?? "";
    expect(third).toContain("되어졌고");
    expect(third).not.toContain("되어 되어졌");

    const result = lintDraft(text, false);
    const kt014 = result.findings.find((finding) => finding.ruleId === "KT014");
    const kt005 = result.findings.find((finding) => finding.ruleId === "KT005");
    expect(kt014).toBeTruthy();
    expect(kt005).toBeTruthy();
    expect(kt014!.index + kt014!.length).toBeGreaterThan(kt005!.index);

    const plain = highlightedPlainText(text, result.findings);
    expect(plain).toBe(text);
    expect((plain.match(/되어졌/g) ?? []).length).toBe(1);
    expect(plain).not.toMatch(/되어되어졌/);

    const span = highlightSpans(text, result.findings).find(
      (entry) => entry.start <= kt005!.index && entry.end >= kt005!.index + kt005!.length,
    );
    expect(span).toBeTruthy();
    expect(text.slice(span!.start, span!.end)).toContain("에 의해 계획이 되어졌");
  });

  it("does not clone mark boxes (wrap + clone duplicates CJK glyphs)", () => {
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../src/style.css"), "utf8");
    expect(css).not.toMatch(/box-decoration-break:\s*clone/);
  });

  it("keeps highlight merge independent from --fix cover", () => {
    const text = samples.cover?.text ?? "";
    const result = lintDraft(text, false);
    const plain = highlightedPlainText(text, result.findings);
    expect(plain).toBe(text);
    const fixed = applyDraftFixes(text, false);
    expect(fixed.text).not.toContain("되어졌");
    expect(fixed.text).toContain("되었");
    expect(plain.split("\n")[2]).toBe(text.split("\n")[2]);
    expect(highlightSpans(text, result.findings).some((span) => span.end > span.start)).toBe(true);
  });
});

describe("privacy copy", () => {
  it("tells the user drafts stay in the browser", () => {
    const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../index.html"), "utf8");
    expect(html).toMatch(/입력은 서버로 보내지 않습니다/);
    expect(html).toMatch(/프롬프트 복사/);
    expect(html).toMatch(/이유 없이 고친 글만/);
    expect(html).toMatch(/localStorage.getItem\("kotone-theme"\)/);
  });

  it("wires an auto-fix result copy control", () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../src/main.ts"), "utf8");
    expect(src).toMatch(/id="copy-fixed"/);
    expect(src).toMatch(/id="auto-fix-result"/);
    expect(src).toMatch(/자동 교정 결과 복사/);
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../src/style.css"), "utf8");
    expect(css).toMatch(/max-width:\s*435px/);
  });
});

describe("theme persistence helpers", () => {
  it("uses a saved value and otherwise follows the system", () => {
    expect(themeFromStorage("dark")).toBe("dark");
    expect(themeFromStorage("sepia")).toBeNull();
    expect(isDarkTheme("dark", false)).toBe(true);
    expect(isDarkTheme("light", true)).toBe(false);
    expect(isDarkTheme(null, true)).toBe(true);
    expect(isDarkTheme(null, false)).toBe(false);
    expect(nextTheme(true)).toBe("light");
  });
});

describe("prompt packs", () => {
  it("exposes copyable bodies with generated rules", () => {
    expect(promptPacks.map((pack) => pack.id)).toEqual(["default", "formal", "blog", "table", "light"]);
    expect(promptPacks[0]?.body).toMatch(/KT001:/);
    expect(promptPacks[0]?.body).toMatch(/고유명사/);
    expect(promptPacks[0]?.body).toMatch(/이유 없이 고친 글만/);
    expect(promptBareHint).toMatch(/고친 글만/);
  });
});
