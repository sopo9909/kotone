# kotone 무료 프롬프트 팩

설치 없이 ChatGPT·Gemini·Claude에 붙여 넣어 한국어 글을 다듬는 안내문입니다. 목표는 **자연스러운 한국어 글쓰기**입니다.

규칙 목록(KT001–KT050)의 사람 말 요약은 `scripts/generate-prompts.mjs`가 생성합니다. 규칙 JSON이 바뀌면 같은 명령을 다시 돌리세요. CI는 `--check`로 생성물이 최신인지 봅니다.

## 쓰는 법

1. 아래 파일 중 하나를 연다.
2. **복사 블록**만 복사한다. 예시(손으로 쓴 것)는 붙이지 않는다.
3. ChatGPT / Gemini / Claude 새 대화에 붙여 넣는다.
4. 그 다음 메시지에 고칠 글을 넣는다. Gemini는 프롬프트 블록이 `원고:`로 끝나지 않습니다. 글은 다음 메시지에 붙이거나, 별도로 `원고:` 제목 아래에 붙입니다.

| 파일 | 대상 |
| --- | --- |
| [default.md](./default.md) | 기본: 번역투·생성문 티 |
| [formal.md](./formal.md) | 격식체: 보고서·자소서 |
| [blog.md](./blog.md) | 블로그·마케팅 톤 |
| [table.md](./table.md) | 바꾼 이유를 표로 |
| [light.md](./light.md) | 최소 수정 |
| [chatgpt.md](./chatgpt.md) | ChatGPT에 붙이는 법 |
| [gemini.md](./gemini.md) | Gemini에 붙이는 법 |
| [claude.md](./claude.md) | Claude에 붙이는 법 |
| [shared.md](./shared.md) | 모델 이름 없는 공통본 |
| [mcp.md](./mcp.md) | Cursor·Claude Desktop MCP (`kotone으로 다듬기`) |

각 팩 본문에 **이유 없이 고친 글만** 스위치가 있습니다. 그 한 줄을 추가로 보내거나, 웹 데모 스위치를 켜고 복사하면 고친 글만 나옵니다.

웹 데모의 **프롬프트 복사** 버튼과 [prompts.html](../apps/web/public/prompts.html)도 같은 본문을 씁니다. CLI나 웹 데모를 쓸 수 있으면, 먼저 kotone으로 finding을 받은 뒤 이 프롬프트에 붙여 넣는 편이 정확합니다.
