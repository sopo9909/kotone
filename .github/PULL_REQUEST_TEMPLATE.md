## 요약

<!-- 무엇을 바꾸었는지 한 단락 -->

## 종류

- [ ] 규칙 추가/수정
- [ ] 엔진·CLI·MCP
- [ ] 웹 데모
- [ ] 프롬프트 팩
- [ ] 문서

## 확인

- [ ] `npm test` 통과
- [ ] `npm run build` 후 `npm run lint` 통과
- [ ] 규칙 원본은 JSON (`catalog.ts` 손편집 없음)
- [ ] 웹을 만졌으면 `npm run test:web` (Playwright·axe)
- [ ] MCP를 만졌으면 `npm run mcp:smoke`
- [ ] 새 규칙이면 `examples.hit` / `examples.miss` 각 2개 이상, 대안이 다른 규칙에 걸리지 않음
- [ ] 규칙을 바꿨으면 `npm run rules:sync`와 `npm run prompts:sync`
- [ ] 사람 글 코퍼스가 있으면 `npm run measure -- <folder>`로 오탐률 확인 (없으면 한계를 적음)
- [ ] README 규칙 표·CHANGELOG를 필요하면 갱신
- [ ] 비밀 값 없음
- [ ] npm publish / 저장소 public / Pages 활성화 / Actions run 삭제 없음

## 거짓 양성

<!-- 이 변경이 일상 문장을 새로 잡을 위험이 있으면 적어 주세요 -->
