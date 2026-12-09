# kotone

[![CI](https://github.com/sopo9909/kotone/actions/workflows/ci.yml/badge.svg)](https://github.com/sopo9909/kotone/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-b33a2b)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18.18-3f5d4e)](package.json)
[![rules](https://img.shields.io/badge/rules-38-1c1714)](packages/core/rules)

**A natural Korean writing tool.** It finds translationese and stiff phrasing so the text reads aloud.

[한국어 README](README.md)

**Try it in the browser:** [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/) — the draft never leaves the machine.

<!-- demo-pair:start -->
<table>
<tr>
<th>Before</th>
<th>After (a person applied the suggestions)</th>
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

`--fix` applies only safe substitutions (KT004, KT005). It prints to stdout and does not overwrite the file.

Actual `--fix` output:

```
결론적으로 이것은 다양한 측면에서 핵심적인 역할을 한다고 할 수 있습니다.
이 글에서는 데이터를 기반으로 분석을 수행합니다.
기록이 되는 경우가 있습니다.
```
<!-- demo-pair:end -->

Install (today): `git clone https://github.com/sopo9909/kotone.git && cd kotone && npm install && npm run build && node packages/cli/dist/bin.js examples/readme.txt`

**Free prompt pack** — paste into ChatGPT, Gemini, or Claude. No install. The goal is natural Korean writing. [Default](prompts/default.md) · [Formal](prompts/formal.md) · [Blog/marketing](prompts/blog.md) · [Reason table](prompts/table.md) · [Light touch](prompts/light.md) · [All](prompts/)

## Contents

- [Start in 30 seconds](#start-in-30-seconds)
- [Free prompt pack](#free-prompt-pack)
- [Install](#install)
- [CLI output](#cli-output)
- [Features](#features)
- [Accuracy](#accuracy-small-unpublished)
- [Performance](#performance)
- [Rules](#rules)
- [False positives](#false-positives)
- [Contributing](#contributing)

## Start in 30 seconds

### Free prompt pack

Paste into ChatGPT, Gemini, or Claude. No install. Each pack restates KT001–KT038 in plain language, keeps meaning / facts / names / numbers, and tells the model not to over-edit. Copy:

- [Default](prompts/default.md) (translationese / stock phrasing)
- [Formal](prompts/formal.md) (reports, cover letters)
- [Blog / marketing](prompts/blog.md)
- [Show reasons as a table](prompts/table.md)
- [Light touch](prompts/light.md)
- How to paste: [ChatGPT](prompts/chatgpt.md) · [Gemini](prompts/gemini.md) · [Claude](prompts/claude.md)

The web demo **Copy prompt** button uses the same text. Turn on **revised text only** to append a one-line switch. `npm run prompts:sync` rewrites the rule list when the catalog changes.

```
You are an editor of Korean prose. The goal is natural Korean writing. Keep meaning, facts, proper names, and numbers. Do not over-edit.
Strip English calques (about/through/in terms of) and stock openers (결론적으로, 이 글에서는, 다양한 측면).
Reply with: (1) revised text (2) original → revision — reason (3) spans you left alone.
```

### CLI

Not on npm yet. Clone, build, then run the binary.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
node packages/cli/dist/bin.js examples/readme.txt
```

### Web demo

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run demo
```

Paste in the browser. The draft never leaves the machine. Formal toggle, apply-fix, copy, and **Copy prompt** work from the keyboard. Live demo: [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). Local: `npm run demo` above. Workflow: [docs/pages.md](docs/pages.md).

### MCP (Cursor · Claude Desktop)

After clone and build, copy [`examples/mcp.json`](examples/mcp.json) and replace `<ABS>` with the absolute clone path. Cursor: `.cursor/mcp.json`. Claude Desktop: `claude_desktop_config.json`.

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

Check with `npm run mcp:smoke`. Windows path sample (backslash-escaped): [`examples/mcp.windows.json`](examples/mcp.windows.json). Details: [docs/mcp.md](docs/mcp.md). Prompt: `kotone으로 다듬기` ([`prompts/mcp.md`](prompts/mcp.md)). The Korean README has a request → tool call → response transcript checked against [`examples/mcp-session.json`](examples/mcp-session.json).

## Install

**Today** vs **after publish (not yet)**. The unscoped npm package kotone (1.3.0) is a different project. `kotone-cli` 404 today. The web demo is [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/).

### Today (clone, then build)

Node.js 18.18+. `dist/` is not in git, so you need `npm run build`. CI runs this block.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
node packages/cli/dist/bin.js examples/readme.txt
```

Optional global command (writable npm prefix):

```bash
cd packages/cli && npm link
kotone examples/readme.txt
```

Otherwise keep using `node packages/cli/dist/bin.js examples/readme.txt`.

```bash
node packages/cli/dist/bin.js --json examples/readme.txt
node packages/cli/dist/bin.js --fix examples/readme.txt
echo '교육에 있어서 신뢰가 중요하다.' | node packages/cli/dist/bin.js --stdin
node packages/cli/dist/bin.js "examples/**/*.txt"
```

Exit `1` when there is something to fix. Exit `2` for a missing file, empty input, broken encoding, a directory, size limits, a bad option, a broken `.kotonerc.json`, or an unknown rule id (even after other files were linted). `--max-file-size` is **bytes** (file `stat` / stdin Buffer). `--fix` prints to stdout and never overwrites. `--format json` is `--json`; on those errors stdout is `{"error":{"code","message"}}` (exit 2). `column` is 1-based Unicode code points (one emoji = 1); JSON also has `columnUtf16`/`endColumnUtf16` for editors. Disable with `--disable KT004` or `.kotonerc.json`. Unknown rc keys warn and continue; unknown rule ids suggest nearby ids and exit 2. Skip the next line with `<!-- kotone-disable-next-line -->`. Fenced/inline code, URLs, and `>` quotes are not linted. JSON keys: [`packages/core/json-report.schema.json`](packages/core/json-report.schema.json). `--help` uses `examples/readme.txt`.

### After publish (does not work yet)

Published names are `kotone-cli`, `kotone-core`, and `kotone-mcp`. The npm org kotone is taken, so there is no `@kotone` scope. **The commands below 404 today.** They will be correct as soon as the packages are published. CI does not publish. [docs/releasing.md](docs/releasing.md)

```bash
# after publish (not available yet)
npx -y kotone-cli essay.txt
npx -y kotone-mcp
```

MCP config (after publish; 404 today):

```json
{
  "mcpServers": {
    "kotone": {
      "command": "npx",
      "args": ["-y", "kotone-mcp"]
    }
  }
}
```

## CLI output

Real CLI on `examples/readme.txt`.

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

The GIF shows the same 9 findings. Regenerate with `npm run visuals`.

## Features

- 38 data-driven rules with Korean reasons and alternatives
- Same engine in CLI, static web demo, and MCP
- Free prompt pack generated from the rule catalog
- Per-rule positive/negative examples as tests
- `--json` and CI exit codes
- `npm run bench` for long-doc lint/--fix time; CLI `--max-file-size` / `--max-files`; MCP input cap and findings `limit`/`offset`

## Accuracy (small, unpublished)

Figures come from `npm run measure -- <folder>`. Length is JavaScript `text.trim().length` (UTF-16 code units). AI vs human split prefers `ai/` and `human/` subfolders; a flat folder uses `A`/`H` filename prefixes (e.g. `A01.txt`, `H03.txt`). Rows below were measured on commit `8b32d43`, 2026-12-09. The corpus is unpublished, so **this repo cannot reproduce the figures**.

| | |
| --- | --- |
| Size | 30 pieces (18 AI, 12 human) |
| Default · AI | 3.24 findings per 100 characters |
| Default · human | 0.14 findings per 100 characters |
| Default · human pieces with findings | 2/12 |
| `--style formal` · human | 0.00 per 100 characters |
| `--style formal` · human pieces with findings | 0/12 |
| formal, ignoring info · AI | 1.28 per 100 characters |
| formal, ignoring info · human | 0.00 per 100 characters |
| Measured commit | `8b32d43` |
| Measured date | 2026-12-09 |

The set is small, unpublished, and skewed by genre. kotone is a readability linter for Korean prose. It does not score whether a writer is a person. Expanding the repo with public samples is a [follow-up](docs/corpus.md).

## Performance

Figures come from `npm run bench` (Korean corpus with code blocks, tables, and long lines). CI runs 8KB, 64KB, 256KB, and 1MB with wide bounds, plus a 4× size → time ≤8× check (64KB→256KB, 256KB→1MB).

<!-- bench-table:start -->
| Size | lint | `--fix` | heap | findings |
| --- | --- | --- | --- | --- |
| 1KB | 6.0ms | 1.1ms | 5.4MB | 21 |
| 100KB | 14ms | 1.9ms | 7.6MB | 2,357 |
| 1MB | 84ms | 10ms | 28MB | 24,115 |
| 10MB | 807ms | 61ms | 208MB | 241,167 |

| | |
| --- | --- |
| Measured commit | `f5bd5a2` |
| Environment | linux x64, Node v22.23.5 |
| Measured date | 2026-12-08 |
<!-- bench-table:end -->

CLI `--max-file-size` is **bytes** (default 12,582,912: file `stat` size / stdin Buffer length, ~12MB) and `--max-files` defaults to 4000; both exit 2 when exceeded. MCP `lint_korean_text` returns `isError` above **1,500,000 UTF-16 code units** (JavaScript `String.length`, not Unicode code points; one emoji is often 2) and pages findings (`limit`/`offset`, default 200). The web demo debounces long drafts and lints on a Worker.

## Rules

See the table in [README.md](README.md#규칙-v01). Sources live in [`packages/core/rules/`](packages/core/rules/).

### Auto-fix (`--fix`)

CLI `--fix`, the web before/after view, and MCP `fix=true` rewrite only these rules, with KT005 before KT004, repeating until stable (max 5). Uncertain conjugations stay as suggestions.

| id | Rewrites | Suggestion only |
| --- | --- | --- |
| KT004 | Regular `~하는 것이 가능하다` → `~할 수 있다` | ㄷ·ㅂ·ㅅ·르·ㅎ irregulars, adnominal `다른 것이 가능하다` |
| KT005 | `되어지다` → `되다` | — |

## False positives

For legal, official, or news copy, `--style formal` (web toggle, MCP `style`) lowers KT001, KT002, KT014, KT015, KT016, and KT018 to info. Official headers (`건과 관련하여`, `시설의 경우`), official `해당 내용에 변동`, and news causes (`폭우로 인해`) are hidden in formal, not shown as info. Default is general prose; genre is not detected automatically. Info-level calques (`에 대해`, `를 통해`) are often fine in speech. KT006 flags expository 그녀/그들 only; repetition alone is not enough, and past-narrative paragraphs are skipped. Missing a translation that repeats 그녀는 without those cues is the tradeoff for not recatching novels, and we keep it. KT034 bundles the same short sentence frame (「인생이란 그런 것이다. 사랑도 그런 것이다.」) as one info finding. Place-name lists are ignored; parallel `-적인` and adverb triples fire KT013. Report misses with the false-positive template.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) (English: [CONTRIBUTING.en.md](CONTRIBUTING.en.md)) — JSON rules are the source; `npm run new-rule`, fill the matcher, then `npm run rules:sync` / `npm run prompts:sync` / `npm test`. Candidate first tasks: [docs/good-first-issues.md](docs/good-first-issues.md). Conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Security: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
