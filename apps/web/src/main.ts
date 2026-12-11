import { applyFixes, type LintResult } from "kotone-core";
import {
  applyDraftFixes,
  clusterFindings,
  countsLabel,
  debounceMsForLength,
  highlightPrimary,
  highlightSpans,
  isDarkTheme,
  LIST_GROUP_CAP,
  LONG_DOC_CHARS,
  lintDraft,
  lintTrigger,
  liveAnnouncement,
  nextTheme,
  prefersReducedMotion,
  severityLabel,
  THEME_STORAGE_KEY,
  themeFromStorage,
} from "./demo.js";
import type { WorkerRequest, WorkerResponse } from "./lint-worker.js";
import { promptBareHint, promptPacks } from "./prompt-packs.js";
import { samples } from "./samples.js";

const editor = document.querySelector<HTMLTextAreaElement>("#editor")!;
const marks = document.querySelector<HTMLElement>("#marks")!;
const diff = document.querySelector<HTMLElement>("#diff")!;
const list = document.querySelector<HTMLElement>("#list")!;
const counts = document.querySelector<HTMLElement>("#counts")!;
const status = document.querySelector<HTMLElement>("#status")!;
const live = document.querySelector<HTMLElement>("#live")!;
const styleFormal = document.querySelector<HTMLInputElement>("#style-formal")!;
const applyBtn = document.querySelector<HTMLButtonElement>("#apply-fix")!;
const copyBtn = document.querySelector<HTMLButtonElement>("#copy-text")!;
const copyPromptBtn = document.querySelector<HTMLButtonElement>("#copy-prompt")!;
const promptSelect = document.querySelector<HTMLSelectElement>("#prompt-pack")!;
const promptBare = document.querySelector<HTMLInputElement>("#prompt-bare")!;
const themeBtn = document.querySelector<HTMLButtonElement>("#theme-toggle")!;

let view: "edit" | "marks" | "diff" = "edit";
let sampleKey = "ai";
let activeIndex: number | null = null;
let timer = 0;
let composing = false;
let workId = 0;
let lastResult: LintResult | null = null;
let worker: Worker | null = null;
try {
  worker = new Worker(new URL("./lint-worker.ts", import.meta.url), { type: "module" });
} catch {
  worker = null;
}
if (worker) {
  worker.addEventListener("message", (event: MessageEvent<WorkerResponse>) => {
    const msg = event.data;
    if (msg.id !== workId) return;
    if (msg.kind === "lint") {
      applyLintResult(msg.result);
      return;
    }
    editor.value = msg.text;
    live.textContent = `안전한 치환 ${msg.applied}회를 편집기에 넣었습니다. 원본 파일은 바뀌지 않습니다.`;
    render();
  });
}

function formal(): boolean {
  return styleFormal.checked;
}

function applyLintResult(result: LintResult) {
  lastResult = result;
  renderList(result);
  renderMarks(result);
  renderDiff(result);
  counts.textContent = countsLabel(result);
  status.textContent =
    result.stats.total === 0
      ? "걸리는 구문이 없습니다. 규칙이 놓치는 어색함은 이슈로 알려 주세요."
      : "찾기 항목을 누르면 본문 위치로 이동합니다. 제안은 참고용입니다.";
  live.textContent = liveAnnouncement(result);
}

function render() {
  const text = editor.value;
  const isFormal = formal();
  if (!worker) {
    applyLintResult(lintDraft(text, isFormal));
    return;
  }
  const id = ++workId;
  const request: WorkerRequest = { id, kind: "lint", text, formal: isFormal };
  worker.postMessage(request);
}

function renderList(result: ReturnType<typeof lintDraft>) {
  list.replaceChildren();
  const groups = clusterFindings(result.findings, LIST_GROUP_CAP);
  if (groups.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "비어 있습니다. 글을 붙여 넣거나 다른 예시를 눌러 보세요.";
    list.append(empty);
    return;
  }
  groups.forEach((group, groupIndex) => {
    const finding = group[0];
    if (!finding) return;
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "finding-card";
    button.setAttribute("aria-current", groupIndex === activeIndex ? "true" : "false");
    if (groupIndex === activeIndex) item.classList.add("active");
    button.innerHTML = `
      <div class="meta">
        <span class="sev ${finding.severity}"><span class="sev-mark" aria-hidden="true"></span>${severityLabel(finding.severity)}</span>
        <span>${escapeHtml(group.map((entry) => entry.ruleId).join(" · "))}</span>
        <span>${finding.line}줄 ${finding.column}열</span>
      </div>
      <h3>${escapeHtml(finding.description)}</h3>
      <p>${escapeHtml(finding.matchedText)}</p>
      <p>${escapeHtml(finding.reason)}</p>
      <p>제안: ${finding.suggestions.map(escapeHtml).join(" · ")}</p>
    `;
    button.addEventListener("click", () => jumpTo(groupIndex, finding.index, finding.length));
    item.append(button);
    list.append(item);
  });
  if (groups.length >= LIST_GROUP_CAP && result.stats.total > groups.length) {
    const more = document.createElement("li");
    more.innerHTML = `<p class="empty">목록은 ${groups.length}개까지 보여 줍니다. 전체 ${result.stats.total}건은 카운트를 보세요.</p>`;
    list.append(more);
  }
}

