import { applyFixes, lint, type Finding, type LintResult } from "@kotone/core";
import { samples } from "./samples.js";

const editor = document.querySelector<HTMLTextAreaElement>("#editor")!;
const marks = document.querySelector<HTMLElement>("#marks")!;
const diff = document.querySelector<HTMLElement>("#diff")!;
const list = document.querySelector<HTMLElement>("#list")!;
const counts = document.querySelector<HTMLElement>("#counts")!;
const status = document.querySelector<HTMLElement>("#status")!;

let view: "edit" | "marks" | "diff" = "edit";
let sampleKey = "ai";
let activeIndex: number | null = null;
let timer = 0;

function current(): LintResult {
  return lint(editor.value);
}

function render() {
  const result = current();
  renderList(result);
  renderMarks(result);
  renderDiff(result);
  const { stats } = result;
  counts.textContent = `${stats.total} · error ${stats.error} · warning ${stats.warning} · info ${stats.info}`;
  status.textContent =
    stats.total === 0
      ? "걸리는 구문이 없습니다. 규칙이 놓치는 어색함은 이슈로 알려 주세요."
      : "표시를 누르면 본문 위치로 이동합니다. 제안은 참고용입니다.";
}

function renderList(result: LintResult) {
  list.replaceChildren();
  if (result.findings.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "비어 있습니다. 글을 붙여 넣거나 다른 예시를 눌러 보세요.";
    list.append(empty);
    return;
  }
  result.findings.forEach((finding, index) => {
    const item = document.createElement("li");
    if (index === activeIndex) item.classList.add("active");
    item.innerHTML = `
      <div class="meta">
        <span class="sev ${finding.severity}">${finding.severity}</span>
        <span>${finding.ruleId}</span>
        <span>${finding.line}:${finding.column}</span>
      </div>
      <h3>${escapeHtml(finding.description)}</h3>
      <p>${escapeHtml(finding.matchedText)}</p>
      <p>${escapeHtml(finding.reason)}</p>
      <p>제안: ${finding.suggestions.map(escapeHtml).join(" · ")}</p>
    `;
    item.addEventListener("click", () => {
      activeIndex = index;
      editor.focus();
      editor.setSelectionRange(finding.index, finding.index + finding.length);
      view = "marks";
      syncView();
      render();
      document.getElementById(`m-${index}`)?.scrollIntoView({ block: "center" });
    });
    list.append(item);
  });
}

function renderMarks(result: LintResult) {
  marks.replaceChildren();
  const text = result.text;
  if (result.findings.length === 0) {
    marks.textContent = text;
    return;
  }
  const sorted = [...result.findings].sort((a, b) => a.index - b.index);
  const used: Finding[] = [];
  for (const finding of sorted) {
    if (used.some((other) => overlap(other, finding))) continue;
    used.push(finding);
  }
  let cursor = 0;
  const frag = document.createDocumentFragment();
  used.forEach((finding) => {
    const originalIndex = result.findings.indexOf(finding);
    if (finding.index > cursor) {
      frag.append(text.slice(cursor, finding.index));
    }
    const mark = document.createElement("mark");
    mark.className = finding.severity;
    mark.id = `m-${originalIndex}`;
    mark.title = `${finding.ruleId}: ${finding.description}`;
    mark.textContent = text.slice(finding.index, finding.index + finding.length);
    mark.addEventListener("click", () => {
      activeIndex = originalIndex;
      render();
    });
    frag.append(mark);
    cursor = finding.index + finding.length;
  });
  if (cursor < text.length) frag.append(text.slice(cursor));
  marks.append(frag);
}

function renderDiff(result: LintResult) {
  const canned = samples[sampleKey]?.after;
  const after = canned ?? applyFixes(result.text, result.findings).text;
  const note =
    !canned && result.findings.length > 0
      ? `<p class="hint">자동 치환이 있는 규칙만 고쳤습니다. 나머지는 제안 카드의 대안을 참고하세요.</p>`
      : "";
  diff.replaceChildren();
  diff.insertAdjacentHTML(
    "afterbegin",
    `<div class="diff-grid">
      <div class="diff-col">
        <h3>before</h3>
        <div class="before${result.findings.length ? " dirty" : ""}">${escapeHtml(result.text)}</div>
      </div>
      <div class="diff-col">
        <h3>after</h3>
        <div class="after">${escapeHtml(after)}</div>
        ${note}
      </div>
    </div>`,
  );
}

function overlap(a: Finding, b: Finding): boolean {
  return a.index < b.index + b.length && b.index < a.index + a.length;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function syncView() {
  editor.hidden = view !== "edit";
  marks.hidden = view !== "marks";
  diff.hidden = view !== "diff";
  document.querySelectorAll<HTMLButtonElement>(".modes button").forEach((button) => {
    button.classList.toggle("on", button.dataset.view === view);
    button.setAttribute("aria-selected", String(button.dataset.view === view));
  });
}

document.querySelectorAll<HTMLButtonElement>("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => {
    sampleKey = button.dataset.sample ?? "ai";
    const sample = samples[sampleKey];
    if (!sample) return;
    editor.value = sample.text;
    document.querySelectorAll("[data-sample]").forEach((node) => node.classList.toggle("on", node === button));
    activeIndex = null;
    render();
  });
});

document.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    view = (button.dataset.view as typeof view) ?? "edit";
    syncView();
  });
});

editor.addEventListener("input", () => {
  sampleKey = "custom";
  window.clearTimeout(timer);
  timer = window.setTimeout(render, 80);
});

editor.value = samples.ai?.text ?? "";
syncView();
render();
