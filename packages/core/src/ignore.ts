export interface IgnoredSpan {
  start: number;
  end: number;
  rules: "all" | Set<string>;
}

/** Merged all-rule intervals plus leftover rule-scoped disables. */
export interface IgnoreIndex {
  starts: number[];
  ends: number[];
  scoped: IgnoredSpan[];
}

const DISABLE_NEXT =
  /<!--\s*kotone-disable-next-line(?:\s+([A-Za-z0-9,.\-\s]+))?\s*-->/g;

let ignoreMemo: { text: string; spans: IgnoredSpan[]; index: IgnoreIndex } | null = null;

export function ignoredSpans(text: string): IgnoredSpan[] {
  return ignoreIndexFor(text).spans;
}

export function ignoreIndexFor(text: string): { spans: IgnoredSpan[]; index: IgnoreIndex } {
  if (ignoreMemo?.text === text) return { spans: ignoreMemo.spans, index: ignoreMemo.index };
  const spans: IgnoredSpan[] = [];
  addGlobal(spans, text, /```[\s\S]*?(?:```|$)/g);
  addGlobal(spans, text, /`[^`\n]+`/g);
  addGlobal(spans, text, /https?:\/\/[^\s)>\]]+/g);
  addQuoteLines(spans, text);
  addDisableNextLine(spans, text);
  const index = makeIgnoreIndex(spans);
  ignoreMemo = { text, spans, index };
  return { spans, index };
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
  while (offset <= text.length) {
    const nl = text.indexOf("\n", offset);
    const end = nl === -1 ? text.length : nl;
    const line = text.slice(offset, end);
    if (/^\s*>/.test(line)) {
      spans.push({ start: offset, end: offset + line.length, rules: "all" });
    }
    if (nl === -1) break;
    offset = nl + 1;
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

export function makeIgnoreIndex(spans: IgnoredSpan[]): IgnoreIndex {
  const all: Array<{ start: number; end: number }> = [];
  const scoped: IgnoredSpan[] = [];
  for (const span of spans) {
    if (span.rules === "all") all.push({ start: span.start, end: span.end });
    else scoped.push(span);
  }
  all.sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: Array<{ start: number; end: number }> = [];
  for (const span of all) {
    const last = merged[merged.length - 1];
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end);
    else merged.push({ start: span.start, end: span.end });
  }
  return {
    starts: merged.map((span) => span.start),
    ends: merged.map((span) => span.end),
    scoped,
  };
}

export function indexIgnoresSpan(index: IgnoreIndex, start: number, end: number, ruleId: string): boolean {
  if (coversMerged(index, start, end)) return true;
  const key = ruleId.toLowerCase();
  for (const span of index.scoped) {
    if (end <= span.start || start >= span.end) continue;
    if (span.rules !== "all" && span.rules.has(key)) return true;
  }
  return false;
}

function coversMerged(index: IgnoreIndex, start: number, end: number): boolean {
  const { starts, ends } = index;
  const n = starts.length;
  if (n === 0 || end <= start) return false;
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (ends[mid]! <= start) lo = mid + 1;
    else hi = mid;
  }
  for (let i = lo; i < n && starts[i]! < end; i += 1) {
    if (start < ends[i]! && end > starts[i]!) return true;
  }
  return false;
}
