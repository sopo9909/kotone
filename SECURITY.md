# 보안

취약점은 **GitHub private vulnerability reporting**으로 비공개 제보해 주세요.

저장소 페이지 → **Security** → **Report a vulnerability** (Advisory). 절차는 GitHub 문서 [Privately reporting a security vulnerability](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing/privately-reporting-a-security-vulnerability)를 따릅니다.

- 공개 이슈, PR, 토론에 토큰·쿠키·개인 원고·재현 로그 원문을 붙이지 마세요.
- **개인 이메일·메신저·전화 등 연락처는 이 문서에 두지 않습니다.** 비공개 제보 창구는 GitHub Advisory뿐입니다.

kotone은 로컬 규칙 엔진입니다. 네트워크 호출이나 계정 정보를 다루지 않습니다. 환경 변수에 비밀을 넣지 않아도 됩니다.

유지보수자가 npm에 공개할 때는 반드시 2FA와 Trusted Publishing(또는 저장소 환경 `npm`)을 쓰고, CI 기본 경로에서는 publish가 돌지 않게 유지합니다.
