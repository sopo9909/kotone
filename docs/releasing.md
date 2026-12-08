# 릴리스

모노레포 버전은 [Changesets](https://github.com/changesets/changesets)로 맞춥니다. **CI는 npm에 공개하지 않습니다.**

1. PR에 `.changeset/*.md`를 남깁니다 (`npx changeset`).
2. `master`에서 Actions → **Version** (`release.yml`)을 수동 실행하면 버전 PR이 열립니다.
3. 버전 PR을 머지하면 Git 태그와 CHANGELOG가 따라갑니다.
4. npm 공개는 `publish.yml`입니다. `publish-npm` 입력과 `npm` environment 리뷰어가 모두 필요합니다. v0.1 자리 표시 잡은 `exit 1`이라 실수로 올라가지 않습니다.

패키지: `kotone`, `@kotone/core`, `@kotone/mcp`. 셋 버전을 같이 올리는 것을 권장합니다.
