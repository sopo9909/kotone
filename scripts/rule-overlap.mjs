/**
 * Detect whether a candidate rule's matcher collides with existing rules.
 * Example: pattern 「함에 있어서」 is already KT003.
 */

function flagsWithoutG(flags) {
  return String(flags ?? "g").replaceAll("g", "");
}

function matcherHits(matcher, text) {
  if (!matcher || typeof text !== "string" || text.length === 0) return false;
  try {
    if (matcher.type === "any" && Array.isArray(matcher.matchers)) {
      return matcher.matchers.some((inner) => matcherHits(inner, text));
    }
    if (typeof matcher.pattern === "string" && matcher.pattern.length > 0) {
      return new RegExp(matcher.pattern, flagsWithoutG(matcher.flags)).test(text);
    }
    if (matcher.type === "triple-list") {
      return /(?:적인|한|된|적으로|하게|게),\s*(?:더 )?/.test(text);
    }
    if (typeof matcher.ending === "string") {
      return text.includes(matcher.ending);
    }
  } catch {
    return false;
  }
  return false;
}

function samples(rule) {
  const out = [];
  if (rule?.matcher?.pattern) out.push(String(rule.matcher.pattern));
  for (const sample of rule?.examples?.hit ?? []) out.push(String(sample));
  return out.filter(Boolean);
}

export function overlappingRuleIds(candidate, existing) {
  const hits = [];
  const candSamples = samples(candidate);
  for (const other of existing) {
    if (!other?.id || other.id === candidate?.id) continue;
    if (!other.matcher) continue;
    const otherSamples = samples(other);
    const newHitsOld = candSamples.some((sample) => matcherHits(other.matcher, sample));
    const oldHitsNew = otherSamples.some((sample) => matcherHits(candidate?.matcher, sample));
    if (newHitsOld || oldHitsNew) hits.push(other.id);
  }
  return [...new Set(hits)];
}

/** Pairs that already overlap in the v0.1 catalog (examples and/or pattern source). */
export const KNOWN_OVERLAP_PAIRS = [
  "KT001|KT025",
  "KT002|KT006",
  "KT003|KT008",
  "KT004|KT011",
  "KT006|KT011",
  "KT007|KT008",
  "KT007|KT013",
  "KT008|KT013",
  "KT008|KT035",
  "KT009|KT012",
  "KT011|KT021",
  "KT026|KT037",
];

export function overlapPairKey(a, b) {
  return [a, b].sort().join("|");
}

export function overlapPairs(rules) {
  const pairs = [];
  for (let i = 0; i < rules.length; i += 1) {
    for (let j = i + 1; j < rules.length; j += 1) {
      const left = rules[i];
      const right = rules[j];
      if (!left?.id || !right?.id) continue;
      if (overlappingRuleIds(left, [right]).length) pairs.push(overlapPairKey(left.id, right.id));
    }
  }
  return [...new Set(pairs)].sort();
}

export function overlapReport(rules) {
  const found = new Set(overlapPairs(rules));
  const known = new Set(KNOWN_OVERLAP_PAIRS);
  return {
    found: [...found].sort(),
    unexpected: [...found].filter((pair) => !known.has(pair)).sort(),
    stale: [...known].filter((pair) => !found.has(pair)).sort(),
  };
}

export function unexpectedOverlaps(rules) {
  return overlapReport(rules).unexpected;
}
