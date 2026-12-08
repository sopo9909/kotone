# 기여 안내

kotone은 **규칙 데이터**가 제품입니다. 코드보다 JSON 규칙 하나가 더 자주 바뀝니다.

## 개발 환경

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm test
npm run build
```

요구: Node.js 18.18 이상.

## 규칙 추가 (가장 흔한 PR)

1. `packages/core/rules/_template.json`을 복사해 `packages/core/rules/KT0xx-short-name.json`으로 저장합니다. id는 다음 빈 번호입니다.
2. `packages/core/rules/schema.json`을 지킵니다. `examples.hit` ≥ 2, `examples.miss` ≥ 2.
3. **거짓 양성**을 먼저 적습니다. 일상 문장, 고유명사, 비슷한 형태소가 miss에 들어가야 합니다.
4. 카탈로그를 재생성합니다.

```bash
npm run rules:sync
npm test
```

5. README 규칙 표와 `CHANGELOG.md` Unreleased에 한 줄을 남깁니다. 정확도 숫자는 손으로 고치지 않고, 코퍼스가 있을 때 `npm run measure -- <folder>`로 표를 생성합니다 (`ai/`·`human/` 또는 `A01.txt`/`H03.txt`).
6. 커밋 메시지 예: `feat(rules): add KT033 wihan-overuse`.

규칙 파일 하나가 곧 스펙입니다. 엔진(`packages/core/src/matchers.ts`)에 새 matcher 타입이 필요하면 테스트와 schema를 같이 고칩니다.

### 규칙 설계 메모

- 기본은 `regex`. 문장 머리만 보면 `sentence-start`, 횟수가 문제면 `density`.
- 심각도: 분명히 틀린 문법·이중 피동은 `error`, 자주 어색하면 `warning`, 맥락에 따라 괜찮으면 `info`.
- 자동 수정(`fix`)은 기계적으로 안전할 때만. 대부분은 제안 문구로 충분합니다.
- 한국어 형태소를 과하게 자르지 않습니다. 짧고 설명 가능한 패턴이 유지보수에 유리합니다.

## PR 체크

- `npm test`와 `npm run lint`가 통과해야 합니다.
- 새 규칙은 hit/miss 테스트가 카탈로그 스위트에 자동으로 붙습니다.
- 문서·위치 메시지·CLI 출력은 한국어를 기본으로 합니다.
- 규칙 끄기: `--disable KT0xx`, 작업 폴더 `.kotonerc.json`, 또는 `<!-- kotone-disable-next-line -->`. JSON 출력 키는 `packages/core/json-report.schema.json`을 유지합니다.
- 비밀 값, 토큰, `.env`는 커밋하지 않습니다.

## 릴리스

버전은 [Changesets](https://github.com/changesets/changesets)로 올립니다. npm 공개는 **수동 승인**이 있는 워크플로만 사용하며, CI가 패키지를 밀어 올리지 않습니다. 자세한 내용은 [docs/releasing.md](docs/releasing.md)를 봅니다.

## 이슈

- 버그: `.github/ISSUE_TEMPLATE/bug.yml`
- 잘못 걸린 문장: `.github/ISSUE_TEMPLATE/false-positive.yml` (원문 전체를 붙여 주세요)
- 새 규칙 제안: `.github/ISSUE_TEMPLATE/new-rule.yml`
