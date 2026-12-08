/**
 * Time-bound matcher checks so a catastrophic regex cannot hang lint.
 */

const NESTED_QUANTIFIER = /(\([^()]*(?:\+|\*)[^()]*\)(?:\+|\*|\{\d+,))|((?:\[[^\]]+\]|\(\?:[^)]+\))(?:\+|\*)\{)/;

export function matcherPatterns(matcher, out = []) {
  if (!matcher || typeof matcher !== "object") return out;
  if (typeof matcher.pattern === "string" && matcher.pattern.length > 0) {
    out.push({ pattern: matcher.pattern, flags: matcher.flags ?? "g", field: "pattern" });
  }
  for (const field of ["skipIf", "skipAround", "skipAroundFormal", "requireAround"]) {
    if (typeof matcher[field] === "string" && matcher[field].length > 0) {
      out.push({ pattern: matcher[field], flags: "", field });
    }
  }
  if (typeof matcher.ending === "string" && matcher.ending.length > 0) {
    out.push({ pattern: `${matcher.ending}[.?!。]?$`, flags: "", field: "ending" });
  }
  if (Array.isArray(matcher.matchers)) {
    for (const inner of matcher.matchers) matcherPatterns(inner, out);
  }
  return out;
}

export function staticRedosRisk(pattern) {
  return NESTED_QUANTIFIER.test(pattern);
}

export function pathologicalInputs(size = 100_000) {
  const n = Math.max(1_000, size);
  return [
    "a".repeat(n),
    "가".repeat(n),
    "에".repeat(Math.floor(n / 2)),
    `${"가".repeat(n)}다`,
    " ".repeat(n),
    `${"다. ".repeat(Math.floor(n / 4))}`,
    `${"적인, ".repeat(Math.floor(n / 8))}그리고 핵심적인`,
  ];
}

export function timePattern(pattern, flags, text) {
  const next = flags.includes("g") ? flags : `${flags}g`;
  const re = new RegExp(pattern, next);
  const t0 = performance.now();
  let count = 0;
  let match;
  while ((match = re.exec(text)) !== null) {
    count += 1;
    if (match[0].length === 0) re.lastIndex += 1;
    if (count > 500_000) break;
  }
  return { ms: performance.now() - t0, count };
}

export function assertMatchersAreSafe(rules, { timeoutMs = 250, size = 100_000 } = {}) {
  const texts = pathologicalInputs(size);
  const failures = [];
  for (const rule of rules) {
    const patterns = matcherPatterns(rule.matcher);
    if (rule.fix?.type === "replace" && typeof rule.fix.pattern === "string") {
      patterns.push({ pattern: rule.fix.pattern, flags: "g", field: "fix" });
    }
    for (const item of patterns) {
      if (staticRedosRisk(item.pattern)) {
        failures.push(`${rule.id} ${item.field} nested quantifier: ${item.pattern}`);
        continue;
      }
      for (const text of texts) {
        let timed;
        try {
          timed = timePattern(item.pattern, item.flags, text);
        } catch (error) {
          failures.push(`${rule.id} ${item.field} threw: ${error instanceof Error ? error.message : error}`);
          continue;
        }
        if (timed.ms > timeoutMs) {
          failures.push(
            `${rule.id} ${item.field} ${timed.ms.toFixed(1)}ms on ${text.length} chars (limit ${timeoutMs}ms): ${item.pattern}`,
          );
        }
      }
    }
  }
  if (failures.length) {
    throw new Error(`ReDoS check failed:\n${failures.join("\n")}`);
  }
  return true;
}
