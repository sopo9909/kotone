# MCP

kotone은 MCP 서버로 `lint_korean_text`와 `list_korean_rules`를 제공합니다. 편집기에서 한국어 초고를 고를 때 같은 규칙 엔진을 씁니다.

npm 패키지 이름은 아직 정하지 않았습니다. **지금은 패키지를 배포하지 않았습니다.** `npx -y @kotone/mcp`는 404입니다.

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

`npm run mcp:smoke`가 이 JSON을 읽어 같은 `command`/`args`로 서버를 띄웁니다. Windows에서 경로에 역슬래시를 쓸 때는 [`examples/mcp.windows.json`](../examples/mcp.windows.json)처럼 이스케이프합니다 (`C:\\Users\\me\\kotone\\packages\\mcp\\dist\\bin.js`).

도구:

| 이름 | 인자 | 설명 |
| --- | --- | --- |
| `lint_korean_text` | `text` (string), `disable` (string[], 선택), `only` (string[], 선택), `style` (`default`\|`formal`, 선택), `fix` (boolean, 선택) | 텍스트를 검사하고 finding 배열을 반환합니다. `style=formal`은 법률·공문·기사에서 KT001·002·014·015·016·018을 info로 낮추고, 공문 머리·신문 원인 관용구는 숨깁니다. `fix=true`면 CLI `--fix`·웹과 같은 `applyFixes` 루프(KT005→KT004, 안정될 때까지 최대 5회)로 `fixedText`를 붙입니다. |
| `list_korean_rules` | 없음 | 규칙 목록을 반환합니다. |

스모크:

```bash
npm run mcp:smoke
```

## 배포 후 (아직 없음)

npm에 올린 뒤에야 `npx`가 됩니다. 공개 이름은 **미정**이며, 후보는 `@kotone/mcp`입니다. 지금은 위 로컬 경로만 동작합니다.
