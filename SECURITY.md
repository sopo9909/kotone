# Security

취약점은 GitHub Security Advisory로 비공개 제보해 주세요. 이슈에 토큰, 쿠키, 개인 원고를 붙이지 마세요.

kotone은 로컬 규칙 엔진입니다. 네트워크 호출이나 계정 정보를 다루지 않습니다. 환경 변수에 비밀을 넣지 않아도 됩니다.

유지보수자가 npm에 공개할 때는 반드시 2FA와 Trusted Publishing(또는 저장소 환경 `npm`)을 쓰고, CI 기본 경로에서는 publish가 돌지 않게 유지합니다.
