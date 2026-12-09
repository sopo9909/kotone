# v0.1 릴리스 전 확인 목록

npm publish·태그/릴리스 생성은 **이 문서만으로는 하지 않습니다.** 레포 public·Pages 활성화·실패 run 정리는 2026-12-09에 호영님 승인으로 끝났습니다.

조회일: 2026-12-09. `npm view`는 조회만 했고 publish 하지 않았습니다.

## npm 이름 (`npm view` 조회만)

npm 조직 `kotone`은 이미 다른 사람이 쓰고 있어 `@kotone` 스코프는 쓰지 않습니다. 호영님 결정: 스코프 없는 `kotone-core` / `kotone-cli` / `kotone-mcp`.

| 이름 | registry | 비고 |
| --- | --- | --- |
| `kotone` | **사용 중** — `kotone@1.3.0`, 설명 “Transform file to UTF-8 by Rust” | **배포에 쓰지 말 것.** bin 이름 `kotone`은 `kotone-cli`가 제공합니다. |
| `kotone-core` | 없음 (E404, 2026-12-09) | 배포 이름. |
| `kotone-cli` | 없음 (E404, 2026-12-09) | 배포 이름. bin은 `kotone`. |
| `kotone-mcp` | 없음 (E404, 2026-12-09) | 배포 이름. bin은 `kotone-mcp`. |
| `kotone-web` | 배포 안 함 | `private: true`. 웹 데모는 GitHub Pages. |
| `@kotone/*` | 사용 불가 | npm 조직 kotone은 다른 사람 소유. |

## 호영님 확인 후

- [x] **레포 public 전환** — 완료 2026-12-09 (호영님 승인).
- [x] **예전 Pages 실패 run 정리** — 완료 2026-12-09. 실패 run 7개 삭제.
- [x] **Pages 활성화** — 완료 2026-12-09. Settings `build_type=workflow`, [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). 워크플로 이름은 GitHub Pages, `if: false` 없음, `push`(master · `apps/web`·`packages/core`)와 `workflow_dispatch`. 첫 배포는 머지 후 Actions에서 Run workflow.
- [ ] **npm 이름 확인·배포** — 호영님 확인 후. 이름은 확정(`kotone-core` → `kotone-mcp` → `kotone-cli`). `npm publish --access public --workspace kotone-core` 순. 2FA. CI는 publish 하지 않음. 배포 후 README **배포 후** 절의 404 경고만 지운다.
- [ ] **태그·릴리스 노트** — 호영님 확인 후. Changesets Version Packages PR 머지 또는 수동 `v0.1.0` 태그와 GitHub Release. 에이전트는 태그를 만들지 않음.
- [ ] **CHANGELOG `[0.1.0]` 비교 링크** — 호영님 확인 후. Keep a Changelog 하단 ` [0.1.0]: https://github.com/sopo9909/kotone/releases/tag/v0.1.0 ` (또는 첫 태그..두 번째 태그). 지금은 “비교 링크는 첫 릴리스 태그를 달 때 추가합니다.”
- [ ] **데모 GIF** — 호영님 확인 후. README 첫 화면은 전후 표가 있고 GIF는 아직 없음. 짧은 CLI/웹 GIF를 `assets/`에 둘지 결정.
- [ ] **tarball LICENSE·키워드** — 호영님 확인 후. 패키지 `files`에 LICENSE를 넣었고 CI `pack-install`이 로컬 설치를 검사함. 배포 직전 `npm pack --dry-run`을 한 번 더 본다.

## 배포 후 README에서 바꿀 줄

오늘은 clone + 빌드가 맞습니다. npm에 올린 **뒤에만**:

1. README·README.en 첫 화면 설치 한 줄 (`git clone … node packages/cli/dist/bin.js …`)을 배포된 `npx -y kotone-cli`로 바꿀지 결정 (호영님 확인 후).
2. **배포 후 (아직 없음)** 절의 404 경고를 지우고 실제 명령을 살린다 (호영님 확인 후).
3. `packages/cli/README.md` · `packages/mcp/README.md` · [releasing.md](releasing.md)의 “지금은 올리지 않았다” 문구 (호영님 확인 후).
4. MCP 설정 예시의 로컬 `packages/mcp/dist/bin.js`를 `npx -y kotone-mcp`로 (호영님 확인 후).

## 이 저장소에서 이미 돌아가는 검사

- `npm run pack:check` — `npm pack --dry-run` + 임시 디렉터리에 tarball 설치 후 `npx --no -- kotone` (registry publish 없음)
- `npm run links` — README·docs 로컬 링크, 패키지 LICENSE=MIT
- CI `gitleaks` — git 히스토리 비밀값 스캔
- CI README install — clone 경로와 같은 명령, `--fix`·`--json`·프롬프트·MCP JSON·웹 dist
