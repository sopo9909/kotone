# kotone-cli

[![npm](https://img.shields.io/npm/v/kotone-cli.svg)](https://www.npmjs.com/package/kotone-cli)

자연스러운 한국어 글쓰기 린터 CLI. bin 이름은 `kotone`입니다. npm의 패키지 kotone(1.3.0)은 다른 프로젝트입니다.

```bash
npx -y kotone-cli 파일.txt
```

전역 설치 (선택): `npm install -g kotone-cli` 후 `kotone 파일.txt`.

`--max-file-size`는 **바이트**(파일 크기·stdin Buffer)입니다. MCP 한도는 UTF-16 코드 유닛입니다.

소스에서:

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
npm run kotone -- examples/readme.txt
```

문서: [github.com/sopo9909/kotone](https://github.com/sopo9909/kotone)
