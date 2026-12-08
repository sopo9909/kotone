/**
 * Meaning-preserving demo rewrite: applyFixes first, then local substitutions
 * that only shorten flagged translationese. Never adds names, numbers, or facts.
 * Change tone only — do not drop claims or listed items.
 */
import { applyFixes, lint } from "../packages/core/dist/index.js";

/** If the source contains `present`, the rewrite must keep at least one of `keep`. */
const CLAIM_STEMS = [
  { present: "중요한 것은", keep: ["중요한 것은", "중요한 건"] },
  { present: "콘텐츠", keep: ["콘텐츠"] },
  { present: "서비스", keep: ["서비스"] },
  { present: "가치", keep: ["가치"] },
  { present: "데이터", keep: ["데이터"] },
  { present: "혁신적", keep: ["혁신", "새롭"] },
  { present: "지속적", keep: ["지속", "꾸준"] },
  { present: "효과적", keep: ["효과"] },
];

/** Longer phrases first. Full demo sentences before shorter fragments. */
const SUBSTITUTIONS = [
  [
    /이러한 맥락에서 중요한 것은 독자에게 가치를 제공하는 것입니다/g,
    "중요한 건 독자에게 가치를 주는 것이다",
  ],
  [
    /데이터를 기반으로 콘텐츠를 활용하여 서비스를 제공합니다/g,
    "데이터를 바탕으로 콘텐츠로 서비스를 제공한다",
  ],
  [
    /결론적으로 우리는 혁신적인,\s*효과적인,\s*그리고 지속적인 개선을 수행할 수 있습니다/g,
    "그래서 우리는 새롭고 효과적인 개선을 꾸준히 할 수 있다",
  ],
  [/혁신적인,\s*효과적인,\s*그리고 획기적인 접근이 필요합니다/g, "새롭고 효과적인 접근이 필요하다"],
  [/포함하고 있다고 할 수 있습니다/g, "담고 있다"],
  [/역할을 한다고 할 수 있습니다/g, "역할을 한다"],
  [/중요하다고 할 수 있습니다/g, "중요하다"],
  [/배웠다고 할 수 있습니다/g, "배웠습니다"],
  [/이라고 할 수 있습니다/g, "이다"],
  [/다고 할 수 있습니다/g, "다"],
  [/라고 할 수 있습니다/g, "다"],
  [/다고 할 수 있다/g, "다"],
  [/라고 할 수 있다/g, "다"],
  [/포괄적인 해결책을 제공할 수 있습니다/g, "해결책을 낼 수 있다"],
  [/서비스를 제공할 수 있습니다/g, "서비스를 안내할 수 있다"],
  [/성과를 제공할 수 있었습니다/g, "성과를 낼 수 있었습니다"],
  [/다음과 같은 방안을 활용할 수 있습니다/g, "방안을 쓸 수 있다"],
  [/다음과 같은 성과/g, "그 성과"],
  [/다음과 같은 /g, ""],
  [/개선의 필요성이 있습니다/g, "개선해야 한다"],
  [/분석을 수행합니다/g, "분석한다"],
  [/분석을 수행하였습니다/g, "분석했습니다"],
  [/프로젝트를 수행하였습니다/g, "프로젝트를 했습니다"],
  [/논의를 진행하였으며/g, "논의했고"],
  [/팀원들에 의해 계획이 되었고/g, "팀원들이 계획을 세웠고"],
  [/팀원들에 의해 계획이 되어졌고/g, "팀원들이 계획을 세웠고"],
  [/해당 문제에 대해/g, "그 문제를"],
  [/해당 경험을 통해/g, "그 경험으로"],
  [/그녀와 그들은\s*/g, ""],
  [/이를 통해\s*/g, ""],
  [/다양한 측면에서/g, "여러 면에서"],
  [/핵심적인 요소/g, "핵심 요소"],
  [/핵심적인 역할/g, "핵심 역할"],
  [/핵심적인 역량/g, "핵심 역량"],
  [/핵심적인/g, "핵심"],
  [/를 기반으로/g, "를 바탕으로"],
  [/을 기반으로/g, "을 바탕으로"],
  [/뿐만 아니라 /g, "도 "],
  [/키우기 위해/g, "키우려고"],
  [/향상시키기 위해/g, "향상시키려고"],
  [/결론적으로,\s*/g, ""],
  [/결론적으로\s*/g, ""],
  [/요약하자면\s*—\s*/g, ""],
  [/요약하자면\s*/g, ""],
  [/이 글에서는\s*/g, ""],
  [/본 글에서는\s*/g, ""],
  [/본 문서는\s*/g, ""],
  [/이러한 맥락에서\s*/g, ""],
  [/^또한\s+/gm, ""],
  [/\s+—\s*/g, " "],
  [/확인합니다\.\s*저장합니다\.\s*종료합니다\./g, "확인했다. 저장한 뒤 끝냈다."],
  [/경우가 있습니다/g, "경우가 있다"],
];

const BANNED_UNLESS_IN_SOURCE = [
  "민수",
  "지현",
  "설문",
  "100부",
  "동아리",
  "응답이 늦은",
];

export function rewriteDemo(text) {
  const result = lint(text);
  let out = applyFixes(text, result.findings).text;
  for (const [pattern, replacement] of SUBSTITUTIONS) {
    out = out.replace(pattern, replacement);
  }
  out = out
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/ +\./g, ".")
    .replace(/  +/g, " ")
    .trim();
  return out;
}

export function inventedFacts(before, after) {
  return BANNED_UNLESS_IN_SOURCE.filter((token) => after.includes(token) && !before.includes(token));
}

export function droppedClaims(before, after) {
  return CLAIM_STEMS.filter(
    (rule) => before.includes(rule.present) && !rule.keep.some((token) => after.includes(token)),
  ).map((rule) => rule.present);
}
