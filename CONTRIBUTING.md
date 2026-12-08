# 기여 안내

kotone은 **규칙 데이터**가 제품입니다. 코드보다 JSON 규칙 하나가 더 자주 바뀝니다.

English: [CONTRIBUTING.en.md](CONTRIBUTING.en.md)

## 개발 환경

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm test
npm run lint
npm run build
```

요구: Node.js 18.18 이상 (CI는 18·20·22).

자주 쓰는 명령:

| 명령 | 하는 일 |
| --- | --- |
| `npm test` | 규칙·CLI·MCP·웹 단위 테스트 |
| `npm run lint` | 타입체크 + 레포 금지어 검사 |
| `npm run test:web` | Playwright + axe |
| `npm run mcp:smoke` | 로컬 MCP 도구 스모크 |
| `npm run measure -- <folder>` | 사람/생성 글 100자당 건수 |
| `npm run rules:sync` | `scripts/write-rules.mjs` → JSON·카탈로그 |
| `npm run prompts:sync` | 규칙 JSON → 프롬프트 팩 |
| `npm run new-rule -- --name short-slug` | 다음 KT id JSON 스캐폴드 |

## 규칙 추가 (가장 흔한 PR)

1. 다음 빈 번호를 받습니다.

```bash
npm run new-rule -- --name short-english-slug
```

`packages/core/rules/KT0xx-short-english-slug.json`이 생깁니다. id를 직접 고르면 `--id KT039`.
2. `packages/core/rules/schema.json`을 지킵니다. `examples.hit` ≥ 2, `examples.miss` ≥ 2. **거짓 양성**을 먼저 적습니다. 일상 문장, 고유명사, 비슷한 형태소가 miss에 들어가야 합니다.
3. 대안(`suggestions`)은 다른 규칙에 걸리지 않는 완전한 문장으로 적습니다. 안내 문구(`(삭제)`, `한 번만 쓰기`)는 예외입니다.
4. 카탈로그와 프롬프트를 재생성합니다.

```bash
npm run rules:sync
npm run prompts:sync
npm test
```

5. 사람 글 코퍼스가 있으면 `npm run measure -- <folder>`로 오탐률을 봅니다 (`ai/`·`human/` 또는 `A01.txt`/`H03.txt`). README 숫자는 손으로 고치지 않습니다. 코퍼스가 없으면 한계를 이슈/PR에 적습니다.
6. README 규칙 표와 `CHANGELOG.md` Unreleased에 한 줄을 남깁니다.
7. 커밋 메시지 예: `feat(rules): add KT039 wihan-overuse`.

규칙 파일 하나가 곧 스펙입니다. 엔진(`packages/core/src/matchers.ts`)에 새 matcher 타입이 필요하면 테스트와 schema를 같이 고칩니다.

### 규칙 설계 메모

- 기본은 `regex`. 문장 머리만 보면 `sentence-start`, 횟수가 문제면 `density`.
- 심각도: 분명히 틀린 문법·이중 피동은 `error`, 자주 어색하면 `warning`, 맥락에 따라 괜찮으면 `info`.
- 자동 수정(`fix`)은 기계적으로 안전할 때만. 대부분은 제안 문구로 충분합니다.
- 한국어 형태소를 과하게 자르지 않습니다. 짧고 설명 가능한 패턴이 유지보수에 유리합니다.

## 커밋·PR

- `npm test`와 `npm run lint`가 통과해야 합니다. 웹·MCP를 만졌으면 `npm run test:web`, `npm run mcp:smoke`도.
- 규칙을 바꿨으면 `npm run prompts:sync`가 깨끗한지 CI `--check`가 봅니다.
- 문서·위치 메시지·CLI 출력은 한국어를 기본으로 합니다.
- 커밋 제목은 한 줄, 무엇을 바꿨는지. `feat(rules):` / `fix:` / `docs:` / `test:`.
- PR은 [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md) 체크리스트를 채웁니다. 비밀 값, 토큰, `.env`는 커밋하지 않습니다.
- npm publish, 저장소 public 전환, GitHub Pages 활성화, Actions run 삭제는 이 저장소의 기본 기여 범위가 아닙니다.

## 릴리스

버전은 [Changesets](https://github.com/changesets/changesets)로 올립니다. npm 공개는 **수동 승인**이 있는 워크플로만 사용하며, CI가 패키지를 밀어 올리지 않습니다. 자세한 내용은 [docs/releasing.md](docs/releasing.md)를 봅니다.

## 이슈

- 버그: `.github/ISSUE_TEMPLATE/bug.yml`
- 잘못 걸린 문장(오탐): `.github/ISSUE_TEMPLATE/false-positive.yml` (원문, 규칙 id, 기대값)
- 놓친 문장(미탐): `.github/ISSUE_TEMPLATE/false-negative.yml`
- 새 규칙 제안: `.github/ISSUE_TEMPLATE/new-rule.yml`
- 처음 기여하기 좋은 후보(이슈를 미리 만들지는 않음): [docs/good-first-issues.md](docs/good-first-issues.md)

행동 강령: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). 보안 제보: [SECURITY.md](SECURITY.md).
