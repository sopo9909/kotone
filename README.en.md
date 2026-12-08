# kotone

[![CI](https://github.com/sopo9909/kotone/actions/workflows/ci.yml/badge.svg)](https://github.com/sopo9909/kotone/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-b33a2b)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18.18-3f5d4e)](package.json)
[![rules](https://img.shields.io/badge/rules-32-1c1714)](packages/core/rules)

**A Korean writing tool that flags translationese and stiff, machine-like phrasing — then explains the fix.**

For students, bloggers, marketers, and application-essay writers. Rule-based: no model, no network.

[한국어 README](README.md)

![kotone](assets/hero.svg)

> When a paragraph is “correct” but does not sound like something you would say out loud. kotone is a readability linter, not a detector-evasion toy.

## At a glance

<table>
<tr>
<th>Before</th>
<th>After</th>
</tr>
<tr>
<td>

```
결론적으로, 이것은 다양한 측면에서
핵심적인 요소를 포함하고 있다고
할 수 있습니다.
이 글에서는 데이터를 기반으로
분석을 수행합니다.
```

</td>
<td>

```
여러 면에서 핵심은 이것이다.
사용자 경험이 나아지도록
데이터를 보고 분석한다.
```

</td>
</tr>
</table>

![before / after](assets/before-after.svg)

![terminal demo](assets/cli-demo.gif)

Regenerate the GIF with `vhs assets/cli-demo.tape`.

---

## Install (start here)

**Only paths that work today are listed first.** `npx kotone` is a different npm package (`kotone@1.3.0`). `@kotone/mcp` is unpublished (404). The GitHub Pages URL 404s while the repo is private. The npm name is **TBD** (candidates: `@kotone/cli`, `@kotone/mcp`).

Pick a path. If you do not want to install anything, copy a prompt.

<details open>
<summary><strong>No install (prompt pack)</strong></summary>

Paste this into a new ChatGPT / Gemini / Claude chat, then send the draft. Variants: [`prompts/`](prompts/).

```
You are an editor of Korean prose. Rewrite so the text sounds natural when read aloud. Keep meaning. Do not invent facts.
Strip English calques (about/through/in terms of/not only but also) and stock openers (결론적으로, 이 글에서는, 다음과 같은).
Do not talk about AI detectors, scores, or hiding authorship. Readability only.
Reply with: (1) revised text (2) original → revision — reason (3) spans you left alone.
```

</details>

<details open>
<summary><strong>Web demo</strong></summary>

The Pages URL opens **after the repository is public**. Until then it 404s. Run the demo locally:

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

This is the only CLI path that works today.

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
```

Exit `1` if findings meet `--fail-on` (default `warning`).

</details>

<details>
<summary><strong>MCP (Claude Desktop / Cursor)</strong> — local build</summary>

There is **no npm package today**. Clone, build, then point at the local binary. `<ABS>` is the absolute clone path.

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

`npx` only works after we publish. **The commands below do not work today.** The public name is TBD; candidates are `@kotone/cli` and `@kotone/mcp`. Unscoped `kotone` on npm is unrelated.

```bash
# after publish (not available yet)
npx -y @kotone/cli essay.txt
npx -y @kotone/mcp
```

CI does not publish. See [docs/releasing.md](docs/releasing.md).

</details>

## Features

- ~32 data-driven rules with Korean reasons and alternatives
- Same engine in CLI, static web demo, and MCP
- Per-rule positive/negative examples as tests
- `--json` and CI exit codes

## Rules

See the table in [README.md](README.md#규칙-v01). Sources live in [`packages/core/rules/`](packages/core/rules/).

## False positives

Info-level calques (`에 대해`, `를 통해`) are often fine in speech. Fiction may want `--disable KT006`. Place-name lists are ignored; only parallel `-적인` triples fire KT013. Report misses with the false-positive template.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) — one JSON file per rule, `npm run rules:sync`, `npm test`.

## License

[MIT](LICENSE)
