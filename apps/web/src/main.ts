import { applyFixes, lint, SEVERITY_RANK, type Finding, type LintResult, type LintStyle } from "@kotone/core";
import { samples } from "./samples.js";

const editor = document.querySelector<HTMLTextAreaElement>("#editor")!;
const marks = document.querySelector<HTMLElement>("#marks")!;
const diff = document.querySelector<HTMLElement>("#diff")!;
const list = document.querySelector<HTMLElement>("#list")!;
const counts = document.querySelector<HTMLElement>("#counts")!;
const status = document.querySelector<HTMLElement>("#status")!;
const styleFormal = document.querySelector<HTMLInputElement>("#style-formal")!;

let view: "edit" | "marks" | "diff" = "edit";
let sampleKey = "ai";
let activeIndex: number | null = null;
let timer = 0;

function currentStyle(): LintStyle {
  return styleFormal.checked ? "formal" : "default";
}

function current(): LintResult {
  return lint(editor.value, { style: currentStyle() });
}

function render() {
  const result = current();
  renderList(result);
  renderMarks(result);
  renderDiff(result);
  const groups = clusterFindings(result.findings);
  const { stats } = result;
  counts.textContent =
    stats.total === 0
      ? "0"
      : groups.length < stats.total
        ? `${groups.length}개 표시 · 규칙 ${stats.total}건 (겹침 합침) · error ${stats.error} · warning ${stats.warning} · info ${stats.info}`
        : `${stats.total} · error ${stats.error} · warning ${stats.warning} · info ${stats.info}`;
  status.textContent =
    stats.total === 0
      ? "걸리는 구문이 없습니다. 규칙이 놓치는 어색함은 이슈로 알려 주세요."
      : "표시를 누르면 본문 위치로 이동합니다. 제안은 참고용입니다.";
}

function renderList(result: LintResult) {
  list.replaceChildren();
  const groups = clusterFindings(result.findings);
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
    if (groupIndex === activeIndex) item.classList.add("active");
    item.innerHTML = `
      <div class="meta">
        <span class="sev ${finding.severity}">${finding.severity}</span>
        <span>${escapeHtml(group.map((entry) => entry.ruleId).join(" · "))}</span>
        <span>${finding.line}:${finding.column}</span>
      </div>
      <h3>${escapeHtml(finding.description)}</h3>
      <p>${escapeHtml(finding.matchedText)}</p>
      <p>${escapeHtml(finding.reason)}</p>
      <p>제안: ${finding.suggestions.map(escapeHtml).join(" · ")}</p>
    `;
    item.addEventListener("click", () => {
      activeIndex = groupIndex;
      editor.focus();
      editor.setSelectionRange(finding.index, finding.index + finding.length);
      view = "marks";
      syncView();
      render();
      document.getElementById(`m-${groupIndex}`)?.scrollIntoView({ block: "center" });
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
  const groups = clusterFindings(result.findings);
  let cursor = 0;
  const frag = document.createDocumentFragment();
  groups.forEach((group, groupIndex) => {
    const finding = group[0];
    if (!finding) return;
    const start = Math.min(...group.map((entry) => entry.index));
    const end = Math.max(...group.map((entry) => entry.index + entry.length));
    if (start > cursor) {
      frag.append(text.slice(cursor, start));
    }
    const mark = document.createElement("mark");
    mark.className = finding.severity;
    mark.id = `m-${groupIndex}`;
    mark.title = group.map((entry) => `${entry.ruleId}: ${entry.description}`).join(" · ");
    mark.textContent = text.slice(start, end);
    mark.addEventListener("click", () => {
      activeIndex = groupIndex;
      render();
    });
    frag.append(mark);
    cursor = end;
  });
  if (cursor < text.length) frag.append(text.slice(cursor));
  marks.append(frag);
}

function renderDiff(result: LintResult) {
  const canned = samples[sampleKey]?.after;
  const fixed = canned ? null : applyFixes(result.text, result.findings, { style: currentStyle() });
  const after = canned ?? fixed?.text ?? result.text;
  const noteParts: string[] = [];
  if (!canned && result.findings.length > 0) {
    noteParts.push("자동 치환이 있는 규칙만 고쳤습니다. 나머지는 제안 카드의 대안을 참고하세요.");
  }
  if (fixed?.warning) noteParts.push(fixed.warning);
  const note = noteParts.length ? `<p class="hint">${noteParts.join(" ")}</p>` : "";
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

function clusterFindings(findings: Finding[]): Finding[][] {
  const sorted = [...findings].sort(
    (a, b) => a.index - b.index || SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity],
  );
  const groups: Finding[][] = [];
  for (const finding of sorted) {
    const hit = groups.find((group) => group.some((other) => nestedOverlap(other, finding)));
    if (hit) {
      if (!hit.some((other) => other.ruleId === finding.ruleId)) hit.push(finding);
    } else groups.push([finding]);
  }
  return groups;
}

/** Merge when the shorter span sits inside the longer one (same phrase, not a whole paragraph). */
function nestedOverlap(a: Finding, b: Finding): boolean {
  const start = Math.max(a.index, b.index);
  const end = Math.min(a.index + a.length, b.index + b.length);
  const overlapLen = Math.max(0, end - start);
  const shorter = Math.min(a.length, b.length);
  return shorter > 0 && overlapLen >= shorter;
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

styleFormal.addEventListener("change", () => {
  render();
});

editor.addEventListener("input", () => {
  sampleKey = "custom";
  document.querySelectorAll("[data-sample]").forEach((node) => node.classList.remove("on"));
  window.clearTimeout(timer);
  timer = window.setTimeout(render, 80);
});

editor.value = samples.ai?.text ?? "";
syncView();
render();
