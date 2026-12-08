/**
 * Phrases that must not appear in the repo.
 * This file is skipped by check-repo.mjs because it contains the needles.
 *
 * `bypass` alone is allowed (variable names, network). It is banned only next
 * to detector/검사/탐지 wording.
 */
export const BANNED_PHRASES = [
  { id: "ko-scanner-evade", re: /검사기 회피/ },
  { id: "ko-detect-evade", re: /탐지 우회/ },
  { id: "ko-detector-evade", re: /탐지기 우회/ },
  { id: "ko-fool-detector", re: /탐지기를 속/ },
  { id: "ko-detector-slash", re: /탐지기\/우회/ },
  { id: "ko-detector-list", re: /탐지기, 점수, 우회/ },
  { id: "bypass-detectors", re: /bypass detectors?/i },
  { id: "humanize-to-evade", re: /humanize to evade/i },
  { id: "humanize-to-pass", re: /humanize to pass/i },
  { id: "detector-evasion", re: /detector evasion/i },
  { id: "humanizing-as-evasion", re: /humanizing as evasion/i },
  { id: "gptzero", re: /\bGPTZero\b/i },
  { id: "undetectable-product", re: /\bundetectable(?:\.ai|\s+ai)\b/i },
  {
    id: "bypass-detect-context",
    re: /bypass.{0,40}(?:detect|detector|검사기|탐지)|(?:detect|detector|검사기|탐지).{0,40}bypass/i,
  },
];

export const BANNED_SKIP_NAMES = new Set([
  "check-repo.mjs",
  "banned-phrases.mjs",
  "banned-phrases.test.ts",
]);

export function findBanned(text) {
  const hits = [];
  for (const item of BANNED_PHRASES) {
    if (item.re.test(text)) hits.push(item.id);
  }
  return hits;
}
