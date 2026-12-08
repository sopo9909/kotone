import type { Location } from "./types.js";

export function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export function indexToLineColumn(
  text: string,
  index: number,
): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const end = Math.min(index, text.length);
  for (let i = 0; i < end; ) {
    const cp = text.codePointAt(i) ?? 0;
    const size = cp > 0xffff ? 2 : 1;
    if (cp === 13) {
      i += 1;
      if ((text.codePointAt(i) ?? 0) !== 10) {
        line += 1;
        column = 1;
      }
      continue;
    }
    if (cp === 10) {
      line += 1;
      column = 1;
      i += 1;
      continue;
    }
    column += 1;
    i += size;
  }
  return { line, column };
}

/** 1-based column counted in UTF-16 code units (`String.length` units). */
export function indexToLineColumnUtf16(
  text: string,
  index: number,
): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const end = Math.min(index, text.length);
  for (let i = 0; i < end; i += 1) {
    if (text[i] === "\n") {
      line += 1;
      column = 1;
    } else if (text[i] === "\r") {
      if (text[i + 1] !== "\n") {
        line += 1;
        column = 1;
      }
    } else {
      column += 1;
    }
  }
  return { line, column };
}

export function spanToLocation(text: string, index: number, length: number): Location {
  const start = indexToLineColumn(text, index);
  const end = indexToLineColumn(text, index + length);
  const start16 = indexToLineColumnUtf16(text, index);
  const end16 = indexToLineColumnUtf16(text, index + length);
  return {
    index,
    length,
    line: start.line,
    column: start.column,
    endLine: end.line,
    endColumn: end.column,
    columnUtf16: start16.column,
    endColumnUtf16: end16.column,
  };
}

export interface Sentence {
  text: string;
  index: number;
}

/** Split on Korean/English sentence enders while keeping offsets. */
let sentenceMemo: { text: string; sentences: Sentence[]; offsets: number[] } | null = null;

function computeSentences(text: string): { sentences: Sentence[]; offsets: number[] } {
  const sentences: Sentence[] = [];
  const re = /[^.?!。\n]+[.?!。]?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const raw = match[0];
    const trimmed = raw.replace(/^\s+/, "");
    if (!trimmed.trim()) continue;
    const lead = raw.length - trimmed.length;
    sentences.push({ text: trimmed, index: match.index + lead });
  }
  const offsets = new Set<number>([0]);
  const startRe = /[.?!。\n]\s*/g;
  let found: RegExpExecArray | null;
  while ((found = startRe.exec(text)) !== null) {
    if (found.index + found[0].length < text.length) {
      offsets.add(found.index + found[0].length);
    }
  }
  return { sentences, offsets: [...offsets].sort((a, b) => a - b) };
}

function sentencesFor(text: string): { sentences: Sentence[]; offsets: number[] } {
  if (sentenceMemo?.text === text) return sentenceMemo;
  const next = computeSentences(text);
  sentenceMemo = { text, ...next };
  return next;
}

export function splitSentences(text: string): Sentence[] {
  return sentencesFor(text).sentences;
}

export function sentenceStartOffsets(text: string): number[] {
  return sentencesFor(text).offsets;
}

const regexCache = new Map<string, RegExp>();

export function cachedRegExp(pattern: string, flags = ""): RegExp {
  const key = `${flags}\0${pattern}`;
  let re = regexCache.get(key);
  if (!re) {
    re = new RegExp(pattern, flags);
    regexCache.set(key, re);
  }
  re.lastIndex = 0;
  return re;
}

export function compile(pattern: string, flags = "g"): RegExp {
  const next = flags.includes("g") ? flags : `${flags}g`;
  return cachedRegExp(pattern, next);
}

export function allMatches(
  text: string,
  pattern: string,
  flags = "g",
): Array<{ text: string; index: number }> {
  const re = compile(pattern, flags);
  const out: Array<{ text: string; index: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex += 1;
      continue;
    }
    out.push({ text: match[0], index: match.index });
  }
  return out;
}

/**
 * One forward scan for every span. Same line/column rules as spanToLocation.
 */
export function locationsForSpans(
  text: string,
  spans: ReadonlyArray<{ index: number; length: number }>,
): Location[] {
  if (spans.length === 0) return [];
  const points: number[] = [];
  for (const span of spans) {
    points.push(Math.min(span.index, text.length));
    points.push(Math.min(span.index + span.length, text.length));
  }
  points.sort((a, b) => a - b);
  const unique: number[] = [];
  for (const point of points) {
    if (unique.at(-1) !== point) unique.push(point);
  }

  const cp = new Map<number, { line: number; column: number }>();
  let line = 1;
  let column = 1;
  let i = 0;
  for (const target of unique) {
    const end = Math.min(target, text.length);
    while (i < end) {
      const code = text.codePointAt(i) ?? 0;
      const size = code > 0xffff ? 2 : 1;
      if (code === 13) {
        i += 1;
        if ((text.codePointAt(i) ?? 0) !== 10) {
          line += 1;
          column = 1;
        }
        continue;
      }
      if (code === 10) {
        line += 1;
        column = 1;
        i += 1;
        continue;
      }
      column += 1;
      i += size;
    }
    cp.set(target, { line, column });
  }

  const u16 = new Map<number, { line: number; column: number }>();
  line = 1;
  column = 1;
  i = 0;
  for (const target of unique) {
    const end = Math.min(target, text.length);
    while (i < end) {
      if (text[i] === "\n") {
        line += 1;
        column = 1;
      } else if (text[i] === "\r") {
        if (text[i + 1] !== "\n") {
          line += 1;
          column = 1;
        }
      } else {
        column += 1;
      }
      i += 1;
    }
    u16.set(target, { line, column });
  }

  return spans.map((span) => {
    const startAt = Math.min(span.index, text.length);
    const endAt = Math.min(span.index + span.length, text.length);
    const start = cp.get(startAt) ?? { line: 1, column: 1 };
    const end = cp.get(endAt) ?? { line: 1, column: 1 };
    const start16 = u16.get(startAt) ?? { line: 1, column: 1 };
    const end16 = u16.get(endAt) ?? { line: 1, column: 1 };
    return {
      index: span.index,
      length: span.length,
      line: start.line,
      column: start.column,
      endLine: end.line,
      endColumn: end.column,
      columnUtf16: start16.column,
      endColumnUtf16: end16.column,
    };
  });
}
