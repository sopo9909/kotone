# kotone

[![CI](https://github.com/sopo9909/kotone/actions/workflows/ci.yml/badge.svg)](https://github.com/sopo9909/kotone/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-b33a2b)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18.18-3f5d4e)](package.json)
[![rules](https://img.shields.io/badge/rules-38-1c1714)](packages/core/rules)

**A Korean writing tool that flags translationese and stiff, machine-like phrasing — then explains the fix.**

For students, bloggers, marketers, and application-essay writers. Rule-based: no model, no network.

[한국어 README](README.md)

![kotone](assets/hero.svg)

> When a paragraph is “correct” but does not sound like something you would say out loud. kotone is a readability linter, not a detector-evasion toy.

## At a glance

<!-- demo-pair:start -->
<table>
<tr>
<th>Before</th>
<th>After</th>
</tr>
<tr>
<td>

```
결론적으로 이것은 다양한 측면에서 핵심적인 역할을 한다고 할 수 있습니다.
이 글에서는 데이터를 기반으로 분석을 수행합니다.
기록이 되어지는 경우가 있습니다.
```

</td>
<td>

```
이것은 여러 면에서 핵심 역할을 한다.
데이터를 바탕으로 분석한다.
기록이 되는 경우가 있다.
```

</td>
</tr>
</table>
<!-- demo-pair:end -->

![before / after](assets/before-after.svg)

<!-- demo-cli:start -->
Real CLI output (`npm run kotone -- examples/readme.txt`, exit 1). Full 9 findings:

```
examples/readme.txt  9 findings

  1:1      warning KT009  ‘결론적으로/요약하자면’ 상투적 문두
           “결론적으로”
           글 앞이나 단락 머리를 ‘결론적으로’, ‘요약하자면’으로 열면 상투적으로 들립니다. 결론 문장 자체를 쓰거나 빼 보세요.
           제안: (삭제) · 그래서 · 결국

  1:11     warning KT008  ‘다양한/핵심적인/중요한 것은’ 충전 형용사
           “다양한 측면”
           구체적인 수식 없이 ‘다양한 측면’, ‘핵심적인’, ‘중요한 것은’만 두면 내용이 비어 보입니다. 무엇의 어떤 점인지 적으세요.
           제안: 세 가지 점에서 · 이 장의 핵심은 · 포기하지 않는 일

  1:20     warning KT008  ‘다양한/핵심적인/중요한 것은’ 충전 형용사
           “핵심적인”
           구체적인 수식 없이 ‘다양한 측면’, ‘핵심적인’, ‘중요한 것은’만 두면 내용이 비어 보입니다. 무엇의 어떤 점인지 적으세요.
           제안: 세 가지 점에서 · 이 장의 핵심은 · 포기하지 않는 일

  1:30     warning KT021  ‘라고 할 수 있다’ 군더더기
           “다고 할 수 있”
           단정을 피하는 우회 종결입니다. 자신이 있으면 ‘이다/다’로 끝내는 편이 힘이 있습니다.
           제안: 성공이다 · 가능하다 · 그렇다

  1:38     info    KT032  ‘~습니다/합니다’ 연속 종결
           “습니다”
           세 문장 이상이 모두 ‘~습니다/합니다’로 끝나면 안내문·생성문 리듬이 납니다. 평서(다), 명사 종결, 짧은 문장을 섞으세요.
           제안: 확인했다. 저장한 뒤 끝냈다. · 종결을 섞기

  2:1      warning KT028  ‘이 글에서는/살펴보겠습니다’ 안내 문두
           “이 글에서는”
           블로그·보고서 생성 글이 본문을 메타 설명으로 시작하거나 ‘살펴보겠습니다’로 단락을 닫는 버릇입니다. 독자는 이미 글을 읽고 있으니 본론부터 쓰세요. 초록의 ‘본 연구는’은 건드리지 않습니다.
           제안: (삭제하고 본론) · 설치 방법은 이렇다 · 이제 결과를 본다

  2:11     info    KT017  ‘을 기반으로/에 기반하여’
           “를 기반으로”
           based on의 직역입니다. ‘보고’, ‘바탕으로’, 또는 동사 ‘근거하다’로 풀어 보세요.
           제안: 데이터를 보고 정했다 · 연구에 근거해 · 자료를 바탕으로

  2:18     warning KT019  ‘분석을 수행하다’류 가벼운 동사
           “분석을 수행”
           perform an analysis처럼 명사+수행하다 골격입니다. ‘분석하다’, ‘검토하다’로 동사화하세요. ‘임무를 수행하다’ 같은 관용은 제외합니다.
           제안: 분석했다 · 기능을 한다 · 검토했다

  3:5      error   KT005  ‘되어지다’ 이중 피동
           “되어지는”
           ‘되다’ 자체가 피동인데 ‘-어지다’를 겹치면 이중 피동입니다. ‘되다/된다/되었다’로 줄이세요.
           제안: 된다 · 되었다 · 되고 있다

  1 error   6 warning   2 info
```
<!-- demo-cli:end -->

![terminal demo](assets/cli-demo.gif)

The GIF shows the same full 9 findings as the block above. The first frame is the real command. Regenerate with `npm run visuals`.

---

## Install (start here)

**Only paths that work today are listed first.** `npx kotone` is a different npm package (`kotone@1.3.0`). `@kotone/mcp` is unpublished (404). The GitHub Pages URL 404s while the repo is private. The npm name is **TBD** (candidates: `@kotone/cli`, `@kotone/mcp`).

Pick a path. If you do not want to install anything, copy a prompt.

<details open>
<summary><strong>No install (prompt pack)</strong></summary>

For students and bloggers who want to paste into ChatGPT, Gemini, or Claude without installing. Paste this into a new chat, then send the draft. Variants: [`prompts/`](prompts/).

```
You are an editor of Korean prose. Rewrite so the text sounds natural when read aloud. Keep meaning. Do not invent facts.
Strip English calques (about/through/in terms of/not only but also) and stock openers (결론적으로, 이 글에서는, 다음과 같은).
Do not talk about AI detectors, scores, or hiding authorship. Readability only.
Reply with: (1) revised text (2) original → revision — reason (3) spans you left alone.
```

</details>

<details open>
<summary><strong>Web demo</strong></summary>

For anyone who wants to paste a draft in the browser. The Pages URL opens **after the repository is public**. Until then it 404s. Run the demo locally:

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run demo
```

Fully client-side; the draft never leaves the browser.

</details>

<details open>
<summary><strong>CLI</strong> — clone, then build</summary>

For developers who lint files in a terminal or CI. This is the only CLI path that works today.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
npm run kotone -- examples/ai-sounding.txt
# same:
node packages/cli/dist/bin.js examples/ai-sounding.txt
```

```bash
echo '교육에 있어서 신뢰가 중요하다.' | npm run kotone
npm run kotone -- --json --disable KT001 essay.txt
npm run kotone -- --style formal essay.txt
npm run kotone -- --fix essay.txt
```

Exit `1` if findings meet `--fail-on` (default `warning`). For legal, official, or news copy, `--style formal` lowers KT001, KT002, KT014, KT015, KT016, and KT018 to info and hides official/news collocations. Default is general prose; there is no automatic genre detection.

</details>

<details>
<summary><strong>MCP (Claude Desktop / Cursor)</strong> — local build</summary>

For people editing drafts in Cursor or Claude Desktop. There is **no npm package today**. Clone, build, then point at the local binary. `<ABS>` is the absolute clone path.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
```

```json
{
  "mcpServers": {
    "kotone": {
      "command": "node",
      "args": ["<ABS>/packages/mcp/dist/bin.js"]
    }
  }
}
```

See [docs/mcp.md](docs/mcp.md). Tools: `lint_korean_text`, `list_korean_rules`.

</details>

<details>
<summary><strong>After publish</strong> — not available yet, name TBD</summary>

For people who will use `npx` after we publish. **The commands below do not work today.** The public name is TBD; candidates are `@kotone/cli` and `@kotone/mcp`. Unscoped `kotone` on npm is unrelated.

```bash
# after publish (not available yet)
npx -y @kotone/cli essay.txt
npx -y @kotone/mcp
```

CI does not publish. See [docs/releasing.md](docs/releasing.md).

</details>

## Features

- 38 data-driven rules with Korean reasons and alternatives
- Same engine in CLI, static web demo, and MCP
- Per-rule positive/negative examples as tests
- `--json` and CI exit codes

## Accuracy (small, unpublished)

Figures come from `npm run measure -- <folder>`. Length is the character count after trimming whitespace (`text.trim().length`). AI vs human split prefers `ai/` and `human/` subfolders; a flat folder uses `A`/`H` filename prefixes (e.g. `A01.txt`, `H03.txt`). Rows below were measured on commit `8b32d43`, 2026-12-09. The corpus is unpublished, so **this repo cannot reproduce the figures**.

| | |
| --- | --- |
| Size | 30 pieces (18 AI, 12 human) |
| Default · AI | 3.25 findings per 100 characters |
| Default · human | 0.14 findings per 100 characters |
| Default · human pieces with findings | 2/12 |
| `--style formal` · human | 0.00 per 100 characters |
| `--style formal` · human pieces with findings | 0/12 |
| formal, ignoring info · AI | 1.28 per 100 characters |
| formal, ignoring info · human | 0.00 per 100 characters |
| Measured commit | `8b32d43` |
| Measured date | 2026-12-09 |

The set is small, unpublished, and skewed by genre. kotone is a readability linter for Korean prose. It does not score whether a writer is a person. Expanding the repo with public samples is a [follow-up](docs/corpus.md).

## Rules

See the table in [README.md](README.md#규칙-v01). Sources live in [`packages/core/rules/`](packages/core/rules/).

### Auto-fix (`--fix`)

CLI `--fix`, the web before/after view, and MCP `fix=true` rewrite only these rules, with KT005 before KT004, repeating until stable (max 5). Uncertain conjugations stay as suggestions.

| id | Rewrites | Suggestion only |
| --- | --- | --- |
| KT004 | Regular `~하는 것이 가능하다` → `~할 수 있다` | ㄷ·ㅂ·ㅅ·르·ㅎ irregulars, adnominal `다른 것이 가능하다` |
| KT005 | `되어지다` → `되다` | — |

## False positives

For legal, official, or news copy, `--style formal` (web toggle, MCP `style`) lowers KT001, KT002, KT014, KT015, KT016, and KT018 to info. Official headers (`건과 관련하여`, `시설의 경우`), official `해당 내용에 변동`, and news causes (`폭우로 인해`) are hidden in formal, not shown as info. Default is general prose; genre is not detected automatically. Info-level calques (`에 대해`, `를 통해`) are often fine in speech. KT006 flags expository 그녀/그들 only; repetition alone is not enough, and past-narrative paragraphs are skipped. Place-name lists are ignored; parallel `-적인` and adverb triples fire KT013. Report misses with the false-positive template.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) — one JSON file per rule, `npm run rules:sync`, `npm test`.

## License

[MIT](LICENSE)
