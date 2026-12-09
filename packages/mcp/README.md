# kotone-mcp

[![npm](https://img.shields.io/npm/v/kotone-mcp.svg)](https://www.npmjs.com/package/kotone-mcp)

자연스러운 한국어 글쓰기 린터 MCP 서버. bin 이름은 `kotone-mcp`입니다.

```bash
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

도구는 `lint_korean_text`, `list_korean_rules`, `apply_fixes`, `explain_rule`입니다. 프롬프트는 `kotone으로 다듬기`. `lint_korean_text`의 `text` 한도는 **1,500,000 UTF-16 코드 유닛**(JavaScript `String.length`, 유니코드 코드포인트 아님)입니다.

소스에서 돌릴 때는 clone 후 빌드하고 로컬 `packages/mcp/dist/bin.js`를 가리키세요. 절차는 루트 [README.md](../../README.md#mcp-cursor--claude-desktop)와 [docs/mcp.md](../../docs/mcp.md)를 보세요.
