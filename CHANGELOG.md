# Changelog

이 프로젝트는 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)와 [Semantic Versioning](https://semver.org/)을 따릅니다.

## [Unreleased]

- 테스터 라운드 1 오탐 0·미탐 0 픽스처와 일기·카톡·후기 0건. 규칙 38개 README·GIF·mcp:smoke 맞춤
- `--style formal`(CLI·MCP `style`·웹 토글): 법률·공문·기사에서 KT001·002·014·015·016·018을 info로. 장르 자동 감지 없음
- KT002·008·015·016·018·023 정상 용법 오탐을 줄임 (제보를 통해, 직원의 경우, 해당 내용에, 중요한 것은 ~이 아니라 등)
- KT014는 수동 번역투만 잡고 법령·주무관 근거 명시는 제외
- KT001에서 법령 ‘자에 대하여는’, 명사 ‘접근성에 대한’을 제외
- KT006은 설명문 맥락의 그녀/그들만 잡고 소설 서술은 제외
- KT038 ‘상기한 바와 같이/사료됩니다’ (아래와 같이·패러다임·첫째로·전반적으로는 제외)
- KT020에 솔루션/인사이트 제공, 시너지 창출 추가
- KT013이 부사 셋 나열(더 빠르게, 더 스마트하게, 그리고 더 아름답게)을 잡음
- KT022에 ‘(으)로 간주되어야/간주된다’ 추가
- KT037 한 문단 ‘그것은/이것은’ 2회 이상
- KT028에 ‘살펴보겠습니다/살펴보고자 합니다/알아보겠습니다’ 추가
- KT028에 ‘본 보고서에서는/본고에서는’ 추가 (‘본 연구는’ 제외)
- KT036 ‘주저하지 마시고’ 상투 권유
- KT004가 `가능하지만/하면/하도록`과 ㄷ·ㅂ·ㅅ·르 불규칙 제안을 실제 동사로 표시
- 블로그 데모 AFTER가 중요한 것·콘텐츠·서비스·혁신·지속 주장을 유지
- KT004 카드 제안이 매칭된 동사(추출할 수 있으며 등)를 보여 줌
- KT023에서 자소서형 ‘해당 경험을 통해’를 제외
- 드물게 걸리던 KT006·007·011·013·015·016·018·022·024를 coverage 예시로 확인 (동작함, 삭제 없음)
- KT020에서 경험/가치/정보 제공, KT023에서 뉴스형 ‘해당 구간/시간/지역’을 제외
- KT033 ‘~하는 것은 중요합니다’, KT034 ‘것이다’ 남발, KT035 ‘다양한’+명사 밀도
- KT008에 단독 ‘혁신적인’ , KT013에 ‘-된’ 삼연 형용사 (청결한, 세련된, 그리고 아늑한)

## [0.1.0] — 2026-12-08

### Added

- 규칙 기반 한국어 린터 코어 (`@kotone/core`), JSON 규칙 32개
- CLI (`@kotone/cli`, npm 이름은 TBD. 오늘은 clone 후 `npm run kotone`)
- 정적 웹 데모 (`npm run demo`. GitHub Pages는 저장소 공개 후)
- MCP 서버 `lint_korean_text` / `list_korean_rules` (로컬 `packages/mcp/dist/bin.js`)
- ChatGPT · Gemini · Claude 프롬프트 팩
- Changesets 기반 버전 워크플로 (npm 공개는 수동)

[Unreleased]: https://github.com/sopo9909/kotone/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/sopo9909/kotone/releases/tag/v0.1.0
