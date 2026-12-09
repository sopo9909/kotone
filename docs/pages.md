# GitHub Pages

웹 데모는 정적 파일(`apps/web/dist`)입니다. 저장소는 **public**(2026-12-09), Pages 소스는 GitHub Actions(`build_type=workflow`)입니다.

- 주소: [https://sopo9909.github.io/kotone/](https://sopo9909.github.io/kotone/)
- 워크플로: [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) (`GitHub Pages`)
- 트리거: `master`에 `apps/web/**` 또는 `packages/core/**`이 바뀔 때, 그리고 **Run workflow**(`workflow_dispatch`)
- 빌드 `base`: `/kotone/` (`KOTONE_BASE`, 프로젝트 Pages 경로와 같음)

첫 배포는 워크플로가 머지된 뒤 Actions에서 `workflow_dispatch`로 한 번 돌리면 됩니다.

로컬:

```bash
npm run demo
```

로컬 Vite는 `base`가 `/`입니다. GitHub Pages 빌드만 `/kotone/`을 씁니다.
