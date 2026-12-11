# Changelog

이 프로젝트는 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)와 [Semantic Versioning](https://semver.org/)을 따릅니다.

## [Unreleased]

## [0.2.0] — 2026-12-11

소스 버전 `0.2.0`. npm 배포와 태그 `v0.2.0`은 호영님이 합니다. registry latest는 당분간 `0.1.0`입니다.

### Added

- 규칙 12개 추가(KT039부터 KT050). 카탈로그 50개. 각 규칙에 이유·대안·hit/miss(오탐 줄이려 miss를 넉넉히)
- CLI `--fix --dry-run`은 바뀐 구간의 diff만 표준출력
- README 한·영에 GitHub Actions·pre-commit 워크플로 예
- `<!-- kotone-disable -->` / `<!-- kotone-enable -->` 구간 무시 (선택 규칙 id). CI가 README Action 예(`--fail-on error README.md "docs/**/*.md"`) 종료 0을 검사 (#18)
- 웹 데모 자동 교정 결과와 복사 버튼. 320/375/435px 레이아웃 검사

### Changed

- `--fix`는 대안이 하나이고 안전한 규칙만 적용 (KT004·KT005 활용, KT039 `로부터의`→`의`, KT044 `위치하고 있`→`있`)
- 패키지 버전 0.2.0 (`kotone-core` / `kotone-cli` / `kotone-mcp` / `kotone-web`)

### Fixed

- 웹 데모 하이라이트에서 겹치는 규칙(자소서 샘플 KT014 `에 의해 계획이 되어`와 KT005 `되어졌`)이 원문 `되어`를 두 번 그리던 문제. 좁은 폭에서 ‘되어 되어졌고’처럼 보이던 표시를 원문 한 번으로 맞춤 (#16)
- README 규칙 표의 예시 문구가 `--fail-on error`를 깨던 문제 (#18)
- KT039: 거리·방향 등 자연스러운 ‘로부터의’는 제외. `서울로부터의 거리`는 자동 수정도 하지 않음 (#19)
- KT047·KT049: 한 글에서 두 번 이상일 때만 표시. `무엇보다도 중요한`, `다시 말해서` 한 번은 통과 (#19)

## [0.1.0] — 2026-12-09

npm `kotone-core` / `kotone-mcp` / `kotone-cli` 0.1.0과 GitHub Pages [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). 태그 `v0.1.0`과 GitHub Release는 호영님이 만듭니다.

v0.1 범위: 규칙 기반 한국어 린터. CLI·정적 웹 데모·MCP, 규칙 38개, 무료 프롬프트 팩.

### Added

- 규칙 기반 한국어 린터 코어 (`kotone-core`), JSON 규칙 32개(이후 38)
- CLI (`kotone-cli`, bin `kotone`)
- 정적 웹 데모 (`npm run demo`. GitHub Pages: [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/))
- MCP 서버 `lint_korean_text` / `list_korean_rules`
- ChatGPT · Gemini · Claude 프롬프트 팩
- Changesets 기반 버전 워크플로 (npm 공개는 수동)
- GitHub Pages 웹 데모 [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/) (`KOTONE_BASE=/kotone/`, `workflow_dispatch`와 `master`의 `apps/web`·`packages/core` push)
- v0.1 릴리스 전 확인 목록(`docs/release-checklist.md`). 각 항목은 호영님 확인 후. `npm view` 조회만 (`kotone` unscoped는 다른 패키지, `kotone-cli`·`core`·`mcp`는 404). npm pack tarball을 임시 디렉터리에 설치해 `npx`처럼 실행하는 CI(배포 없음). gitleaks 히스토리 스캔, README·docs 로컬 링크·MIT LICENSE 복사 검사
- CLI 중첩 글로브 `**`. `rules:sync`는 overlap·ReDoS·카탈로그 오류를 모아 한 번에 보고
- CI 성능 검사에 1MB와 4배 크기에서 시간 ≤8배 (64KB→256KB, 256KB→1MB)

### Changed

- npm 패키지 이름을 `kotone-core` / `kotone-cli`(bin `kotone`) / `kotone-mcp`로 바꿈. `@kotone` 스코프는 npm 조직 kotone이 다른 사람 소유라 쓰지 않음. `kotone-web`은 private
- 제외 구간을 병합·이분 탐색해 1MB→10MB lint가 선형에 가깝게. findings 바이트는 동일. `--fix` 이후 패스는 수정 가능한 규칙만 다시 돌림
- pack 문서의 실행 예는 tarball 설치 후 `npx --no -- kotone`. 경고 문맥의 unscoped npx 명령을 문장으로 바꿈. README 글로브는 `examples/**/*.txt`
- 한도 단위를 문서에 명시: CLI `--max-file-size`는 바이트, MCP는 UTF-16 코드 유닛(`String.length`, 코드포인트 아님) (한·영)

### Added (라운드 9, #11)

- `npm run bench`(1KB–10MB 한국어 코퍼스)와 CI 짧은 성능 회귀. ReDoS 시간 상한. CLI `--max-file-size`/`--max-files`, MCP 입력 한도·findings `limit`/`offset`(초과 시 `isError`). 웹 데모 긴 글(100KB) 디바운스·Worker (#11)
- README 뱃지 `rules-N`과 `KT001–KT0xx` 범위를 규칙 JSON에서 생성. 규칙 겹침 검사를 `rules:sync`와 테스트에서 실행. CONTRIBUTING 규칙 추가 블록에 `mcp:smoke`, 한·영 bash 명령 목록 동일 검사 (#11)
- 기여 가이드(한·영), `npm run new-rule`, 이슈/PR 템플릿, 행동 강령, 보안(GitHub private reporting), [docs/good-first-issues.md](docs/good-first-issues.md) (#10)
- JSON 규칙이 엔진 원본. `catalog.ts`·프롬프트는 JSON에서 생성. CONTRIBUTING 명령을 그대로 도는 CI (#10)
- 무료 프롬프트 팩(`prompts/`, 기본·격식체·블로그·이유 표·최소 수정). 규칙 JSON에서 본문 일부를 생성하는 `scripts/generate-prompts.mjs`와 CI `--check`. 웹 데모 **프롬프트 복사**. ‘이유 없이 고친 글만’ 스위치 (#9, #10)
- 레포 전체에서 금지 문구 목록(`scripts/banned-phrases.mjs`)을 CI가 검사. 검사기 제품 이름은 탐지 문맥만 (#9, #10)
- 웹 데모: 360px~데스크톱, 44px 터치, 키보드·포커스·aria-live, 심각도 텍스트+도형, 다크 모드, reduced-motion, IME compositionend, 디바운스, 서버 미전송 안내, 격식체·고침 적용·복사. Playwright+axe CI. Pages 워크플로는 비활성 (#8)
- MCP: `apply_fixes`·`explain_rule`(기존 도구 이름 유지). `summary` 건수·심각도. 빈 입력은 `isError`와 한국어 이유. 프롬프트 `kotone으로 다듬기`. README 대화 예시는 `examples/mcp-session.json` (#7)
- `apply_fixes`에 `return: text|diff`(기본 text). 긴 문서는 diff(줄 번호·전후만) (#7, #8)
- CLI: 글로브·디렉터리·섞인 없는 파일 종료 코드 2, `--dry-run`, `--format json`, `.kotonerc.json`, `<!-- kotone-disable-next-line -->` (#6)
- 설치는 오늘(clone·빌드·`node packages/cli/dist/bin.js`)과 배포 후 `npx`를 구분. Node 18/20/22에서 README 명령을 돌리는 CI (#5)
- `--style formal`(CLI·MCP `style`·웹 토글): 법률·공문·기사에서 KT001·002·014·015·016·018을 info로. 장르 자동 감지 없음 (#3)
- README 소규모 정확도 표(비공개 30편)와 공개 코퍼스 다음 과제(`docs/corpus.md`). `scripts/measure.mjs` (#2, #4)
- `--fix`는 KT004(규칙 활용)·KT005만 자동 치환. 불규칙은 제안만. 골든 테스트 (#4)
- KT033 ‘~하는 것은 중요합니다’, KT034 ‘것이다’ 남발, KT035 ‘다양한’+명사 밀도 (#2)
- KT036 ‘주저하지 마시고’, KT037 한 문단 ‘그것은/이것은’ 2회, KT038 ‘상기한 바와 같이/사료됩니다’ (#3)
- 코어·CLI·정적 웹·MCP·프롬프트 팩·Changesets (#1)

### Changed

- lint 위치를 한 번 스캔으로 계산하고 규칙 JSON·정규식을 캐시. 결과는 `spanToLocation`과 바이트 단위로 같음
- 규칙 원본을 JSON으로 통일. `rules:sync`는 JSON→`catalog.ts`. 규칙 개수는 JSON 파일 수. CONTRIBUTING은 build 후 lint (#10)
- 프롬프트 팩 예시는 원문에 있는 내용만. 대명사는 이름·맥락으로, 정보가 사라지면 유지. 고친 표현이 다른 규칙에 걸리지 않게 (#10)
- 웹 데모 다크 모드를 `localStorage`에 저장. 저장값이 없을 때만 `prefers-color-scheme`. head 인라인 스크립트로 첫 페인트 깜빡임 방지 (#9)
- `apply_fixes return=diff`는 긴 줄을 문장 단위로 쪼개고, diff가 본문보다 크면 text로 돌리며 `returned`에 실제 형식을 표시 (#9)
- `--help` 첫 예시는 `node packages/cli/dist/bin.js examples/readme.txt`. README 선택 `cd packages/cli && npm link` 후 `kotone` 명령을 CI가 검증 (#6, #9)
- 규칙 id는 대소문자 무시 (`kt004`=`KT004`). `--disable`·rc·`explain_rule` (#8)
- CLI `--fix`와 MCP `apply_fixes`가 원본 끝 개행을 같게 보존 (#8)
- JSON `column`은 유니코드 코드포인트(1부터). 에디터용 `columnUtf16`/`endColumnUtf16` (#6)
- `--format json` 오류는 stdout에 `{"error":{"code","message"}}` (종료 2). `json-report.schema.json` oneOf (#6)
- README 첫 화면: 한 줄 설명, CLI 전후 1개, 설치 한 줄. 목차와 30초 시작(프롬프트/CLI/웹/MCP) (#5)
- README 전후 표 제목은 사람이 제안을 반영한 예. 아래에 실제 `--fix` 출력 (#7)
- `--fix`는 안정될 때까지 반복(최대 5회). KT005를 KT004보다 먼저. 웹·MCP 공유. `fix(fix(x))==fix(x)` (#4)
- 정확도 표는 `text.trim().length`(UTF-16 코드 유닛). `ai/`·`human/` 또는 `A`/`H` 접두사 (#4)
- KT034는 같은 문장 틀 반복을 info 1건으로 묶음 (#7)

### Fixed

- 스캐폴드 JSON만으로 엔진에 규칙이 들어가게. 대안 self-check가 JSON을 보도록. 패턴 겹침(「함에 있어서」=KT003) 거절 (#10)
- 규칙 대안을 린터에 돌려 다른 규칙에 걸리는 제안을 검사 (#10)
- 깨진 `.kotonerc.json`은 경로·줄·열 한국어 오류와 종료 2. 없는 규칙 id는 비슷한 id 제안과 종료 2. 알 수 없는 rc 키는 경고 (#6)
- 마크다운 코드·URL·인용문 제외. BOM·CRLF·이모지 열 위치 (#6)
- CLI 초보자 오류(파일 없음·빈 입력·인코딩·잘못된 옵션)를 한국어와 종료 코드 2로 (#5)
- MCP JSON(`examples/mcp.json`)을 mcp:smoke가 실제 경로로 확인 (#5)
- KT006 설명 없는 「그녀는」 반복 미탐을 한계에 적음. KT011·KT034 오탐/미탐 테스트 (#5)
- formal에서 공문 용법 ‘해당 내용에 변동이 있으면’은 KT023을 표시하지 않음 (#4)
- KT006은 소설 반복을 잡지 않음. 설명 신호가 있는 문단의 그녀는/그는 반복만 info (#3, #4)
- KT001 ‘일자리에 대한’ 미탐 수정(접근성에 대한은 유지), 법령 ‘자에 대하여는’ 제외 (#3, #4)
- KT014가 ‘에 의해 마련된/미뤄지는’류 수동 어미를 잡고, 법령·주무관 예외는 유지 (#3, #4)
- formal 모드에서 공문 머리(건과 관련하여, 시설의 경우)와 신문 원인(폭우로 인해)은 표시하지 않음 (#3, #4)
- KT004 르 불규칙 활용표와 `가능하지만/하면/하도록`. 카드 제안이 매칭된 동사를 보여 줌 (#2, #3, #4)
- 테스터 라운드 1 오탐 0·미탐 0 픽스처와 일기·카톡·후기 0건 (#3)
- KT002·008·015·016·018·023 정상 용법 오탐을 줄임 (제보를 통해, 직원의 경우, 해당 내용에, 중요한 것은 ~이 아니라, 해당 경험/구간) (#2, #3)
- KT020에서 경험/가치/정보 제공 제외, 솔루션/인사이트 제공·시너지 창출 추가 (#2, #3)
- KT022에 ‘(으)로 간주되어야/간주된다’, KT028에 살펴보겠습니다/본 보고서에서는 (#3)
- KT013이 부사 셋 나열과 ‘-된’ 삼연 형용사를 잡음. 지명 나열은 제외 (#2, #3)
- KT008에 단독 ‘혁신적인’. 블로그 데모 AFTER가 중요한 것·콘텐츠·서비스·혁신·지속 주장을 유지 (#2)
- 드물게 걸리던 KT006·007·011·013·015·016·018·022·024를 coverage 예시로 확인 (#2)

[unreleased]: https://github.com/sopo9909/kotone/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/sopo9909/kotone/releases/tag/v0.2.0
[0.1.0]: https://github.com/sopo9909/kotone/releases/tag/v0.1.0
