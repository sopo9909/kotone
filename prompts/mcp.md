# MCP · kotone으로 다듬기

Cursor·Claude Desktop에서 kotone MCP를 붙인 뒤, 프롬프트 `kotone으로 다듬기`를 쓰거나 아래를 대화에 붙입니다.

```
kotone으로 다듬기.

lint_korean_text 로 원고를 검사하고, 응답의 summary(건수·심각도)와 findings(위치, 규칙 id, 이유, 제안)를 인용하세요.
안전한 치환은 apply_fixes 의 fixedText 만 제안하고 원본 파일을 덮어쓰지 마세요.
규칙이 궁금하면 explain_rule 또는 list_korean_rules 를 쓰세요.
style=formal 은 법률·공문·기사일 때만. disable 은 건너뛸 규칙 id 배열입니다.
뜻을 바꾸거나 새 사실을 넣지 마세요.

출력: (1) 고친 글 (2) [원문] → [고친 구절] — 규칙 id와 이유 (3) 손대지 않은 문장
```

그다음 메시지에 한국어 원고를 보냅니다. 설정은 [docs/mcp.md](../docs/mcp.md), 실제 도구 출력은 [examples/mcp-session.json](../examples/mcp-session.json)입니다.
