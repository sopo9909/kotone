import type { Finding, RuleFix } from "./types.js";

const GANEUNG_ENDINGS: Array<[string, string]> = [
  ["가능하였습니다", " 수 있었습니다"],
  ["가능했습니다", " 수 있었습니다"],
  ["가능합니다", " 수 있습니다"],
  ["가능하였다", " 수 있었다"],
  ["가능했다", " 수 있었다"],
  ["가능하지만", " 수 있지만"],
  ["가능하면", " 수 있으면"],
  ["가능하도록", " 수 있도록"],
  ["가능하다", " 수 있다"],
  ["가능해요", " 수 있어요"],
  ["가능하며", " 수 있으며"],
  ["가능하고", " 수 있고"],
  ["가능해", " 수 있어"],
];

const GANEUNG_ENDING_RE =
  /가능(?:하였습니다|했습니다|합니다|하였다|했다|하지만|하면|하도록|하다|해요|하며|하고|해)$/;

/** ㄷ·ㅂ·ㅅ·르·ㅎ 불규칙: 을/ㄹ 수 활용. 자동 치환은 하지 않고 제안에만 쓴다. */
const IRREGULAR_EUL_SU: Record<string, string> = {
  듣: "들을",
  걷: "걸을",
  묻: "물을",
  싣: "실을",
  깨닫: "깨달을",
  돕: "도울",
  굽: "구울",
  눕: "누울",
  짓: "지을",
  잇: "이을",
  낫: "나을",
  붓: "부을",
  부르: "부를",
  자르: "자를",
  모르: "모를",
  오르: "오를",
  흐르: "흐를",
  고르: "고를",
  누르: "누를",
  기르: "기를",
  다르: "다를",
  빠르: "빠를",
  바르: "바를",
  푸르: "푸를",
  좋: "좋을",
};

/** 관형사형(다른/좋은) → 어간. ‘그런 것’은 지시어라 넣지 않는다. */
const ADNOMINAL_STEM: Record<string, string> = {
  다른: "다르",
  빠른: "빠르",
  고른: "고르",
  부른: "부르",
  흐른: "흐르",
  모른: "모르",
  자른: "자르",
  바른: "바르",
  오른: "오르",
  좋은: "좋",
};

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

interface GaneungParse {
  start: number;
  end: number;
  su: string;
  prefix: string;
  stem: string;
  haType: boolean;
  regular: string | null;
  irregular: string | null;
}

function parseGaneunghada(text: string, finding: Finding): GaneungParse | null {
  const match = finding.matchedText;
  if (!GANEUNG_ENDING_RE.test(match)) return null;
  const su = GANEUNG_ENDINGS.find(([from]) => match.endsWith(from))?.[1];
  if (!su) return null;

  if (/^할 수 있는 것이 가능/.test(match)) {
    return {
      start: finding.index,
      end: finding.index + match.length,
      su,
      prefix: "",
      stem: "하",
      haType: true,
      regular: "할",
      irregular: null,
    };
  }

  const adnominal = Object.keys(ADNOMINAL_STEM).find((form) => match.startsWith(`${form} 것이 가능`));
  if (adnominal) {
    const stem = ADNOMINAL_STEM[adnominal] ?? "";
    return {
      start: finding.index,
      end: finding.index + match.length,
      su,
      prefix: adnominal,
      stem,
      haType: false,
      regular: toEulSuStem(stem),
      irregular: irregularEulSu(stem),
    };
  }

  const haType = /^하는 것이 가능/.test(match);
  const neunType = /^는 것이 가능/.test(match);
  if (!haType && !neunType) return null;

  const prefix = hangulRunBefore(text, finding.index);
  const stem = haType ? `${prefix}하` : prefix;
  if (!stem) return null;
  return {
    start: finding.index - prefix.length,
    end: finding.index + match.length,
    su,
    prefix,
    stem,
    haType,
    regular: toEulSuStem(stem),
    irregular: irregularEulSu(stem),
  };
}

/** Same as /([가-힣]*)$/ on text.slice(0, index), without copying the prefix. */
function hangulRunBefore(text: string, index: number): string {
  let i = index;
  while (i > 0) {
    const ch = text[i - 1];
    if (!ch || ch < "가" || ch > "힣") break;
    i -= 1;
  }
  return text.slice(i, index);
}

function irregularEulSu(stem: string): string | null {
  return IRREGULAR_EUL_SU[stem] ?? reuToReul(stem);
}

/** 르 불규칙 ㄹ/을 수: 다르 → 다를. 표에 없어도 르로 끝나면 할 수 있다로 떨어지지 않게. */
function reuToReul(stem: string): string | null {
  const last = stem.at(-1);
  if (!last || !isReu(last)) return null;
  return stem.slice(0, -1) + compose(5, 18, JONG_RIEUL);
}

/**
 * ‘V는 것이 가능하다’ → ‘Vㄹ/을 수 있다’.
 * 규칙 활용만 자동 치환한다. 불규칙은 제안에만 활용표를 쓴다.
 */
export function conjugateGaneunghada(text: string, finding: Finding): AppliedFix | null {
  const parsed = parseGaneunghada(text, finding);
  if (!parsed?.regular) return null;
  return {
    start: parsed.start,
    end: parsed.end,
    replacement: parsed.regular + parsed.su,
  };
}

/** 카드·CLI 제안. 일반 예문 ‘신청할 수 있다’로 대체하지 않는다. */
export function suggestGaneunghada(text: string, finding: Finding): string | null {
  const parsed = parseGaneunghada(text, finding);
  if (!parsed) return null;
  if (parsed.regular) return parsed.regular + parsed.su;
  if (parsed.irregular) return parsed.irregular + parsed.su;
  if (parsed.haType && parsed.prefix) return `${parsed.prefix}할${parsed.su}`;
  if (parsed.stem && !isReu(parsed.stem.at(-1) ?? "")) return `${parsed.stem}할${parsed.su}`;
  return `할${parsed.su}`;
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
