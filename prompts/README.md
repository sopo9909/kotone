# kotone 프롬프트 팩

설치 없이, 챗봇에 붙여 넣어 한국어 글을 다듬는 안내문입니다.

번역투와 상투적인 문장을 **읽고 고치라는** 요청입니다. 탐지기 점수, 우회, 숨기기를 요구하지 마세요.

## 쓰는 법

1. 아래 파일 중 하나를 연다.
2. 코드 블록 전체를 복사한다.
3. ChatGPT / Gemini / Claude 새 대화에 붙여 넣는다.
4. 그 다음 메시지에 고칠 글을 넣는다. Gemini는 프롬프트 블록이 `원고:`로 끝나지 않습니다. 글은 다음 메시지에 붙이거나, 별도로 `원고:` 제목 아래에 붙입니다.

| 파일 | 대상 |
| --- | --- |
| [chatgpt.md](./chatgpt.md) | ChatGPT |
| [gemini.md](./gemini.md) | Gemini |
| [claude.md](./claude.md) | Claude |
| [shared.md](./shared.md) | 모델 이름 없는 공통본 |
| [mcp.md](./mcp.md) | Cursor·Claude Desktop MCP (`kotone으로 다듬기`) |

CLI나 웹 데모를 쓸 수 있으면, 먼저 kotone으로 finding을 받은 뒤 이 프롬프트에 붙여 넣는 편이 정확합니다.
