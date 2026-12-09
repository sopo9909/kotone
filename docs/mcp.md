# MCP

kotone은 MCP 서버로 `lint_korean_text`, `list_korean_rules`, `apply_fixes`, `explain_rule`을 제공합니다. 기존 이름 `lint_korean_text`와 `list_korean_rules`는 그대로입니다. 편집기에서 한국어 초고를 고를 때 CLI와 같은 규칙 엔진을 씁니다.

npm 패키지 이름은 `kotone-mcp`입니다. **지금은 패키지를 배포하지 않았습니다.** `npx -y kotone-mcp`는 오늘 404입니다.

## 오늘: 로컬 빌드

저장소에서:

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm run build
```

Cursor / Claude Desktop에 그대로 붙일 JSON은 [`examples/mcp.json`](../examples/mcp.json)입니다. `<ABS>`만 clone한 절대 경로로 바꿉니다. Cursor는 `.cursor/mcp.json`, Claude Desktop은 `claude_desktop_config.json`.

```json
{
  "mcpServers": {
    "kotone": {
      "command": "node",
      "args": ["<ABS>/packages/mcp/dist/bin.js"]
    }
  }
}
```

한도: CLI `--max-file-size`는 **바이트**(파일 크기·stdin Buffer). MCP `text` 한도는 **UTF-16 코드 유닛**(JavaScript `String.length`). 유니코드 코드포인트가 아닙니다.

`npm run mcp:smoke`가 이 JSON을 읽어 같은 `command`/`args`로 서버를 띄웁니다. Windows에서 경로에 역슬래시를 쓸 때는 [`examples/mcp.windows.json`](../examples/mcp.windows.json)처럼 이스케이프합니다 (`C:\\Users\\me\\kotone\\packages\\mcp\\dist\\bin.js`).

도구:

| 이름 | 인자 | 설명 |
| --- | --- | --- |
| `lint_korean_text` | `text` (string), `disable` (string[], 선택), `only` (string[], 선택), `style` (`default`\|`formal`, 선택), `fix` (boolean, 선택), `limit`/`offset` (number, 선택) | 텍스트를 검사합니다. `summary`(예: `1건 (error 1, warning 0, info 0)`)와 findings(위치, 규칙 id, 한국어 이유, 대안)를 반환합니다. 글을 바로 고치지 말고 이 결과를 인용한 뒤 제안하세요. `column`은 유니코드 코드포인트, `columnUtf16`은 에디터 UTF-16입니다. `style=formal`은 법률·공문·기사에서 KT001·002·014·015·016·018을 info로 낮추고, 공문 머리·신문 원인 관용구는 숨깁니다. `disable`은 건너뛸 규칙 id 배열입니다. `fix=true`면 CLI `--fix`와 같은 `applyFixes` 루프(KT005→KT004, 안정될 때까지 최대 5회)로 `fixedText`를 붙입니다. 빈 문자열·1,500,000 UTF-16 코드 유닛(JavaScript `String.length`, 유니코드 코드포인트 아님) 초과·잘못된 인자는 `isError`와 한국어 이유입니다. findings가 많으면 기본 200건만 주고 `limit`/`offset`으로 페이지를 넘깁니다. `stats.total`이 전체 건수입니다. |
| `list_korean_rules` | 없음 | 규칙 목록(id, 심각도, 설명)을 반환합니다. |
| `apply_fixes` | `text` (string), `disable` (string[], 선택), `style` (선택), `return` (`text`\|`diff`, 기본 `text`) | CLI `--fix`와 같은 안전한 치환만 적용합니다. 기본은 `fixedText`. 긴 문서는 `return=diff`로 바뀐 구간의 줄 번호와 전후 문자열만 받으세요. 긴 한 줄은 문장 단위로 쪼개고, diff가 본문보다 크면 text로 돌립니다. 응답의 `returned`가 실제 형식입니다. 원본 파일을 덮어쓰지 마세요. |
| `explain_rule` | `id` (string) | 규칙 하나의 한국어 이유, 제안, hit/miss 예문. id는 대소문자를 가리지 않습니다 (`kt004`=`KT004`). 없는 id는 비슷한 규칙을 알려 줍니다. |

프롬프트: `kotone으로 다듬기` (`text` 인자). 안내문은 [`prompts/mcp.md`](../prompts/mcp.md). 실제 도구 출력은 [`examples/mcp-session.json`](../examples/mcp-session.json)이며 README 대화 예시와 테스트가 같습니다.

스모크:

```bash
npm run mcp:smoke
```

## 배포 후 (아직 없음)

npm에 올린 뒤에야 `npx`가 됩니다. 공개 이름은 `kotone-mcp`입니다. 지금은 위 로컬 경로만 동작합니다.

```bash
# 배포 후 (아직 없음)
npx -y kotone-mcp
```

```json
{
  "mcpServers": {
    "kotone": {
      "command": "npx",
      "args": ["-y", "kotone-mcp"]
    }
  }
}
```
