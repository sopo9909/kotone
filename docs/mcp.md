# MCP

kotone MCP 서버는 같은 규칙 엔진을 stdio로 노출합니다. 네트워크를 열지 않습니다.

도구:

| 이름 | 역할 |
| --- | --- |
| `lint_korean_text` | 한국어 글을 검사하고 finding JSON을 반환 |
| `list_korean_rules` | 규칙 목록 |

`lint_korean_text` 인자: `text` (string, 필수), `disable` / `only` (string[]).

## Claude Desktop

설정 파일:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

패키지를 쓰는 경우 (npm 공개 후):

```json
{
  "mcpServers": {
    "kotone": {
      "command": "npx",
      "args": ["-y", "@kotone/mcp"]
    }
  }
}
```

이 저장소를 클론한 경우:

```json
{
  "mcpServers": {
    "kotone": {
      "command": "node",
      "args": ["/ABS/PATH/kotone/packages/mcp/dist/bin.js"]
    }
  }
}
```

Windows에서 `npx`를 쓸 때는 `cmd /c`로 감쌉니다.

```json
{
  "mcpServers": {
    "kotone": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "@kotone/mcp"]
    }
  }
}
```

CLI 서브커맨드도 같습니다: `kotone mcp`.

## Cursor

프로젝트 루트 `.cursor/mcp.json` 또는 사용자 MCP 설정:

```json
{
  "mcpServers": {
    "kotone": {
      "command": "npx",
      "args": ["-y", "@kotone/mcp"]
    }
  }
}
```

클론 경로:

```json
{
  "mcpServers": {
    "kotone": {
      "command": "node",
      "args": ["/ABS/PATH/kotone/packages/mcp/dist/bin.js"]
    }
  }
}
```

에이전트에게는 예를 들어 이렇게 요청합니다.

> 이 한국어 초고를 kotone `lint_korean_text`로 검사한 뒤, finding 이유에 맞춰 더 읽기 쉽게 고쳐 줘. 탐지기 이야기는 하지 마.

## 로컬 확인

```bash
npm run build:packages
node scripts/mcp-smoke.mjs
```
