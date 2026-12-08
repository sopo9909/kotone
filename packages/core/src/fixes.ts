import type { Finding, RuleFix } from "./types.js";

const GANEUNG_ENDINGS: Array<[string, string]> = [
  ["가능하였습니다", " 수 있었습니다"],
  ["가능했습니다", " 수 있었습니다"],
  ["가능합니다", " 수 있습니다"],
  ["가능하였다", " 수 있었다"],
  ["가능했다", " 수 있었다"],
  ["가능하다", " 수 있다"],
  ["가능해요", " 수 있어요"],
  ["가능하며", " 수 있으며"],
  ["가능하고", " 수 있고"],
  ["가능해", " 수 있어"],
];

const HANGUL_BASE = 0xac00;
const HANGUL_LAST = 0xd7a3;
const JONG_RIEUL = 8;
const JONG_DIGEUT = 7;
const JONG_BIEUP = 17;
const JONG_SIOT = 19;
const JONG_HIEUH = 27;
const IRREGULAR_JONG = new Set([JONG_DIGEUT, JONG_BIEUP, JONG_SIOT, JONG_HIEUH]);

export interface AppliedFix {
  start: number;
  end: number;
  replacement: string;
}

export function applyFindingFix(text: string, finding: Finding): AppliedFix | null {
  const fix = finding.fix;
  if (!fix) return null;
  const slice = text.slice(finding.index, finding.index + finding.length);
  if (slice !== finding.matchedText) return null;
  if (fix.type === "ganeunghada") return conjugateGaneunghada(text, finding);
  if (fix.type === "doeeojida") return conjugateDoeeojida(text, finding);
  return applyReplace(slice, finding, fix);
}

function applyReplace(slice: string, finding: Finding, fix: Extract<RuleFix, { type: "replace" }>): AppliedFix | null {
  const replaced = slice.replace(new RegExp(fix.pattern), fix.with);
  if (replaced === slice) return null;
  return { start: finding.index, end: finding.index + finding.length, replacement: replaced };
}

/**
 * ‘V는 것이 가능하다’ → ‘Vㄹ/을 수 있다’.
 * ㄷ·ㅂ·ㅅ·ㅎ 불규칙, 르 불규칙은 자동 치환하지 않고 제안만 남긴다.
 */
export function conjugateGaneunghada(text: string, finding: Finding): AppliedFix | null {
  const match = finding.matchedText;
  const ending = match.match(/가능(?:하였습니다|했습니다|합니다|하였다|했다|하다|해요|하며|하고|해)$/);
  if (!ending) return null;
  const su = GANEUNG_ENDINGS.find(([from]) => match.endsWith(from))?.[1];
  if (!su) return null;

  if (/^할 수 있는 것이 가능/.test(match)) {
    return {
      start: finding.index,
      end: finding.index + match.length,
      replacement: `할${su}`,
    };
  }

  const haType = /^하는 것이 가능/.test(match);
  const neunType = /^는 것이 가능/.test(match);
  if (!haType && !neunType) return null;

  const before = text.slice(0, finding.index);
  const prefix = before.match(/([가-힣]*)$/)?.[1] ?? "";
  // ‘신청하는 것’은 매치가 ‘하는 것이’부터라 어간은 prefix+하.
  const stem = haType ? `${prefix}하` : prefix;
  if (!stem) return null;
  const conjugated = toEulSuStem(stem);
  if (!conjugated) return null;
  return {
    start: finding.index - prefix.length,
    end: finding.index + match.length,
    replacement: conjugated + su,
  };
}

export function toEulSuStem(stem: string): string | null {
  const last = stem.at(-1);
  if (!last) return null;
  const parts = decompose(last);
  if (!parts) return null;
  if (isReu(last)) return null;
  if (IRREGULAR_JONG.has(parts.jong)) return null;
  if (parts.jong === 0) {
    return stem.slice(0, -1) + compose(parts.cho, parts.jung, JONG_RIEUL);
  }
  return `${stem}을`;
}

const DOE_MAP: Array<[string, string]> = [
  ["되어집니다", "됩니다"],
  ["되어지는", "되는"],
  ["되어지고", "되고"],
  ["되어진다", "된다"],
  ["되어지다", "되다"],
  ["되어지면", "되면"],
  ["되어지며", "되며"],
  ["되어질", "될"],
  ["되어진", "된"],
  ["되어졌습니다", "되었습니다"],
  ["되어졌다", "되었다"],
  ["되어져서", "되어서"],
  ["되어졌", "되었"],
  ["되어져", "되어"],
  ["되어지", "되"],
];

export function conjugateDoeeojida(text: string, finding: Finding): AppliedFix | null {
  const window = text.slice(finding.index, finding.index + 12);
  for (const [from, to] of DOE_MAP) {
    if (window.startsWith(from)) {
      return { start: finding.index, end: finding.index + from.length, replacement: to };
    }
  }
  return null;
}

function decompose(ch: string): { cho: number; jung: number; jong: number } | null {
  const code = ch.charCodeAt(0);
  if (code < HANGUL_BASE || code > HANGUL_LAST) return null;
  const offset = code - HANGUL_BASE;
  const jong = offset % 28;
  const jung = Math.floor(offset / 28) % 21;
  const cho = Math.floor(offset / 28 / 21);
  return { cho, jung, jong };
}

function compose(cho: number, jung: number, jong: number): string {
  return String.fromCharCode(HANGUL_BASE + (cho * 21 + jung) * 28 + jong);
}

/** 르 불규칙 (자르는, 흐르는). ‘르’는 초성 ㄹ+중성 ㅡ이고 받침이 없다. */
function isReu(ch: string): boolean {
  const parts = decompose(ch);
  if (!parts) return false;
  return parts.cho === 5 && parts.jung === 18 && parts.jong === 0;
}
