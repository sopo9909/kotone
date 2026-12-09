# kotone-cli

자연스러운 한국어 글쓰기 린터 CLI. bin 이름은 `kotone`입니다.

**지금은 npm에 올리지 않았습니다.** npm의 패키지 kotone(1.3.0)은 다른 프로젝트입니다.

오늘 쓰는 방법:

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
npm run kotone -- examples/readme.txt
# 또는
node packages/cli/dist/bin.js examples/readme.txt
```

배포 후 (아직 404):

```bash
npx -y kotone-cli 파일.txt
```

`--max-file-size`는 **바이트**(파일 크기·stdin Buffer)입니다. MCP 한도는 UTF-16 코드 유닛입니다. 릴리스 전 확인: [docs/release-checklist.md](../../docs/release-checklist.md).

문서: [github.com/sopo9909/kotone](https://github.com/sopo9909/kotone)
