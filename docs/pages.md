# GitHub Pages

웹 데모는 정적 파일(`apps/web/dist`)입니다. 워크플로 [`.github/workflows/pages.yml`](../.github/workflows/pages.yml)은 **비활성**입니다.

저장소가 private이면 Pages를 켜는 순간 공개·비용이 생길 수 있습니다. 호영님이 확인한 뒤에만:

1. GitHub 저장소 Settings → Pages에서 소스를 GitHub Actions로 둡니다.
2. `pages.yml`의 `if: false`를 제거하고 `workflow_dispatch`(또는 `push: master`)를 켭니다.

로컬:

```bash
npm run demo
```
