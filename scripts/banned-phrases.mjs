/** Phrases that must not appear in the repo. This file is skipped by check-repo.mjs. */
export const BANNED_PHRASES = [
  /검사기 회피/,
  /탐지 우회/,
  /탐지기 우회/,
  /탐지기를 속/,
  /탐지기\/우회/,
  /탐지기, 점수, 우회/,
  /bypass detectors?/i,
  /humanize to evade/i,
  /detector evasion/i,
  /humanizing as evasion/i,
];
