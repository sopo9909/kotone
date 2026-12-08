# Changelog

이 프로젝트는 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)와 [Semantic Versioning](https://semver.org/)을 따릅니다.

## [Unreleased]

- 프롬프트 팩 예시는 원문에 있는 내용만. 대명사는 이름·맥락으로, 정보가 사라지면 유지. 고친 표현이 다른 규칙에 걸리지 않게. ‘이유 없이 고친 글만’ 스위치
- 규칙 대안을 린터에 돌려 다른 규칙에 걸리는 제안을 검사. 금지어에 검사기 제품 이름과 영어 탐지 도구 표현(코드 식별자는 허용)
- 기여 가이드(한·영), `npm run new-rule`, 이슈/PR 템플릿, 행동 강령, 보안(GitHub private reporting), [docs/good-first-issues.md](docs/good-first-issues.md)

- 웹 데모 다크 모드를 `localStorage`에 저장. 저장값이 없을 때만 `prefers-color-scheme`. head 인라인 스크립트로 첫 페인트 깜빡임 방지
- `apply_fixes return=diff`는 긴 줄을 문장 단위로 쪼개고, diff가 본문보다 크면 text로 돌리며 `returned`에 실제 형식을 표시
- 무료 프롬프트 팩(`prompts/`, 기본·격식체·블로그·이유 표·최소 수정). 규칙 JSON에서 본문 일부를 생성하는 `scripts/generate-prompts.mjs`와 CI `--check`. 웹 데모 **프롬프트 복사**
- 레포 전체에서 금지 문구 목록(`scripts/banned-phrases.mjs`)을 CI가 검사
- `--help` 첫 예시는 `node packages/cli/dist/bin.js examples/readme.txt`. README 선택 `cd packages/cli && npm link` 후 `kotone` 명령을 CI가 검증
- 규칙 id는 대소문자 무시 (`kt004`=`KT004`). `--disable`·rc·`explain_rule`
- CLI `--fix`와 MCP `apply_fixes`가 원본 끝 개행을 같게 보존
- `apply_fixes`에 `return: text|diff`(기본 text). 긴 문서는 diff(줄 번호·전후만). 긴 한 줄은 문장 단위로 쪼개고, 그래도 크면 text 폴백·`returned`
- 웹 데모: 360px~데스크톱, 44px 터치, 키보드·포커스·aria-live, 심각도 텍스트+도형, 다크 모드, reduced-motion, IME compositionend, 디바운스, 서버 미전송 안내, 격식체·고침 적용·복사. Playwright+axe CI. Pages 워크플로는 비활성
- 깨진 `.kotonerc.json`은 경로·줄·열 한국어 오류와 종료 2. 없는 규칙 id(`--disable`·rc)는 비슷한 id 제안과 종료 2. 알 수 없는 rc 키는 경고
- `--format json` 오류는 stdout에 `{"error":{"code","message"}}` (종료 2). `json-report.schema.json` oneOf
- JSON `column`은 유니코드 코드포인트(1부터). 에디터용 `columnUtf16`/`endColumnUtf16`. 이모지 테스트
- `--help` 예시는 레포의 `examples/readme.txt`
- MCP: `apply_fixes`·`explain_rule` 추가(기존 도구 이름 유지). `summary` 건수·심각도. 빈 입력은 `isError`와 한국어 이유. 프롬프트 `kotone으로 다듬기`. README 대화 예시는 `examples/mcp-session.json`과 테스트가 비교
- README 전후 표 제목은 사람이 제안을 반영한 예. 아래에 실제 `--fix` 출력
- KT034는 같은 문장 틀 반복을 info 1건으로 묶음
- 정확도 표 기본·AI 3.24. 길이는 `text.trim().length`(UTF-16 코드 유닛)
- `--help`에 `node packages/cli/dist/bin.js examples/readme.txt`. Windows MCP JSON 예시
- CLI: 글로브·디렉터리·섞인 없는 파일 종료 코드 2, `--dry-run`, `--format json`, `.kotonerc.json`, `<!-- kotone-disable-next-line -->`
- 마크다운 코드·URL·인용문 제외. BOM·CRLF·이모지 열 위치
- README 첫 화면: 한 줄 설명, CLI 전후 1개, 설치 한 줄. 목차와 30초 시작(프롬프트/CLI/웹/MCP)
- 설치는 오늘(clone·빌드·`node packages/cli/dist/bin.js`)과 배포 후 `npx`를 구분. Node 18/20/22에서 README 명령을 돌리는 CI
- CLI 초보자 오류(파일 없음·빈 입력·인코딩·잘못된 옵션)를 한국어와 종료 코드 2로
- MCP JSON(`examples/mcp.json`)을 mcp:smoke가 실제 경로로 확인
- KT006 설명 없는 「그녀는」 반복 미탐을 한계에 적음. KT011·KT034 오탐/미탐 테스트
- README 정확도 표는 `8b32d43` trim 길이 측정. `scripts/measure.mjs`는 `ai/`·`human/` 또는 `A`/`H` 접두사, 기본·formal·info 제외 행
- README 정확도 표에 측정 커밋·날짜. `scripts/measure.mjs`가 폴더에서 표를 생성 (코퍼스 비공개, 레포 재현 불가)
- formal에서 공문 용법 ‘해당 내용에 변동이 있으면’은 KT023을 표시하지 않음
- `--fix`는 안정될 때까지 반복(최대 5회). KT005를 KT004보다 먼저. 웹·MCP 공유. `fix(fix(x))==fix(x)`
- KT006은 소설 반복을 잡지 않음. 설명 신호가 있는 문단의 그녀는/그는 반복만 info
- README 소규모 정확도 표(비공개 30편)와 공개 코퍼스 다음 과제(`docs/corpus.md`)
- `--fix`는 KT004(규칙 활용)·KT005만 자동 치환. 불규칙은 제안만. 골든 테스트
- KT001 ‘일자리에 대한’ 미탐 수정(접근성에 대한은 유지), KT023 ‘해당 내용’
- formal 모드에서 공문 머리(건과 관련하여, 시설의 경우)와 신문 원인(폭우로 인해)은 표시하지 않음
- KT006이 한 문단 ‘그녀는/그는’ 2회 이상을 번역문으로 잡고, 소설 1회는 통과
- KT014가 ‘에 의해 마련된/미뤄지는’류 수동 어미를 잡고, 법령·주무관 예외는 유지
- KT004 르 불규칙(다르다 등) 활용표와 관형사형 ‘다른 것이 가능하다’. ㄷ·ㅂ·ㅅ·르·ㅎ·으 탈락·ㄹ 탈락 제안 표 테스트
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

v0.1 범위: 로컬 clone으로 쓰는 규칙 기반 한국어 린터. CLI·정적 웹 데모·MCP, 규칙 38개, 무료 프롬프트 팩. **npm 공개와 GitHub Pages는 이 버전에 없습니다.** Unreleased 위 항목은 라운드 1–8에서 쌓인 0.1 계열 변경입니다.

### Added

- 규칙 기반 한국어 린터 코어 (`@kotone/core`), JSON 규칙 32개(이후 38)
- CLI (`@kotone/cli`, npm 이름은 TBD. 오늘은 clone 후 `npm run kotone`)
- 정적 웹 데모 (`npm run demo`. GitHub Pages는 저장소 공개 후)
- MCP 서버 `lint_korean_text` / `list_korean_rules` (로컬 `packages/mcp/dist/bin.js`)
- ChatGPT · Gemini · Claude 프롬프트 팩
- Changesets 기반 버전 워크플로 (npm 공개는 수동)

[Unreleased]: https://github.com/sopo9909/kotone/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/sopo9909/kotone/releases/tag/v0.1.0
