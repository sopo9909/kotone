import { applyFixes, lint, type Finding, type LintResult } from "@kotone/core";

const samples: Record<string, { label: string; text: string; after?: string }> = {
  ai: {
    label: "생성문 예시",
    text: `결론적으로, 이것은 다양한 측면에서 핵심적인 요소를 포함하고 있다고 할 수 있습니다.
이 글에서는 사용자 경험을 향상시키기 위해 데이터를 기반으로 분석을 수행합니다.
그녀와 그들은 해당 문제에 대해 논의를 진행하였으며, 이를 통해 포괄적인 해결책을 제공할 수 있습니다.
가격뿐만 아니라 품질도 중요하다고 할 수 있습니다.
혁신적인, 효과적인, 그리고 획기적인 접근이 필요합니다.
요약하자면 — 우리는 다음과 같은 방안을 활용할 수 있습니다.`,
    after: `여러 면에서 핵심은 이것이다.
사용자 경험이 나아지도록 데이터를 보고 분석한다.
민수와 지현은 그 문제를 놓고 이야기했고, 대화 끝에 현실적인 해결이 나왔다.
가격도 품질도 중요하다. 새 접근이 필요하다.
쓸 수 있는 방안은 아래와 같다.`,
  },
  cover: {
    label: "자소서",
    text: `본 글에서는 다양한 측면에서 핵심적인 역량을 키우기 위해 프로젝트를 수행하였습니다.
해당 경험을 통해 문제를 해결하는 것이 가능하다는 것을 배웠다고 할 수 있습니다.
또한 팀원들에 의해 계획이 되어졌고, 다음과 같은 성과를 제공할 수 있었습니다.`,
    after: `동아리에서 설문 100부를 돌리고, 응답이 늦은 주를 따로 챙겼습니다.
그 일로 일정은 사람이 미루는 지점에서 끊긴다는 걸 배웠습니다.
계획은 제가 썼고, 팀원 세 명이 역할을 나눠 마쳤습니다.`,
  },
  blog: {
    label: "블로그",
    text: `이러한 맥락에서 중요한 것은 독자에게 가치를 제공하는 것입니다.
데이터를 기반으로 콘텐츠를 활용하여 서비스를 제공합니다.
결론적으로 우리는 혁신적인, 효과적인, 그리고 지속적인 개선을 수행할 수 있습니다.`,
    after: `독자가 다음에 할 일 하나만 남기는 게 이 글의 목표다.
지난주 검색 로그를 보고 문단 순서를 바꿨다.
작은 고침을 매주 하나씩 올린다.`,
  },
  natural: {
    label: "자연스러운 글",
    text: `여러 면에서 핵심은 이것이다. 사용자 경험이 나아지도록 데이터를 보고 분석한다.
민수와 지현은 그 문제를 놓고 이야기했고, 대화 끝에 현실적인 해결이 나왔다.`,
  },
};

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
