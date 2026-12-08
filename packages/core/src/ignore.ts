export interface IgnoredSpan {
  start: number;
  end: number;
  rules: "all" | Set<string>;
}

const DISABLE_NEXT =
  /<!--\s*kotone-disable-next-line(?:\s+([A-Za-z0-9,.\-\s]+))?\s*-->/g;

let ignoreMemo: { text: string; spans: IgnoredSpan[] } | null = null;

export function ignoredSpans(text: string): IgnoredSpan[] {
  if (ignoreMemo?.text === text) return ignoreMemo.spans;
  const spans: IgnoredSpan[] = [];
  addGlobal(spans, text, /```[\s\S]*?(?:```|$)/g);
  addGlobal(spans, text, /`[^`\n]+`/g);
  addGlobal(spans, text, /https?:\/\/[^\s)>\]]+/g);
  addQuoteLines(spans, text);
  addDisableNextLine(spans, text);
  ignoreMemo = { text, spans };
  return spans;
}

function addGlobal(spans: IgnoredSpan[], text: string, re: RegExp): void {
  re.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    spans.push({ start: match.index, end: match.index + match[0].length, rules: "all" });
  }
}

function addQuoteLines(spans: IgnoredSpan[], text: string): void {
  let offset = 0;
  for (const line of text.split("\n")) {
    if (/^\s*>/.test(line)) {
      spans.push({ start: offset, end: offset + line.length, rules: "all" });
    }
    offset += line.length + 1;
  }
}

function addDisableNextLine(spans: IgnoredSpan[], text: string): void {
  DISABLE_NEXT.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = reExec(DISABLE_NEXT, text)) !== null) {
    const ids = match[1]
      ? match[1]
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean)
      : [];
    const after = match.index + match[0].length;
    const nl = text.indexOf("\n", after);
    const nextStart = nl === -1 ? text.length : nl + 1;
    if (nextStart >= text.length) continue;
    const nextNl = text.indexOf("\n", nextStart);
    const nextEnd = nextNl === -1 ? text.length : nextNl;
    spans.push({
      start: nextStart,
      end: nextEnd,
      rules: ids.length === 0 ? "all" : new Set(ids.map((id) => id.toLowerCase())),
    });
  }
}

function reExec(re: RegExp, text: string): RegExpExecArray | null {
  return re.exec(text);
}

export function spanIsIgnored(start: number, end: number, ruleId: string, spans: IgnoredSpan[]): boolean {
  for (const span of spans) {
    if (end <= span.start || start >= span.end) continue;
    if (span.rules === "all") return true;
    if (span.rules.has(ruleId.toLowerCase())) return true;
  }
  return false;
}
