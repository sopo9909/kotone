# 릴리스

이 저장소는 [Changesets](https://github.com/changesets/changesets)로 버전을 올립니다. **npm 공개는 자동이 아닙니다.**

패키지 이름은 `kotone-core`, `kotone-cli`(bin `kotone`), `kotone-mcp`입니다. npm 조직 kotone은 다른 사람이 써서 `@kotone` 스코프는 쓰지 않습니다. npm의 패키지 kotone(1.3.0)은 다른 프로젝트이므로 그 이름도 쓰지 마세요.

## 지금 쓰는 방법

clone 후 로컬 빌드입니다. npm의 unscoped 패키지 kotone(1.3.0)은 다른 프로젝트이고, `npx -y kotone-mcp`는 오늘 404입니다.

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
npm run kotone -- essay.txt
node packages/mcp/dist/bin.js
```

웹 데모: [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). 로컬은:

```bash
npm run demo
```

## Changeset

기능이나 규칙이 사용자에게 보이면 변경 설명 파일을 남깁니다.

```bash
npx changeset
```

CI의 `release` 잡은 `changeset version`으로 Version Packages PR만 만듭니다. 그 PR을 머지하면 태그와 GitHub Release를 만듭니다. `changeset publish`는 돌리지 않습니다.

## 나중에 npm에 올릴 때 (수동)

1. npm 2FA가 있는 계정으로 `npm publish --access public --workspace kotone-core` 다음 `kotone-mcp` 다음 `kotone-cli` 순으로 올린다.
2. README의 **배포 후** 절에서 404 경고만 지운다. 명령은 이미 `npx -y kotone-cli 파일.txt` / `npx -y kotone-mcp`이다. 그 전까지 clone + 빌드를 첫 설치 경로로 둔다.

토큰을 저장소에 넣지 마세요.

v0.1을 밖으로 내기 전 사람 확인 항목은 [docs/release-checklist.md](release-checklist.md)입니다. `npm view` 조회 결과(`kotone`은 다른 패키지, `kotone-core`·`kotone-cli`·`kotone-mcp`는 2026-12-09 기준 404)도 거기에 있습니다.
