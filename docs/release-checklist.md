# v0.1 릴리스 전 확인 목록

태그/릴리스 생성은 **이 문서만으로는 하지 않습니다.** 레포 public·Pages 활성화·실패 run 정리·npm 배포는 2026-12-09에 호영님 승인으로 끝났습니다.

## npm 이름

npm 조직 `kotone`은 이미 다른 사람이 쓰고 있어 `@kotone` 스코프는 쓰지 않습니다. 호영님 결정: 스코프 없는 `kotone-core` / `kotone-cli` / `kotone-mcp`.

| 이름 | registry | 비고 |
| --- | --- | --- |
| `kotone` | **사용 중** — `kotone@1.3.0`, 설명 “Transform file to UTF-8 by Rust” | **배포에 쓰지 말 것.** bin 이름 `kotone`은 `kotone-cli`가 제공합니다. |
| `kotone-core` | **0.1.0** (`latest`, 2026-12-09) | 배포됨. `0.0.0-stage` 자리표시도 남아 있음. |
| `kotone-cli` | **0.1.0** (`latest`, 2026-12-09) | 배포됨. bin은 `kotone`. `0.0.0-stage` 자리표시도 남아 있음. |
| `kotone-mcp` | **0.1.0** (`latest`, 2026-12-09) | 배포됨. bin은 `kotone-mcp`. `0.0.0-stage` 자리표시도 남아 있음. |
| `kotone-web` | 배포 안 함 | `private: true`. 웹 데모는 GitHub Pages. |
| `@kotone/*` | 사용 불가 | npm 조직 kotone은 다른 사람 소유. |

배포 메모 (2026-12-09):

- npm publish에 **2FA 필수**.
- CLI publish 때 npm이 `package.json` bin `./dist/bin.js`를 `dist/bin.js`로 고치며 경고를 냄. 저장소 값은 `dist/bin.js`로 맞춤 (`npm pkg fix` 기준).
- 설치: `npx -y kotone-cli 파일.txt` / `npx -y kotone-mcp`. unscoped 패키지 kotone(1.3.0)은 다른 프로젝트이므로 그 이름과 npx를 붙이지 않음.

## 호영님 확인 후

- [x] **레포 public 전환** — 완료 2026-12-09 (호영님 승인).
- [x] **예전 Pages 실패 run 정리** — 완료 2026-12-09. 실패 run 7개 삭제.
- [x] **Pages 활성화** — 완료 2026-12-09. Settings `build_type=workflow`, [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). 워크플로 이름은 GitHub Pages, `if: false` 없음, `push`(master · `apps/web`·`packages/core`)와 `workflow_dispatch`.
- [x] **npm 이름 확인·배포** — 완료 2026-12-09. `kotone-core` → `kotone-mcp` → `kotone-cli` 0.1.0. 2FA. CI는 publish 하지 않음.
- [ ] **태그·릴리스 노트** — 호영님 확인 후. 수동 `v0.1.0` 태그와 GitHub Release. 에이전트는 태그를 만들지 않음.
- [ ] **0.2.0 npm 배포** — 소스 버전은 0.2.0. registry latest는 0.1.0. `kotone-core` → `kotone-mcp` → `kotone-cli` 순으로 호영님이 배포. 에이전트는 publish/tag 하지 않음.
- [x] **CHANGELOG `[0.1.0]` 비교 링크** — 문서에 `https://github.com/sopo9909/kotone/releases/tag/v0.1.0` 추가. 태그는 머지 후 호영님이 만듦.
- [ ] **데모 GIF** — 호영님 확인 후. README 첫 화면은 전후 표가 있고 GIF는 아직 없음. 짧은 CLI/웹 GIF를 `assets/`에 둘지 결정.
- [x] **tarball LICENSE·키워드** — 완료. 패키지 `files`에 LICENSE. CI `pack-install`이 로컬 설치를 검사. 2026-12-09 npm에 올라감.

## 배포 후 README (이 저장소에서 반영)

npm 올린 뒤 문서에서 한 일:

1. README·README.en 첫 화면 설치를 `npx -y kotone-cli`로.
2. **배포 후 (아직 없음)** · 404 경고를 지우고 실제 명령을 기본으로.
3. `packages/cli/README.md` · `packages/mcp/README.md` · [releasing.md](releasing.md)도 같게.
4. MCP 설정 예시 기본은 `npx -y kotone-mcp`. 로컬 `packages/mcp/dist/bin.js`는 소스/기여용 [`examples/mcp.json`](../examples/mcp.json).

## 이 저장소에서 이미 돌아가는 검사

- `npm run pack:check` — `npm pack --dry-run` + 임시 디렉터리에 tarball 설치 후 `npx --no -- kotone` (registry publish 없음)
- `npm run links` — README·docs 로컬 링크, 패키지 LICENSE=MIT
- CI `gitleaks` — git 히스토리 비밀값 스캔
- CI README install — 소스 clone 경로와 같은 명령, `--fix`·`--json`·프롬프트·MCP JSON·웹 dist
- CI published npx smoke — registry의 `npx -y kotone-cli` / `kotone-mcp` (실패해도 빌드를 막지 않음)
