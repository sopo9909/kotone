# 처음 기여하기 좋은 후보

이 목록은 **후보**입니다. GitHub 이슈를 미리 만들어 두지 않습니다. 손대고 싶으면 이슈 템플릿으로 연 뒤 PR을 보내 주세요. 라벨 `good first issue`를 붙일지는 유지보수자가 이슈를 받은 뒤에 정합니다.

규칙은 `packages/core/rules/*.json`이 원본입니다. `catalog.ts`와 `write-rules.mjs` 배열을 고치지 마세요. JSON을 채운 뒤 `npm test`로 엔진이 잡는지 확인하고, 웹·프롬프트는 `npm run rules:sync`와 `npm run prompts:sync`입니다. 개발 명령은 [CONTRIBUTING.md](../CONTRIBUTING.md)처럼 **test → build → lint** 순서입니다.

## 규칙 데이터

- 기존 규칙 JSON에 일상 문장 `examples.miss`를 두 개 더 넣기 (구어, 고유명사, 관용). `catalog.ts`는 건드리지 않습니다.
- 법률·공문·기사에서 오탐이 난 구문을 `skipAroundFormal`로 좁히기 (`--style formal`).
- 대안(`suggestions`)이 다른 규칙에 걸리면 JSON 문장만 고쳐 `npm test`의 제안 검사를 통과시키기.
- `npm run new-rule -- --name colophon-widget`으로 받은 JSON의 패턴을 고유 구로 채우기. `함에 있어서`처럼 기존 규칙과 겹치는 패턴은 스캐폴드와 `npm run rules:sync`가 거절합니다. 병리적 입력에서 느린 정규식도 같은 검사에 걸립니다.
- 프롬프트 팩 손글 예시의 **후**가 원문 뜻만 쓰는지 확인하고, 새 고유명사·숫자를 넣지 않기.

## 문서

- 규칙 이유(`reason`)를 더 짧은 한국어로 다듬기 (JSON `reason` 필드).
- [CONTRIBUTING.en.md](../CONTRIBUTING.en.md)와 README.en 표현을 맞추기.
- Windows에서 MCP JSON 경로를 따라 하는 짧은 절을 [docs/mcp.md](mcp.md)에 보강.

## 도구

- 스캐폴드 JSON의 설명·hit/miss를 실제 구문에 맞게 채운 뒤, 카탈로그를 손대지 않고 `npm test`가 그 규칙을 도는지 확인.
- 공개해도 되는 짧은 사람 글 샘플이 생기면 [docs/corpus.md](corpus.md) 절차로 `npm run measure` 표를 갱신 (무단 전재 금지).

## 웹 데모

- 스크린 리더로 **프롬프트 복사**·**이유 없이 고친 글만** 스위치 안내 문구를 더 분명하게.
- 360px에서 툴바가 두 줄을 넘지 않게 여백만 다듬기 (동작 변경 없이).

이슈를 열 때 원문·규칙 id·기대값·버전·모드(default/formal)를 템플릿에 적으면 리뷰가 빨라집니다.
