import { allMatches, cachedRegExp, sentenceStartOffsets, splitSentences } from "./text.js";
import type { LintStyle, Matcher } from "./types.js";

export interface MatchOptions {
  style?: LintStyle;
}

export interface RawMatch {
  text: string;
  index: number;
}

export function runMatcher(text: string, matcher: Matcher, options: MatchOptions = {}): RawMatch[] {
  switch (matcher.type) {
    case "regex":
      return matchRegex(text, matcher, options);
    case "density":
      return matchDensity(text, matcher);
    case "paragraph-density":
      return matchParagraphDensity(text, matcher);
    case "sentence-start":
      return matchSentenceStart(text, matcher);
    case "punctuation":
      return matchPunctuation(text, matcher);
    case "consecutive-ending":
      return matchConsecutiveEnding(text, matcher);
    case "triple-list":
      return matchTripleList(text);
    case "any":
      return matchAny(text, matcher, options);
    default: {
      const _never: never = matcher;
      return _never;
    }
  }
}

function matchAny(
  text: string,
  matcher: Extract<Matcher, { type: "any" }>,
  options: MatchOptions = {},
): RawMatch[] {
  const seen = new Set<string>();
  const hits: RawMatch[] = [];
  for (const inner of matcher.matchers) {
    for (const hit of runMatcher(text, inner, options)) {
      const key = `${hit.index}:${hit.text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push(hit);
    }
  }
  hits.sort((a, b) => a.index - b.index);
  return hits;
}

function aroundSlice(text: string, index: number, length: number, radius = 48): string {
  return text.slice(Math.max(0, index - radius), Math.min(text.length, index + length + radius));
}

function matchRegex(
  text: string,
  matcher: Extract<Matcher, { type: "regex" }>,
  options: MatchOptions = {},
): RawMatch[] {
  let hits = allMatches(text, matcher.pattern, matcher.flags ?? "g");
  if (matcher.skipIf) {
    const skip = cachedRegExp(matcher.skipIf);
    hits = hits.filter((hit) => !skip.test(hit.text));
  }
  if (matcher.skipAround) {
    const skip = cachedRegExp(matcher.skipAround);
    hits = hits.filter((hit) => !skip.test(aroundSlice(text, hit.index, hit.text.length)));
  }
  if (options.style === "formal" && matcher.skipAroundFormal) {
    const skip = cachedRegExp(matcher.skipAroundFormal);
    hits = hits.filter((hit) => !skip.test(aroundSlice(text, hit.index, hit.text.length)));
  }
  if (matcher.requireAround) {
    const need = cachedRegExp(matcher.requireAround);
    hits = hits.filter((hit) => need.test(aroundSlice(text, hit.index, hit.text.length)));
  }
  return hits;
}

function matchDensity(
  text: string,
  matcher: Extract<Matcher, { type: "density" }>,
): RawMatch[] {
  let hits = allMatches(text, matcher.pattern, matcher.flags ?? "g");
  if (matcher.skipAround) {
    const skip = cachedRegExp(matcher.skipAround);
    hits = hits.filter((hit) => !skip.test(aroundSlice(text, hit.index, hit.text.length)));
  }
  return hits;
}

function splitParagraphs(text: string): Array<{ text: string; index: number }> {
  const parts: Array<{ text: string; index: number }> = [];
  const re = /\n\s*\n/g;
  let last = 0;
  let found: RegExpExecArray | null;
  while ((found = re.exec(text)) !== null) {
    parts.push({ text: text.slice(last, found.index), index: last });
    last = found.index + found[0].length;
  }
  parts.push({ text: text.slice(last), index: last });
  return parts.filter((part) => part.text.trim().length > 0);
}

function matchParagraphDensity(
  text: string,
  matcher: Extract<Matcher, { type: "paragraph-density" }>,
): RawMatch[] {
  const hits: RawMatch[] = [];
  const need = matcher.requireAround ? cachedRegExp(matcher.requireAround) : null;
  for (const para of splitParagraphs(text)) {
    if (need && !need.test(para.text)) continue;
    if (matcher.skipMostlyPast && mostlyPastNarrative(para.text)) continue;
    const found = allMatches(para.text, matcher.pattern, matcher.flags ?? "g");
    if (found.length >= matcher.min) {
      for (const hit of found) hits.push({ text: hit.text, index: para.index + hit.index });
    }
  }
  return hits;
}

/** 문장의 절반 이상이 과거 서술(-었다/-았다, 받침 ㅆ다)이면 소설 서술로 본다. */
function mostlyPastNarrative(text: string): boolean {
  const sentences = splitSentences(text).filter((sentence) => sentence.text.trim().length > 0);
  if (sentences.length === 0) return false;
  const past = sentences.filter((sentence) => isPastNarrative(sentence.text));
  return past.length * 2 >= sentences.length;
}

function isPastNarrative(sentence: string): boolean {
  const trimmed = sentence.trim();
  if (/(?:있|없|같|싶)다[.!?。]?$/.test(trimmed)) return false;
  if (/(?:았|었|였|했)다[.!?。]?$/.test(trimmed)) return true;
  const last = trimmed.match(/([가-힣])다[.!?。]?$/);
  if (!last) return false;
  const code = last[1]!.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 === 20;
}

function matchSentenceStart(
  text: string,
  matcher: Extract<Matcher, { type: "sentence-start" }>,
): RawMatch[] {
  const inner = cachedRegExp(matcher.pattern, matcher.flags ?? "");
  const hits: RawMatch[] = [];
  const window = 80;
  for (const offset of sentenceStartOffsets(text)) {
    const slice = text.slice(offset, offset + window);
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
  const ending = cachedRegExp(`${matcher.ending}[.?!。]?$`);
  const sentences = splitSentences(text);
  const hits: RawMatch[] = [];
  let run: typeof sentences = [];
  const flush = () => {
    if (run.length >= matcher.min) {
      const first = run[0];
      if (!first) return;
      const m = first.text.match(cachedRegExp(`(${matcher.ending})[.?!。]?$`));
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
    /(?:더 )?([가-힣]{2,12}(?:적인|한|된|적으로|하게|게)),\s*(?:더 )?([가-힣]{2,12}(?:적인|한|된|적으로|하게|게)),\s*(?:그리고 |및 )?(?:더 )?([가-힣]{2,12}(?:적인|한|된|적으로|하게|게))/g;
  const hits: RawMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    hits.push({ text: match[0], index: match.index });
  }
  return hits;
}
