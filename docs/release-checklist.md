# v0.1 릴리스 전 확인 목록

실제 public 전환·npm publish·Pages 활성화·Actions run 삭제·태그/릴리스 생성은 **이 문서만으로는 하지 않습니다.** 각 항목은 호영님이 확인한 뒤에만 진행합니다.

조회일: 2026-12-08. `npm view`는 조회만 했고 publish 하지 않았습니다.

## npm 이름 (`npm view` 조회만)

| 이름 | registry | 비고 |
| --- | --- | --- |
| `kotone` | **사용 중** — `kotone@1.3.0`, 설명 “Transform file to UTF-8 by Rust” | npm의 unscoped 패키지 kotone(1.3.0)은 다른 프로젝트입니다. **배포에 쓰지 말 것.** |
| `@kotone/cli` | 없음 (E404) | 후보. 패키지 이름은 비어 있음. |
| `@kotone/core` | 없음 (E404) | 후보. |
| `@kotone/mcp` | 없음 (E404) | 후보. |
| `@kotone/web` | 없음 (E404) | 웹은 `private: true`. 배포 대상 아님. |

`@kotone` 스코프 **조직/사용자 소유권**은 registry 404만으로 확보된 것이 아닙니다. 호영님 확인 후 npm 조직 생성·권한·2FA를 점검하세요.

## 호영님 확인 후

- [ ] **레포 public 전환** — 호영님 확인 후. Settings → Change repository visibility. private Pages/비용 부작용이 있을 수 있음. 이 PR/CI는 전환하지 않음.
- [ ] **예전 Pages 실패 run 정리** — 호영님 확인 후. GitHub Actions에서 Pages 관련 실패 run을 사람이 검토·삭제. 에이전트는 Actions run을 지우지 않음.
- [ ] **Pages 활성화** — 호영님 확인 후. [docs/pages.md](pages.md): Settings → Pages 소스를 GitHub Actions로, `pages.yml`의 `if: false` 제거. 저장소가 public인지 먼저 확인.
- [ ] **npm 이름 확인·배포** — 호영님 확인 후. 위 표대로 `kotone`(unscoped)는 쓰지 않음. `@kotone/core` → `@kotone/mcp` → `@kotone/cli` 순으로 `npm publish --access public --workspace …`. 2FA. CI는 publish 하지 않음. 배포 후 README **배포 후** 절과 아래 “바꿀 줄”을 갱신.
- [ ] **태그·릴리스 노트** — 호영님 확인 후. Changesets Version Packages PR 머지 또는 수동 `v0.1.0` 태그와 GitHub Release. 에이전트는 태그를 만들지 않음.
- [ ] **CHANGELOG `[0.1.0]` 비교 링크** — 호영님 확인 후. Keep a Changelog 하단 ` [0.1.0]: https://github.com/sopo9909/kotone/releases/tag/v0.1.0 ` (또는 첫 태그..두 번째 태그). 지금은 “비교 링크는 첫 릴리스 태그를 달 때 추가합니다.”
- [ ] **데모 GIF** — 호영님 확인 후. README 첫 화면은 전후 표가 있고 GIF는 아직 없음. 짧은 CLI/웹 GIF를 `assets/`에 둘지 결정.
- [ ] **tarball LICENSE·키워드** — 호영님 확인 후. 패키지 `files`에 LICENSE를 넣었고 CI `pack-install`이 로컬 설치를 검사함. 배포 직전 `npm pack --dry-run`을 한 번 더 본다.

## 배포 후 README에서 바꿀 줄

오늘은 clone + 빌드가 맞습니다. npm에 올린 **뒤에만**:

1. README·README.en 첫 화면 설치 한 줄 (`git clone … node packages/cli/dist/bin.js …`)을 배포된 `npx -y @kotone/cli`로 바꿀지 결정 (호영님 확인 후).
2. **배포 후 (아직 없음)** 절의 404 경고를 지우고 실제 명령을 살린다 (호영님 확인 후).
3. `packages/cli/README.md` · `packages/mcp/README.md` · [releasing.md](releasing.md)의 “지금은 올리지 않았다” 문구 (호영님 확인 후).
4. MCP 설정 예시의 로컬 `packages/mcp/dist/bin.js`를 `npx -y @kotone/mcp`로 (호영님 확인 후).

## 이 저장소에서 이미 돌아가는 검사

- `npm run pack:check` — `npm pack --dry-run` + 임시 디렉터리에 tarball 설치 후 `npx --no -- kotone` (registry publish 없음)
- `npm run links` — README·docs 로컬 링크, 패키지 LICENSE=MIT
- CI `gitleaks` — git 히스토리 비밀값 스캔
- CI README install — clone 경로와 같은 명령, `--fix`·`--json`·프롬프트·MCP JSON·웹 dist
