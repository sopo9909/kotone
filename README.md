# kotone

[![CI](https://github.com/sopo9909/kotone/actions/workflows/ci.yml/badge.svg)](https://github.com/sopo9909/kotone/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-b33a2b)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18.18-3f5d4e)](package.json)
[![rules](https://img.shields.io/badge/rules-38-1c1714)](packages/core/rules)

**번역투와 어색한 문장을 찾아, 읽히는 글로 다듬는 한국어 글쓰기 도구.**

학생, 블로거, 마케터, 자소서 작성자를 위해 만들었습니다. 네트워크도 모델도 필요 없는 규칙 기반 린터입니다.

[English](README.en.md)

![kotone](assets/hero.svg)

> 글이 ‘맞기는 한데 내 문장이 아닌’ 느낌이 들 때. 탐지기를 속이려는 도구가 아니라, **읽기 쉬운 한국어**를 위한 교정기입니다.

## 한눈에 보기

같은 뜻, 다른 호흡. 왼쪽은 린터가 실제로 잡은 초고이고, 오른쪽은 같은 사실만 남기고 다듬은 문장입니다. (`scripts/generate-examples.mjs`)

<!-- demo-pair:start -->
<table>
<tr>
<th>전</th>
<th>후</th>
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

![전후 비교](assets/before-after.svg)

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

GIF는 위 블록과 같은 전체 9건입니다. 첫 화면은 빈 프롬프트가 아니라 실제 명령입니다. 다시 만들려면 `npm run visuals`.

---

## 설치 (가장 중요)

**오늘 동작하는 경로만 앞에 둡니다.** `npx kotone`은 npm의 다른 패키지(`kotone@1.3.0`)입니다. `@kotone/mcp`는 아직 배포하지 않아 404입니다. GitHub Pages 주소도 저장소가 비공개인 동안 404입니다. npm 공개 이름은 **미정**(후보는 `@kotone/cli`, `@kotone/mcp`)입니다.

쓰임새만 고르면 됩니다. 설치가 부담되면 **프롬프트만** 복사하세요.

<details open>
<summary><strong>설치 없이 쓰기 (프롬프트)</strong> — ChatGPT · Gemini · Claude</summary>

설치 없이 ChatGPT·Gemini·Claude에 붙여 넣으려는 학생·블로거용입니다. 아래 블록을 새 대화에 붙인 뒤, 다음 메시지에 원고를 넣습니다. 모델별 변형은 [`prompts/`](prompts/)에 있습니다.

```
당신은 한국어 산문 편집자입니다. 목표는 번역투와 상투적인 문장을 줄여, 사람이 소리 내어 읽어도 자연스러운 글로 다듬는 것입니다.

하지 말 것:
- 뜻을 부풀리거나 새로운 사실을 넣지 않습니다.
- 영어 구조(about, through, in terms of, not only but also)를 직역한 투를 남기지 않습니다.
- ‘결론적으로’, ‘요약하자면’, ‘이 글에서는’, ‘다음과 같은’, ‘다양한 측면’, ‘핵심적인’, ‘라고 할 수 있습니다’로 습관처럼 시작하거나 끝내지 않습니다.
- 대명사 ‘그녀/그들’을 영어처럼 반복하지 않습니다.
- 이중 피동(되어지다), ‘하는 것이 가능하다’, ‘필요성이 있다’, ‘에 있어서’, ‘의 경우’를 쓰지 않습니다.
- AI 탐지기, 점수, 우회, 숨김을 언급하지 않습니다.

할 것:
- 행위자를 주어로 올리고, 명사+하다 남용을 동사로 바꿉니다.
- 한 문장에 정보 하나를 남기고, 수식어는 가장 센 것만 둡니다.
- 고친 이유와 대안을 짧게 한국어로 밝힙니다.

출력 형식:
1) 고친 글
2) 항목 목록: [원문 구절] → [고친 구절] — 이유
3) 손대지 않은 문장과 그 이유
```

- [ChatGPT](prompts/chatgpt.md)
- [Gemini](prompts/gemini.md)
- [Claude](prompts/claude.md)

</details>

<details open>
<summary><strong>웹 데모</strong> — 로컬에서 붙여 넣고 바로 보기</summary>

브라우저에서 글을 붙여 하이라이트를 보려는 사람용입니다. GitHub Pages 주소는 **저장소를 공개한 뒤에** 열립니다. 지금은 404이므로 로컬에서 띄우세요.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run demo
```

브라우저에서 글을 붙이면 하이라이트, 이유, 전후 보기가 같은 규칙 엔진으로 돌아갑니다. 서버로 원고를 보내지 않습니다.

</details>

<details open>
<summary><strong>터미널 CLI</strong> — clone 후 로컬 빌드</summary>

터미널이나 CI에서 파일을 검사하려는 개발자용입니다. Node.js 18.18+. 오늘 동작하는 유일한 CLI 경로입니다.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
npm run kotone -- examples/ai-sounding.txt
# 같은 일:
node packages/cli/dist/bin.js examples/ai-sounding.txt
```

표준입력:

```bash
echo '교육에 있어서 신뢰가 중요하다.' | npm run kotone
npm run kotone -- --json < essay.txt
```

자주 쓰는 옵션:

```bash
npm run kotone -- --json essay.txt
npm run kotone -- --disable KT001,KT002 essay.txt
npm run kotone -- --only KT005 essay.txt
npm run kotone -- --fail-on error essay.txt    # CI: warning은 통과
npm run kotone -- --style formal essay.txt     # 법률·공문·기사: 격식체 규칙을 info로
npm run kotone -- --fix essay.txt              # 안전한 자동 치환만 적용해 본문 출력
npm run kotone -- --list-rules
```

종료 코드: finding이 `--fail-on`(기본 `warning`) 이상이면 `1`, 파일 오류는 `2`.

</details>

<details>
<summary><strong>Claude / Cursor MCP</strong> — 로컬 빌드 바이너리</summary>

Cursor·Claude Desktop에서 초고를 고치려는 사람용입니다. 도구: `lint_korean_text`, `list_korean_rules`. **오늘은 npm 패키지가 없습니다.** clone 후 빌드한 `packages/mcp/dist/bin.js`를 가리키세요.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
```

Claude Desktop (`claude_desktop_config.json`)과 Cursor (`.cursor/mcp.json`). `<ABS>`는 clone한 절대 경로입니다.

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

자세한 설명은 [docs/mcp.md](docs/mcp.md).

</details>

<details>
<summary><strong>배포 후</strong> — 아직 없음, 이름 TBD</summary>

npm에 올린 뒤 `npx`로 쓰려는 사람용입니다. **지금은 아래 명령이 동작하지 않습니다.** 공개 이름은 미정이며, 후보는 `@kotone/cli`와 `@kotone/mcp`입니다. 레지스트리의 다른 패키지 `kotone`(unscoped)과 이 프로젝트는 무관합니다.

```bash
# 배포 후 (아직 없음)
npx -y @kotone/cli essay.txt
npx -y @kotone/mcp
```

CI는 npm에 올리지 않습니다. 절차는 [docs/releasing.md](docs/releasing.md).

</details>

---

## 기능

- **규칙 기반** — 모델 API 없음. 비행기 안에서도 동작합니다.
- **설명 가능** — finding마다 위치, 규칙 id, 한국어 이유, 대안.
- **기여 가능** — 규칙 하나 = JSON 파일 하나. 스키마와 hit/miss 예가 테스트가 됩니다.
- **같은 엔진** — CLI, 웹, MCP가 `@kotone/core`를 공유합니다.
- **CI** — `--json`과 종료 코드. 경고만 무시하려면 `--fail-on error`.

## 정확도 (소규모)

숫자는 `npm run measure -- <folder>` 출력 기준입니다. 길이는 앞뒤 공백을 뺀 글자 수(`text.trim().length`)입니다. AI/사람 분류는 `ai/`·`human/` 하위 폴더를 우선하고, 플랫 폴더면 파일명 접두사 `A`·`H`(예: `A01.txt`, `H03.txt`)를 씁니다. 아래는 커밋 `8b32d43`, 2026-12-09 측정입니다. 코퍼스는 비공개라 **이 저장소에서 재현할 수 없습니다.**

| | |
| --- | --- |
| 규모 | 30편 (AI 18, 사람 12) |
| 기본 · AI | 100자당 3.25건 |
| 기본 · 사람 | 100자당 0.14건 |
| 기본 · 오탐 있는 사람 글 | 2/12 |
| `--style formal` · 사람 | 100자당 0.00건 |
| `--style formal` · 오탐 있는 사람 글 | 0/12 |
| formal info 제외 · AI | 100자당 1.28건 |
| formal info 제외 · 사람 | 100자당 0.00건 |
| 측정 커밋 | `8b32d43` |
| 측정 날짜 | 2026-12-09 |

편 수가 적고, 원문은 비공개이며, 장르가 한쪽으로 치우칩니다. kotone은 문장을 읽기 쉽게 다듬도록 돕는 규칙 린터입니다. 작성자가 사람인지 가리거나 점수를 매기는 도구가 아닙니다. 공개 샘플로 코퍼스를 레포에 넣는 일은 [다음 과제](docs/corpus.md)입니다.

## 규칙 (v0.1)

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

규칙 파일: [`packages/core/rules/`](packages/core/rules/). 스키마: [`schema.json`](packages/core/rules/schema.json).

### 자동 치환 (`--fix`)

웹의 교정 전후와 CLI `--fix`, MCP `fix=true`가 **실제로 고치는** 규칙은 아래뿐입니다. KT005를 KT004보다 먼저 적용하고, 본문이 더 이상 바뀌지 않을 때까지 반복합니다(최대 5회, 넘으면 멈추고 경고). 확신이 없으면 제안만 하고 본문은 그대로 둡니다.

| id | 치환 | 제안만 |
| --- | --- | --- |
| KT004 | 규칙 활용 (`신청하는 것이 가능하다` → `신청할 수 있다`) | ㄷ·ㅂ·ㅅ·르·ㅎ 불규칙, 관형사형 `다른 것이 가능하다` |
| KT005 | `되어지다` → `되다` 활용 | — |

## 한계 (거짓 양성)

규칙 린터는 문맥을 깊게 보지 않습니다.

- 법률·공문·기사에는 `--style formal`(웹 토글·MCP `style`)을 쓰면 KT001·002·014·015·016·018이 **info**로 내려갑니다. 공문 머리(「건과 관련하여」, 「시설의 경우」), 공문 용법(「해당 내용에 변동이 있으면」), 신문 원인(「폭우로 인해」)은 formal에서 표시하지 않습니다. 기본은 일반 모드이며 장르는 자동으로 감지하지 않습니다.
- ‘에 대해’, ‘를 통해’는 구어에서 자연스러울 수 있어 **info**입니다.
- ‘그녀/그들’은 설명·홍보문 맥락만 잡습니다. 반복만으로는 잡지 않으며, 과거 서술 문단(「그녀는 계단을 오르다 말고… 그녀는 주머니 속 열쇠를…」)은 통과합니다.
- 지명·과일 나열(`서울, 부산, 대구`)은 잡지 않고, `~적인`·부사 세 개 나열만 잡습니다.
- ‘임무를 수행하다’는 관용이라 제외했습니다.
- 학술 문체의 ‘-적’은 밀도 규칙(KT007)만 봅니다.

잘못 걸린 문장은 [거짓 양성 이슈](.github/ISSUE_TEMPLATE/false-positive.yml)로 보내 주세요.

## 기여

규칙은 JSON 하나가 PR 하나입니다. [CONTRIBUTING.md](CONTRIBUTING.md)

```bash
cp packages/core/rules/_template.json packages/core/rules/KT033-my-rule.json
# hit/miss 예 채우기
npm run rules:sync
npm test
```

행동 강령: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

## 라이선스

[MIT](LICENSE)

---

kotone은 글을 **더 읽기 쉽게** 만드는 도구입니다. 작성자를 숨기거나 검사 점수를 조작하려는 용도가 아닙니다.
