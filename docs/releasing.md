# 릴리스

이 저장소는 [Changesets](https://github.com/changesets/changesets)로 버전을 올립니다. **npm 공개는 자동이 아닙니다.**

패키지 이름도 아직 확정하지 않았습니다. 후보는 `@kotone/cli`, `@kotone/core`, `@kotone/mcp`입니다. npm의 unscoped 패키지 kotone(1.3.0)은 다른 프로젝트이므로 배포할 때도 그 이름을 쓰지 마세요.

## 지금 쓰는 방법

clone 후 로컬 빌드입니다. npm의 unscoped 패키지 kotone(1.3.0)은 다른 프로젝트이고, `npx -y @kotone/mcp`는 오늘 404입니다.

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

1. npm 이름을 정한다 (`@kotone/cli` 등, TBD).
2. npm 2FA가 있는 계정으로 `npm publish --access public --workspace @kotone/core` 순으로 올린다.
3. README의 **배포 후** 절만 갱신한다. 그 전까지 clone + 빌드를 첫 설치 경로로 둔다.

토큰을 저장소에 넣지 마세요.

v0.1을 밖으로 내기 전 사람 확인 항목은 [docs/release-checklist.md](release-checklist.md)입니다. `npm view` 조회 결과(`kotone` unscoped는 다른 패키지, `@kotone/cli`·`core`·`mcp`는 2026-12-08 기준 404)도 거기에 있습니다.
