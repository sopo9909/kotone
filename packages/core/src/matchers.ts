import { allMatches, sentenceStartOffsets, splitSentences } from "./text.js";
import type { Matcher } from "./types.js";

export interface RawMatch {
  text: string;
  index: number;
}

export function runMatcher(text: string, matcher: Matcher): RawMatch[] {
  switch (matcher.type) {
    case "regex":
      return matchRegex(text, matcher);
    case "density":
      return matchDensity(text, matcher);
    case "sentence-start":
      return matchSentenceStart(text, matcher);
    case "punctuation":
      return matchPunctuation(text, matcher);
    case "consecutive-ending":
      return matchConsecutiveEnding(text, matcher);
    case "triple-list":
      return matchTripleList(text);
    default: {
      const _never: never = matcher;
      return _never;
    }
  }
}

function matchRegex(
  text: string,
  matcher: Extract<Matcher, { type: "regex" }>,
): RawMatch[] {
  const hits = allMatches(text, matcher.pattern, matcher.flags ?? "g");
  if (!matcher.skipIf) return hits;
  const skip = new RegExp(matcher.skipIf);
  return hits.filter((hit) => !skip.test(hit.text));
}

function matchDensity(
  text: string,
  matcher: Extract<Matcher, { type: "density" }>,
): RawMatch[] {
  const hits = allMatches(text, matcher.pattern, matcher.flags ?? "g");
  return hits.length >= matcher.min ? hits : [];
}

function matchSentenceStart(
  text: string,
  matcher: Extract<Matcher, { type: "sentence-start" }>,
): RawMatch[] {
  const inner = new RegExp(matcher.pattern, matcher.flags ?? "");
  const hits: RawMatch[] = [];
  for (const offset of sentenceStartOffsets(text)) {
    const slice = text.slice(offset);
    const found = slice.match(inner);
    if (found && found.index === 0) {
      hits.push({ text: found[0], index: offset });
    }
  }
  return hits;
}

function matchPunctuation(
  text: string,
  matcher: Extract<Matcher, { type: "punctuation" }>,
): RawMatch[] {
  const hits: RawMatch[] = [];
  for (const item of matcher.items) {
    const found: RawMatch[] = [];
    let from = 0;
    while (from < text.length) {
      const index = text.indexOf(item.char, from);
      if (index === -1) break;
      found.push({ text: item.char, index });
      from = index + item.char.length;
    }
    if (found.length >= item.min) hits.push(...found);
  }
  return hits;
}

function matchConsecutiveEnding(
  text: string,
  matcher: Extract<Matcher, { type: "consecutive-ending" }>,
): RawMatch[] {
  const ending = new RegExp(`${matcher.ending}[.?!。]?$`);
  const sentences = splitSentences(text);
  const hits: RawMatch[] = [];
  let run: typeof sentences = [];
  const flush = () => {
    if (run.length >= matcher.min) {
      const first = run[0];
      if (!first) return;
      const m = first.text.match(new RegExp(`(${matcher.ending})[.?!。]?$`));
      const endingText = m?.[1];
      if (!m || m.index === undefined || !endingText) return;
      hits.push({
        text: endingText,
        index: first.index + m.index,
      });
    }
    run = [];
  };
  for (const sentence of sentences) {
    if (ending.test(sentence.text.trim())) run.push(sentence);
    else flush();
  }
  flush();
  return hits;
}

/**
 * Flags parallel -적인 / -한 / -된 adjective triples, not everyday noun lists
 * like 서울, 부산, 대구.
 */
function matchTripleList(text: string): RawMatch[] {
  const re =
    /([가-힣]{2,10}(?:적인|한|된)),\s*([가-힣]{2,10}(?:적인|한|된)),\s*(?:그리고 |및 )?([가-힣]{2,10}(?:적인|한|된))/g;
  const hits: RawMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    hits.push({ text: match[0], index: match.index });
  }
  return hits;
}
