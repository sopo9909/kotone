# kotone

[![CI](https://github.com/sopo9909/kotone/actions/workflows/ci.yml/badge.svg)](https://github.com/sopo9909/kotone/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/kotone-cli.svg)](https://www.npmjs.com/package/kotone-cli)
[![license](https://img.shields.io/badge/license-MIT-b33a2b)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18.18-3f5d4e)](package.json)
[![rules](https://img.shields.io/badge/rules-50-1c1714)](packages/core/rules)

**자연스러운 한국어 글쓰기 도구.** 번역투와 어색한 문장을 찾아 읽히는 글로 다듬습니다.

[English](README.en.md)

**브라우저에서 바로 써 보기:** [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/) — 입력은 서버로 가지 않습니다.

<!-- demo-pair:start -->
<table>
<tr>
<th>전</th>
<th>후(제안을 사람이 반영한 예)</th>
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

`--fix`는 대안이 하나인 안전한 치환만 적용합니다 (KT004·KT005 활용, KT039, KT044). 원본 파일은 바꾸지 않고 표준출력만 합니다. `--fix --dry-run`은 바뀐 구간의 diff만 출력합니다.

실제 `--fix` 출력:

```
결론적으로 이것은 다양한 측면에서 핵심적인 역할을 한다고 할 수 있습니다.
이 글에서는 데이터를 기반으로 분석을 수행합니다.
기록이 되는 경우가 있습니다.
```
<!-- demo-pair:end -->

설치: `npx -y kotone-cli 파일.txt`

**무료 프롬프트 팩** — 설치 없이 ChatGPT·Gemini·Claude에 붙여 넣는 교정 안내입니다. 목표는 자연스러운 한국어 글쓰기입니다. [기본](prompts/default.md) · [격식체](prompts/formal.md) · [블로그/마케팅](prompts/blog.md) · [이유 표](prompts/table.md) · [최소 수정](prompts/light.md) · [전체](prompts/)

## 목차

- [30초 안에 시작](#30초-안에-시작)
- [무료 프롬프트 팩](#무료-프롬프트-팩)
- [설치](#설치)
- [GitHub Actions](#github-actions)
- [pre-commit](#pre-commit)
- [CLI 출력](#cli-출력)
- [기능](#기능)
- [정확도](#정확도-소규모)
- [성능](#성능)
- [규칙](#규칙-v02)
- [한계](#한계-거짓-양성)
- [기여](#기여)

## 30초 안에 시작

### 무료 프롬프트 팩

설치 없이 ChatGPT·Gemini·Claude에 붙여 넣습니다. 규칙은 사람 말로 요약돼 있고, 원문 뜻·사실·고유명사·숫자는 바꾸지 말라고 적혀 있습니다. 복사 링크:

- [기본 (번역투·생성문 티)](prompts/default.md)
- [격식체 (보고서·자소서)](prompts/formal.md)
- [블로그·마케팅 톤](prompts/blog.md)
- [바꾼 이유 표](prompts/table.md)
- [최소 수정](prompts/light.md)
- 모델별 붙이는 법: [ChatGPT](prompts/chatgpt.md) · [Gemini](prompts/gemini.md) · [Claude](prompts/claude.md)

웹 데모의 **프롬프트 복사** 버튼도 같은 내용을 넣습니다. **이유 없이 고친 글만** 스위치를 켜면 고친 글만 내라고 한 줄이 붙습니다. 규칙이 바뀌면 `npm run prompts:sync`가 본문 일부를 다시 씁니다.

```
당신은 한국어 산문 편집자입니다. 목표는 자연스러운 한국어 글쓰기입니다.

하지 말 것: 뜻을 부풀리거나 새 사실을 넣지 않습니다. 고유명사와 숫자를 바꾸지 않습니다. 과하게 고치지 않습니다.

할 것: 번역투와 상투 구만 걷습니다. 고친 이유와 대안을 짧게 한국어로 밝힙니다.

출력: (1) 고친 글 (2) [원문] → [고친 구절] — 이유 (3) 손대지 않은 문장
```

### CLI

```bash
npx -y kotone-cli 파일.txt
```

패키지 이름은 `kotone-cli`입니다. npm의 패키지 kotone(1.3.0)은 다른 프로젝트입니다. 소스에서 빌드하려면 [설치](#설치)를 보세요.

### 웹 데모

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run demo
```

브라우저에서 글을 붙이면 하이라이트가 나옵니다. **입력은 서버로 가지 않습니다.** 격식체 토글, 고침 적용, 복사, 프롬프트 복사를 키보드만으로 쓸 수 있습니다. 공개 데모: [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). 로컬은 위 `npm run demo`. 워크플로: [docs/pages.md](docs/pages.md).

### MCP (Cursor · Claude Desktop)

Cursor는 `.cursor/mcp.json`, Claude Desktop은 `claude_desktop_config.json`.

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

소스에서 돌릴 때는 [`examples/mcp.json`](examples/mcp.json)을 복사하고 `<ABS>`를 clone한 절대 경로로 바꿉니다. 동작 확인: `npm run mcp:smoke`. Windows 로컬 경로는 [`examples/mcp.windows.json`](examples/mcp.windows.json) (역슬래시 이스케이프). 설명은 [docs/mcp.md](docs/mcp.md). 프롬프트는 [`prompts/mcp.md`](prompts/mcp.md)의 **kotone으로 다듬기**.

도구: `lint_korean_text`, `list_korean_rules`(기존 이름 유지), `apply_fixes`, `explain_rule`. 응답은 `summary` 건수·심각도와 위치·대안입니다. 빈 입력·잘못된 인자는 `isError`와 한국어 이유입니다.

### 실제 대화 (Cursor · Claude Desktop)

요청:

> 이 문장을 kotone으로 다듬기: 신청하는 것이 가능하다.

도구 호출:

```json
{
  "name": "lint_korean_text",
  "arguments": {
    "text": "신청하는 것이 가능하다.",
    "fix": true
  }
}
```

도구 응답 (아래 JSON은 [`examples/mcp-session.json`](examples/mcp-session.json)과 같고, 테스트가 실제 도구 출력과 비교합니다):

<!-- mcp-session:start -->
```json
{
  "summary": "1건 (error 1, warning 0, info 0)",
  "stats": {
    "error": 1,
    "warning": 0,
    "info": 0,
    "total": 1
  },
  "findings": [
    {
      "ruleId": "KT004",
      "name": "ganeunghada",
      "severity": "error",
      "category": "translationese",
      "description": "‘하는 것이 가능하다’ 우회 가능 표현",
      "reason": "it is possible to의 직역입니다. 한국어는 ‘할 수 있다’가 짧고 분명합니다.",
      "suggestions": [
        "신청할 수 있다"
      ],
      "matchedText": "하는 것이 가능하다",
      "index": 2,
      "length": 10,
      "line": 1,
      "column": 3,
      "endLine": 1,
      "endColumn": 13,
      "columnUtf16": 3,
      "endColumnUtf16": 13
    }
  ],
  "fixedText": "신청할 수 있다.",
  "applied": 1
}
```
<!-- mcp-session:end -->

수정 결과: 요약의 건수·심각도를 인용한 뒤 `fixedText`를 제안합니다. 원본 파일을 덮어쓰지 않습니다.

- 요약: `1건 (error 1, warning 0, info 0)`
- `신청하는 것이 가능하다.` → `신청할 수 있다.` (KT004, 1:1)

## 설치

Node.js 18.18+. 패키지는 `kotone-cli`(bin `kotone`), `kotone-core`, `kotone-mcp`입니다. npm 조직 kotone은 다른 사람이 써서 `@kotone` 스코프는 쓰지 않습니다. npm의 unscoped 패키지 kotone(1.3.0)은 다른 프로젝트입니다. 웹 데모는 [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/)입니다.

### npm

```bash
npx -y kotone-cli 파일.txt
npx -y kotone-mcp
```

전역 설치 (선택):

```bash
npm install -g kotone-cli
kotone 파일.txt
```

MCP:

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

자주 쓰는 옵션: `--json` / `--format json` · `--style formal` · `--fix` · `--fix --dry-run` · `--disable KT001` · `--max-file-size`(바이트) · `--max-files` · `--help`

```bash
npx -y kotone-cli --json 파일.txt
npx -y kotone-cli --fix 파일.txt
echo '교육에 있어서 신뢰가 중요하다.' | npx -y kotone-cli --stdin
```

종료 코드: 고칠 문장이 있으면 `1`. 파일 없음·빈 입력·인코딩·디렉터리·크기 한도·잘못된 옵션·깨진 `.kotonerc.json`·없는 규칙 id는 `2` (다른 파일을 검사한 뒤에도 2). `--fix`는 표준출력만 하고 원본은 그대로 둡니다. `--fix --dry-run`은 바뀐 구간의 diff만 표준출력합니다.

### GitHub Actions

PR과 `master` 푸시에서 한국어 산문을 검사하는 워크플로 예입니다. 패키지 이름은 `kotone-cli`입니다 (`npx`에 `kotone`만 쓰면 다른 프로젝트입니다).

```yaml
name: kotone
on:
  pull_request:
  push:
    branches: [master, main]
jobs:
  kotone:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - name: Lint Korean prose
        run: npx -y kotone-cli --fail-on error README.md "docs/**/*.md"
```

`--fail-on error`는 경고만 있는 글을 통과시킵니다. 경고도 막으려면 `--fail-on warning`(기본값)을 쓰세요. 규칙 표처럼 예시 문구가 본문에 있으면 `<!-- kotone-disable -->` … `<!-- kotone-enable -->`로 감싸거나 인라인 코드로 쓰면 검사에서 빠집니다.

### pre-commit

[pre-commit](https://pre-commit.com/) 훅 예입니다. Node가 있는 환경에서 `kotone-cli`의 bin `kotone`을 실행합니다.

```yaml
# .pre-commit-config.yaml
repos:
  - repo: local
    hooks:
      - id: kotone
        name: kotone
        language: node
        additional_dependencies: ["kotone-cli"]
        entry: kotone --fail-on error
        pass_filenames: true
        types: [text]
        files: '\.(md|txt)$'
```

`--format json`에서 위 오류는 종료 코드 2를 유지하고 stdout에 `{"error":{"code":"...","message":"한국어 설명"}}`을 냅니다. 성공 리포트와 오류 봉투는 [`packages/core/json-report.schema.json`](packages/core/json-report.schema.json) `oneOf`입니다.

열 번호 `column`은 유니코드 코드포인트(1부터, 이모지 하나 = 1열)입니다. JSON에는 에디터 연동용 `columnUtf16`/`endColumnUtf16`(UTF-16 코드 유닛)과 `index`/`length`(UTF-16)도 있습니다.

규칙 끄기: `--disable KT004` 또는 작업 디렉터리의 `.kotonerc.json` (`{ "disable": ["KT004"] }`). 없는 규칙 id(예: `KT999`)는 비슷한 id를 제안하고 종료 2입니다. 알 수 없는 rc 키는 경고만 내고 검사를 이어 갑니다. 깨진 `.kotonerc.json`은 파일 경로와 줄·열을 한국어로 알리고 종료 2입니다. 다음 한 줄을 건너뛰려면 `<!-- kotone-disable-next-line -->` 또는 `<!-- kotone-disable-next-line KT004 -->`. 구간은 `<!-- kotone-disable -->` … `<!-- kotone-enable -->` (선택 규칙 id). 마크다운 코드블록·인라인 코드·URL·인용문(`>`) 안은 검사하지 않습니다.

### 소스에서 빌드 (기여)

`dist/`는 git에 없으므로 `npm run build`가 필요합니다. 이 블록은 CI가 그대로 실행합니다.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
node packages/cli/dist/bin.js examples/readme.txt
```

전역 `kotone` 명령을 쓰려면 (선택, npm prefix 쓰기 권한이 있을 때):

```bash
cd packages/cli && npm link
kotone examples/readme.txt
```

권한이 없으면 `node packages/cli/dist/bin.js examples/readme.txt`를 그대로 쓰면 됩니다.

```bash
node packages/cli/dist/bin.js --json examples/readme.txt
node packages/cli/dist/bin.js --fix examples/readme.txt
echo '교육에 있어서 신뢰가 중요하다.' | node packages/cli/dist/bin.js --stdin
node packages/cli/dist/bin.js "examples/**/*.txt"
```

## CLI 출력

실제 CLI가 `examples/readme.txt`에서 잡은 결과입니다.

<!-- demo-cli:start -->
실제 CLI 출력 (`npm run kotone -- examples/readme.txt`, 종료 코드 1). 아래는 전체 9건입니다.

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

![터미널 데모](assets/cli-demo.gif)

GIF는 위 블록과 같은 전체 9건입니다. 다시 만들려면 `npm run visuals`.

![kotone](assets/hero.svg)

## 기능

- **규칙 기반** — 모델 API 없음. 비행기 안에서도 동작합니다.
- **설명 가능** — finding마다 위치, 규칙 id, 한국어 이유, 대안.
- **기여 가능** — 규칙 하나 = JSON 파일 하나. 스키마와 hit/miss 예가 테스트가 됩니다.
- **같은 엔진** — CLI, 웹, MCP가 `kotone-core`를 공유합니다.
- **무료 프롬프트 팩** — 챗봇에 붙여 넣는 안내. 규칙 목록에서 일부를 생성합니다.
- **CI** — `--json`과 종료 코드. 경고만 무시하려면 `--fail-on error`.
- **긴 문서** — `npm run bench`로 lint/--fix 시간과 메모리를 잽니다. CLI `--max-file-size`·`--max-files`, MCP 입력 한도와 findings `limit`/`offset`.

## 정확도 (소규모)

숫자는 `npm run measure -- <folder>` 출력 기준입니다. 길이는 JavaScript `text.trim().length`(UTF-16 코드 유닛)입니다. AI/사람 분류는 `ai/`·`human/` 하위 폴더를 우선하고, 플랫 폴더면 파일명 접두사 `A`·`H`(예: `A01.txt`, `H03.txt`)를 씁니다. 아래는 커밋 `8b32d43`, 2026-12-09 측정입니다. 코퍼스는 비공개라 **이 저장소에서 재현할 수 없습니다.**

| | |
| --- | --- |
| 규모 | 30편 (AI 18, 사람 12) |
| 기본 · AI | 100자당 3.24건 |
| 기본 · 사람 | 100자당 0.14건 |
| 기본 · 오탐 있는 사람 글 | 2/12 |
| `--style formal` · 사람 | 100자당 0.00건 |
| `--style formal` · 오탐 있는 사람 글 | 0/12 |
| formal info 제외 · AI | 100자당 1.28건 |
| formal info 제외 · 사람 | 100자당 0.00건 |
| 측정 커밋 | `8b32d43` |
| 측정 날짜 | 2026-12-09 |

편 수가 적고, 원문은 비공개이며, 장르가 한쪽으로 치우칩니다. kotone은 문장을 읽기 쉽게 다듬도록 돕는 규칙 린터입니다. 작성자가 사람인지 가리거나 점수를 매기는 도구가 아닙니다. 공개 샘플로 코퍼스를 레포에 넣는 일은 [다음 과제](docs/corpus.md)입니다.

## 성능

숫자는 `npm run bench` 출력입니다. 코퍼스는 한국어 문장·코드 블록·표·긴 한 줄을 목표 바이트까지 반복합니다. CI는 8KB·64KB·256KB·1MB와 넓은 상한, 그리고 4배 크기에서 시간 ≤8배(64KB→256KB, 256KB→1MB)를 봅니다.

<!-- bench-table:start -->
| 크기 | lint | `--fix` | heap | 건수 |
| --- | --- | --- | --- | --- |
| 1KB | 6.0ms | 1.1ms | 5.4MB | 21 |
| 100KB | 14ms | 1.9ms | 7.6MB | 2,357 |
| 1MB | 84ms | 10ms | 28MB | 24,115 |
| 10MB | 807ms | 61ms | 208MB | 241,167 |

| | |
| --- | --- |
| 측정 커밋 | `f5bd5a2` |
| 환경 | linux x64, Node v22.23.5 |
| 측정 날짜 | 2026-12-08 |
<!-- bench-table:end -->

큰 파일은 CLI `--max-file-size`(기본 12,582,912 **바이트**, 파일 `stat` 크기·stdin Buffer 길이, 약 12MB)와 `--max-files`(기본 4000)에서 종료 코드 2입니다. MCP `lint_korean_text`는 **1,500,000 UTF-16 코드 유닛**(JavaScript `String.length`. 유니코드 코드포인트가 아님. 이모지 한 글자는 종종 2)을 넘으면 `isError`이고, findings는 기본 200건(`limit`/`offset`). 웹 데모는 긴 글에 디바운스와 Worker를 씁니다.

## 규칙 (v0.2)

<!-- kotone-disable -->
| id | 심각도 | 구분 | 설명 |
| --- | --- | --- | --- |
| KT001 | info | 번역투 | ‘에 대해/대한/대하여’ |
| KT002 | info | 번역투 | ‘을/를 통해’ |
| KT003 | warning | 번역투 | ‘에 있어서’ |
| KT004 | error | 번역투 | ‘하는 것이 가능하다’ |
| KT005 | error | 번역투 | ‘되어지다’ 이중 피동 |
| KT006 | info | 번역투 | ‘그녀/그들’ 설명문 |
| KT007 | info | 군더더기 | ‘~적인’ 남발 |
| KT008 | warning | 상투 | ‘다양한 측면/핵심적인/혁신적인/중요한 것은’ |
| KT009 | warning | 상투 | ‘결론적으로/요약하자면’ 문두 |
| KT010 | info | 번역투 | ‘A뿐만 아니라 B도’ |
| KT011 | warning | 상투 | ‘할 수 있다/습니다’ 반복 |
| KT012 | info | 상투 | 엠대시·콜론 남발 |
| KT013 | info | 상투 | 형용사·부사 세 개 나열 |
| KT014 | warning | 번역투 | ‘에 의해’ 피동 |
| KT015 | info | 번역투 | ‘의 경우’ |
| KT016 | info | 번역투 | ‘로 인해/인하여’ |
| KT017 | info | 번역투 | ‘을 기반으로/에 기반하여’ |
| KT018 | info | 번역투 | ‘와 관련하여/에 관하여’ |
| KT019 | warning | 번역투 | ‘분석을 수행하다’류 |
| KT020 | info | 상투 | ‘서비스/솔루션/인사이트 제공, 시너지 창출’ |
| KT021 | warning | 군더더기 | ‘라고 할 수 있다’ |
| KT022 | warning | 번역투 | ‘것으로 간주되다/간주된다’ |
| KT023 | info | 번역투 | 지시어 ‘해당 기능/문제/내용’ (뉴스 ‘해당 구간’ 제외) |
| KT024 | info | 번역투 | ‘에 초점을 맞추다’ |
| KT025 | warning | 번역투 | ‘필요성이 있다’ |
| KT026 | info | 번역투 | ‘을 의미한다’ |
| KT027 | info | 상투 | ‘을 활용하다’ |
| KT028 | warning | 상투 | ‘이 글에서는/살펴보겠습니다’ |
| KT029 | info | 상투 | ‘다음과 같은’ |
| KT030 | warning | 상투 | ‘이러한 맥락에서’ |
| KT031 | info | 상투 | 문두 ‘또한/더불어’ |
| KT032 | info | 상투 | ‘~습니다/합니다’ 연속 |
| KT033 | warning | 상투 | ‘~하는 것은 중요합니다’ |
| KT034 | info | 상투 | ‘것이다/것입니다’ 남발 |
| KT035 | info | 상투 | ‘다양한’+명사 반복 |
| KT036 | warning | 상투 | ‘주저하지 마시고’ |
| KT037 | info | 상투 | 한 문단 ‘그것은/이것은’ 반복 |
| KT038 | warning | 상투 | ‘상기한 바와 같이/사료됩니다’ |
| KT039 | info | 번역투 | ‘~로부터의’ |
| KT040 | info | 번역투 | ‘의미를 가지다’류 |
| KT041 | info | 번역투 | ‘개선이 이루어지다’류 |
| KT042 | info | 번역투 | ‘보여주고 있다’ |
| KT043 | info | 번역투 | ‘분야에 걸쳐’ |
| KT044 | info | 번역투 | ‘위치하고 있다’ |
| KT045 | info | 번역투 | ‘에 관한’ |
| KT046 | info | 상투 | 문두 ‘따라서 우리는/그러므로 이는’ |
| KT047 | info | 상투 | ‘무엇보다도’ 반복 |
| KT048 | warning | 상투 | ‘과언이 아니다/두말할 나위’ |
| KT049 | info | 상투 | ‘다시 말해/다시 말하면’ 반복 |
| KT050 | info | 상투 | ‘우선적으로/최종적으로’ |
<!-- kotone-enable -->

규칙 파일: [`packages/core/rules/`](packages/core/rules/). 스키마: [`schema.json`](packages/core/rules/schema.json).

### 자동 치환 (`--fix`)

웹의 자동 교정과 CLI `--fix`, MCP `fix=true`가 **실제로 고치는** 규칙은 아래뿐입니다. 대안이 하나이고 기계적으로 안전한 규칙만 적용합니다. KT005를 KT004보다 먼저 적용하고, 본문이 더 이상 바뀌지 않을 때까지 반복합니다(최대 5회, 넘으면 멈추고 경고). `--fix --dry-run`은 바뀐 구간의 diff만 출력합니다.

| id | 치환 | 제안만 |
| --- | --- | --- |
| KT004 | 규칙 활용 (`신청하는 것이 가능하다` → `신청할 수 있다`) | ㄷ·ㅂ·ㅅ·르·ㅎ 불규칙, 관형사형 `다른 것이 가능하다` |
| KT005 | `되어지다` → `되다` 활용 | — |
| KT039 | `로부터의` → `의` | — |
| KT044 | `위치하고 있` → `있` | — |

## 한계 (거짓 양성)

규칙 린터는 문맥을 깊게 보지 않습니다.

- 법률·공문·기사에는 `--style formal`(웹 토글·MCP `style`)을 쓰면 KT001·002·014·015·016·018이 **info**로 내려갑니다. 공문 머리(「건과 관련하여」, 「시설의 경우」), 공문 용법(「해당 내용에 변동이 있으면」), 신문 원인(「폭우로 인해」)은 formal에서 표시하지 않습니다. 기본은 일반 모드이며 장르는 자동으로 감지하지 않습니다.
- ‘에 대해’, ‘를 통해’는 구어에서 자연스러울 수 있어 **info**입니다.
- ‘그녀/그들’은 설명·홍보문 맥락만 잡습니다. 반복만으로는 잡지 않으며, 과거 서술 문단(「그녀는 계단을 오르다 말고… 그녀는 주머니 속 열쇠를…」)은 통과합니다. 설명 신호가 없는 번역문에서 「그녀는」이 반복돼도 놓치는 것은 소설 오탐을 피하기 위한 대가이며, 지금은 그렇게 유지합니다.
- KT034는 「인생이란 그런 것이다. 사랑도 그런 것이다.」처럼 같은 문장 틀의 짧은 평서문 반복을 **info 1건**으로 묶습니다. 한 번만 쓴 「그런 것이다」는 잡지 않습니다.
- 지명·과일 나열(`서울, 부산, 대구`)은 잡지 않고, `~적인`·부사 세 개 나열만 잡습니다.
- ‘임무를 수행하다’는 관용이라 제외했습니다.
- 학술 문체의 ‘-적’은 밀도 규칙(KT007)만 봅니다.
- ‘의미를 가지다’는 추상 명사만 봅니다. ‘가방을 가졌다’는 통과합니다.
- ‘이루어지다’는 개선·변화 등만 봅니다. 결혼·합의·꿈은 통과합니다.
- ‘보여주고 있다’는 데이터 서술만 봅니다. 사진·화면은 통과합니다.
- ‘분야에 걸쳐’만 보고, ‘수년에 걸쳐’·‘전국에 걸쳐’는 통과합니다.
- 문두 ‘따라서 우리는’만 보고, ‘따라서 3이다’ 같은 짧은 추론은 통과합니다.
- ‘~로부터의’는 거리·방향·위치처럼 출발점을 나타내는 쓰임은 통과합니다. `서울로부터의 거리`는 `--fix`도 건드리지 않습니다.
- KT047·KT049는 한 글에서 같은 접속 구를 두 번 이상 쓸 때만 잡습니다. `무엇보다도 중요한`, `다시 말해서`처럼 한 번은 통과합니다.

잘못 걸린 문장은 [거짓 양성 이슈](.github/ISSUE_TEMPLATE/false-positive.yml)로 보내 주세요.

## 기여

규칙은 JSON 하나가 PR 하나입니다. 절차·커밋 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md) (English: [CONTRIBUTING.en.md](CONTRIBUTING.en.md)).

```bash
npm run new-rule -- --name colophon-widget
# matcher·hit/miss를 채우면 엔진이 JSON을 바로 읽습니다
npm run rules:sync
npm run prompts:sync
npm test
npm run mcp:smoke
```

처음 손대기 좋은 후보(이슈를 미리 만들지는 않음): [docs/good-first-issues.md](docs/good-first-issues.md)

행동 강령: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). 보안 제보: [SECURITY.md](SECURITY.md).

## 라이선스

[MIT](LICENSE)

---

kotone은 글을 **더 읽기 쉽게** 만드는 도구입니다. 작성자를 숨기거나 검사 점수를 조작하려는 용도가 아닙니다.
