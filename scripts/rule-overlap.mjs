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
