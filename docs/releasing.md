# 릴리스

이 저장소는 [Changesets](https://github.com/changesets/changesets)로 버전을 올립니다. **npm 공개는 자동이 아닙니다.** CI는 `changeset publish`를 돌리지 않습니다.

패키지 이름은 `kotone-core`, `kotone-cli`(bin `kotone`), `kotone-mcp`입니다. npm 조직 kotone은 다른 사람이 써서 `@kotone` 스코프는 쓰지 않습니다. npm의 패키지 kotone(1.3.0)은 다른 프로젝트이므로 그 이름도 쓰지 마세요.

`kotone-core` · `kotone-mcp` · `kotone-cli` **0.1.0**이 2026-12-09에 올라갔습니다 (`latest`). 소스 버전 **0.2.0**은 이 저장소에 있고, npm 배포와 태그 `v0.2.0`은 호영님이 합니다. 새 패키지라 각 이름에 `0.0.0-stage` 자리표시 버전도 남아 있습니다. 설치는 `npx -y kotone-cli`처럼 태그 없이 latest를 쓰면 됩니다.

## 지금 쓰는 방법

```bash
npx -y kotone-cli 파일.txt
npx -y kotone-mcp
```

웹 데모: [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/). 로컬은:

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run demo
```

기여·소스 빌드:

```bash
npm install
npm run build
npm run kotone -- essay.txt
node packages/mcp/dist/bin.js
```

## Changeset

기능이나 규칙이 사용자에게 보이면 변경 설명 파일을 남깁니다.

```bash
npx changeset
```

CI의 `release` 잡은 `changeset version`으로 Version Packages PR만 만듭니다. 그 PR을 머지하면 태그와 GitHub Release를 만듭니다. `changeset publish`는 돌리지 않습니다.

## 다음 버전을 npm에 올릴 때 (수동)

1. npm **2FA가 필수**인 계정으로 `npm publish --access public --workspace kotone-core` 다음 `kotone-mcp` 다음 `kotone-cli` 순으로 올린다.
2. `package.json`의 `bin`은 `dist/bin.js`처럼 `./` 없이 둔다. npm이 publish 때 `./dist/bin.js`를 `dist/bin.js`로 고치며 경고를 낸다.
3. 토큰을 저장소에 넣지 마세요.

사람 확인 항목은 [docs/release-checklist.md](release-checklist.md)입니다.
