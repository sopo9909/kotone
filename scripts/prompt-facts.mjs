/** Hand-written prompt-pack example checks: no new numbers/names, no invented topics. */

const REWRITE_OK = new Set([
  "여러",
  "면에서",
  "핵심",
  "역할",
  "한다",
  "저는",
  "우리는",
  "업무를",
  "분석할",
  "있습니다",
  "이번에는",
  "안내합니다",
  "제공합니다",
  "되는",
  "있다",
  "신청할",
  "짧게",
]);

export function exampleProse(after) {
  return String(after)
    .split("\n")
    .filter((line) => !line.trim().startsWith("|"))
    .join("\n")
    .trim();
}

export function newNumbersAndNames(before, after) {
  const extras = [];
  for (const token of after.match(/\d+(?:[.,]\d+)?/g) ?? []) {
    if (!before.includes(token)) extras.push(token);
  }
  for (const token of after.match(
    /(?:[일이삼사오육칠팔구십]|하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|열|세|네)\s*(?:시|분|명|개|원|건|회|차|층|가지)/g,
  ) ?? []) {
    const compact = token.replace(/\s+/g, "");
    if (!before.includes(token) && !before.includes(compact)) extras.push(token);
  }
  for (const token of after.match(/\b[A-Z][A-Za-z]{1,}\b/g) ?? []) {
    if (!before.includes(token)) extras.push(token);
  }
  for (const token of after.match(/[가-힣]{2,}(?:씨|님)/g) ?? []) {
    if (!before.includes(token)) extras.push(token);
  }
  return extras;
}

function hangulTokenAllowed(word, before) {
  if (before.includes(word)) return true;
  if (REWRITE_OK.has(word)) return true;
  for (let i = 0; i <= word.length - 2; i += 1) {
    if (before.includes(word.slice(i, i + 2))) return true;
  }
  return false;
}

/** Hangul tokens in after that cannot be traced to before (catches invented 예약/환불). */
export function unexpectedAfterTokens(before, after) {
  const extras = newNumbersAndNames(before, after);
  for (const word of after.match(/[가-힣]{2,}/g) ?? []) {
    if (hangulTokenAllowed(word, before)) continue;
    extras.push(word);
  }
  return extras;
}
