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
export function splitSentences(text: string): Sentence[] {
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
  return sentences;
}

export function sentenceStartOffsets(text: string): number[] {
  const offsets = new Set<number>([0]);
  const re = /[.?!。\n]\s*/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index + match[0].length < text.length) {
      offsets.add(match.index + match[0].length);
    }
  }
  return [...offsets].sort((a, b) => a - b);
}

export function compile(pattern: string, flags = "g"): RegExp {
  const next = flags.includes("g") ? flags : `${flags}g`;
  return new RegExp(pattern, next);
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
