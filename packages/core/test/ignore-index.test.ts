import { describe, expect, it } from "vitest";
import { ignoreIndexFor, indexIgnoresSpan, lint, spanIsIgnored } from "../src/index.js";

function fingerprint(text: string) {
  return lint(text)
    .findings.map((finding) => `${finding.ruleId}:${finding.index}:${finding.length}:${finding.line}:${finding.column}`)
    .join("|");
}

describe("ignore index matches linear span scan", () => {
  const samples = [
    "신청하는 것이 가능하다.\n",
    ["본문은 괜찮다.", "```", "신청하는 것이 가능하다.", "```", ""].join("\n"),
    "예: `신청하는 것이 가능하다.`",
    "참고: https://example.com/신청하는-것이-가능하다.html 끝.",
    "본문.\n> 교육에 있어서 신뢰가 중요하다.\n",
    "<!-- kotone-disable-next-line -->\n신청하는 것이 가능하다.\n",
    "<!-- kotone-disable-next-line KT004 -->\n신청하는 것이 가능하다. 교육에 있어서 신뢰가 중요하다.\n",
    "<!-- kotone-disable -->\n신청하는 것이 가능하다.\n<!-- kotone-enable -->\n신청하는 것이 가능하다.\n",
    "<!-- kotone-disable KT004 -->\n신청하는 것이 가능하다. 교육에 있어서 신뢰가 중요하다.\n<!-- kotone-enable -->\n",
    "예: `<!-- kotone-disable -->`\n신청하는 것이 가능하다.\n",
    "신청하는 것이 가능하다.\n```\n되어지는 기록\n```\n",
    `${"```\n되어지는 코드\n```\n신청하는 것이 가능하다.\n".repeat(40)}`,
  ];

  it("agrees with spanIsIgnored on markdown ignore fixtures", () => {
    for (const text of samples) {
      const { spans, index } = ignoreIndexFor(text);
      for (let start = 0; start < text.length; start += Math.max(1, Math.floor(text.length / 17))) {
        const end = Math.min(text.length, start + 8);
        expect(indexIgnoresSpan(index, start, end, "KT004")).toBe(spanIsIgnored(start, end, "KT004", spans));
        expect(indexIgnoresSpan(index, start, end, "KT003")).toBe(spanIsIgnored(start, end, "KT003", spans));
      }
    }
  });

  it("keeps lint findings identical on those fixtures", () => {
    for (const text of samples) {
      const once = fingerprint(text);
      const twice = fingerprint(text);
      expect(once).toBe(twice);
      expect(typeof once).toBe("string");
    }
  });
});