function jumpTo(groupIndex: number, index: number, length: number) {
  activeIndex = groupIndex;
  editor.focus();
  editor.setSelectionRange(index, index + length);
  view = "marks";
  syncView();
  if (lastResult) applyLintResult(lastResult);
  else render();
  const mark = markAtIndex(index);
  mark?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function markAtIndex(index: number): HTMLElement | undefined {
  return [...marks.querySelectorAll("mark")].find((el) => {
    const start = Number(el.dataset.start);
    const end = Number(el.dataset.end);
    return index >= start && index < end;
  });
}

function renderMarks(result: ReturnType<typeof lintDraft>) {
  marks.replaceChildren();
  const text = result.text;
  if (text.length >= LONG_DOC_CHARS) {
    marks.textContent = "긴 글 강조는 생략합니다. 왼쪽 목록에서 위치를 누르세요.";
    return;
  }
  if (result.findings.length === 0) {
    marks.textContent = text;
    return;
  }
  const spans = highlightSpans(text, result.findings);
  let cursor = 0;
  const frag = document.createDocumentFragment();
  const listGroups = clusterFindings(result.findings, LIST_GROUP_CAP);
  spans.forEach((span, spanIndex) => {
    const finding = highlightPrimary(span.findings);
    if (!finding) return;
    const start = Math.max(span.start, cursor);
    if (span.start > cursor) frag.append(text.slice(cursor, span.start));
    if (!(start < span.end)) {
      cursor = Math.max(cursor, span.end);
      return;
    }
    const mark = document.createElement("mark");
    mark.className = finding.severity;
    mark.id = `m-${spanIndex}`;
    mark.dataset.start = String(span.start);
    mark.dataset.end = String(span.end);
    mark.tabIndex = 0;
    mark.setAttribute(
      "aria-label",
      `${severityLabel(finding.severity)} ${span.findings.map((entry) => entry.ruleId).join(", ")}`,
    );
    mark.title = span.findings.map((entry) => `${entry.ruleId}: ${entry.description}`).join(" · ");
    mark.textContent = text.slice(start, span.end);
    const activate = () => {
      const groupIndex = listGroups.findIndex((group) =>
        group.some((entry) => entry.index === finding.index && entry.ruleId === finding.ruleId),
      );
      activeIndex = groupIndex >= 0 ? groupIndex : spanIndex;
      render();
    };
    mark.addEventListener("click", activate);
    mark.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
    frag.append(mark);
    cursor = span.end;
  });
  if (cursor < text.length) frag.append(text.slice(cursor));
  marks.append(frag);
}

function renderDiff(result: ReturnType<typeof lintDraft>) {
  if (result.text.length >= LONG_DOC_CHARS) {
    diff.replaceChildren();
    diff.textContent = "긴 글은 교정 전후 전체를 그리지 않습니다. 목록에서 위치를 확인하세요.";
    return;
  }
  const fixed = applyFixes(result.text, result.findings, { style: formal() ? "formal" : "default" });
  const after = fixed.text;
  const noteParts: string[] = [];
  if (result.findings.length > 0) {
    noteParts.push("자동 치환이 있는 규칙만 고쳤습니다. 나머지는 제안 카드의 대안을 참고하세요.");
  }
  if (fixed.applied === 0 && result.findings.length > 0) {
    noteParts.push("이 글에는 자동으로 바꿀 구가 없습니다.");
  }
  if (fixed.warning) noteParts.push(fixed.warning);
  const note = noteParts.length ? `<p class="hint">${noteParts.join(" ")}</p>` : "";
  diff.replaceChildren();
  diff.insertAdjacentHTML(
    "afterbegin",
    `<div class="diff-grid">
      <div class="diff-col">
        <h3>고치기 전</h3>
        <div class="before${result.findings.length ? " dirty" : ""}">${escapeHtml(result.text)}</div>
      </div>
      <div class="diff-col">
        <h3>
          자동 교정
          <button type="button" id="copy-fixed" aria-label="자동 교정 결과 복사">복사</button>
        </h3>
        <div class="after" id="auto-fix-result">${escapeHtml(after)}</div>
        ${note}
      </div>
    </div>`,
  );
  const copyFixed = diff.querySelector<HTMLButtonElement>("#copy-fixed");
  copyFixed?.addEventListener("click", async () => {
    const text = document.querySelector("#auto-fix-result")?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      live.textContent = "자동 교정 결과를 클립보드에 복사했습니다.";
    } catch {
      live.textContent = "복사에 실패했습니다. 교정 결과를 직접 선택해 복사하세요.";
    }
  });
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function syncView() {
  editor.hidden = view !== "edit";
  marks.hidden = view !== "marks";
  diff.hidden = view !== "diff";
  document.querySelectorAll<HTMLButtonElement>(".modes button").forEach((button) => {
    button.classList.toggle("on", button.dataset.view === view);
    button.setAttribute("aria-selected", String(button.dataset.view === view));
    button.tabIndex = button.dataset.view === view ? 0 : -1;
  });
}

function scheduleLint(kind: ReturnType<typeof lintTrigger>) {
  if (kind === "skip") return;
  window.clearTimeout(timer);
  if (kind === "now") {
    render();
    return;
  }
  timer = window.setTimeout(render, debounceMsForLength(editor.value.length));
}

document.querySelectorAll<HTMLButtonElement>("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => {
    sampleKey = button.dataset.sample ?? "ai";
    const sample = samples[sampleKey];
    if (!sample) return;
    editor.value = sample.text;
    document.querySelectorAll<HTMLButtonElement>("[data-sample]").forEach((node) => {
      node.classList.toggle("on", node === button);
      node.setAttribute("aria-pressed", String(node === button));
    });
    activeIndex = null;
    render();
  });
});

const modeButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-view]")];
modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    view = (button.dataset.view as typeof view) ?? "edit";
    syncView();
  });
  button.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const index = modeButtons.indexOf(button);
    const next = event.key === "ArrowRight" ? (index + 1) % modeButtons.length : (index - 1 + modeButtons.length) % modeButtons.length;
    const target = modeButtons[next];
    if (!target) return;
    view = (target.dataset.view as typeof view) ?? "edit";
    syncView();
    target.focus();
  });
});

styleFormal.addEventListener("change", () => {
  styleFormal.setAttribute("aria-checked", String(styleFormal.checked));
  render();
});

promptBare.addEventListener("change", () => {
  promptBare.setAttribute("aria-checked", String(promptBare.checked));
});

applyBtn.addEventListener("click", () => {
  sampleKey = "custom";
  clearSample();
  if (worker) {
    const id = ++workId;
    const request: WorkerRequest = { id, kind: "fix", text: editor.value, formal: formal() };
    worker.postMessage(request);
    return;
  }
  const fixed = applyDraftFixes(editor.value, formal());
  editor.value = fixed.text;
  live.textContent = `안전한 치환 ${fixed.applied}회를 편집기에 넣었습니다. 원본 파일은 바뀌지 않습니다.`;
  render();
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    live.textContent = "현재 글을 클립보드에 복사했습니다.";
  } catch {
    live.textContent = "복사에 실패했습니다. 텍스트를 직접 선택해 복사하세요.";
  }
});

copyPromptBtn.addEventListener("click", async () => {
  const pack = promptPacks.find((item) => item.id === promptSelect.value) ?? promptPacks[0];
  if (!pack) {
    live.textContent = "프롬프트를 찾지 못했습니다.";
    return;
  }
  const text = promptBare.checked ? `${pack.body}\n\n${promptBareHint}` : pack.body;
  try {
    await navigator.clipboard.writeText(text);
    live.textContent = promptBare.checked
      ? `${pack.title} 프롬프트(이유 없이 고친 글만)를 클립보드에 복사했습니다.`
      : `${pack.title} 프롬프트를 클립보드에 복사했습니다.`;
  } catch {
    live.textContent = "복사에 실패했습니다. 프롬프트 페이지에서 텍스트를 선택해 복사하세요.";
  }
});

function prefersDark(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
}

function currentIsDark(): boolean {
  return isDarkTheme(themeFromStorage(document.documentElement.dataset.theme), prefersDark());
}

function syncThemeButton(): void {
  const dark = currentIsDark();
  themeBtn.setAttribute("aria-pressed", String(dark));
  themeBtn.textContent = dark ? "밝은 화면" : "어두운 화면";
}

function persistTheme(next: "light" | "dark"): void {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // private mode
  }
  syncThemeButton();
}

themeBtn.addEventListener("click", () => {
  persistTheme(nextTheme(currentIsDark()));
});

syncThemeButton();

editor.addEventListener("compositionstart", () => {
  composing = true;
});
editor.addEventListener("compositionend", () => {
  composing = false;
  scheduleLint(lintTrigger({ type: "compositionend" }, false));
});
editor.addEventListener("input", (event) => {
  sampleKey = "custom";
  clearSample();
  const composingNow = event instanceof InputEvent ? event.isComposing : composing;
  scheduleLint(lintTrigger({ type: "input", isComposing: composingNow }, composing || composingNow));
});

function clearSample() {
  document.querySelectorAll<HTMLButtonElement>("[data-sample]").forEach((node) => {
    node.classList.remove("on");
    node.setAttribute("aria-pressed", "false");
  });
}

editor.value = samples.ai?.text ?? "";
syncView();
styleFormal.setAttribute("aria-checked", String(styleFormal.checked));
promptBare.setAttribute("aria-checked", String(promptBare.checked));
render();
