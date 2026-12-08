# 시각 자료

원본은 벡터입니다. 광택 그라데이션이나 신경망 아이콘을 쓰지 않습니다.

| 파일 | 용도 | 크기 |
| --- | --- | --- |
| `hero.svg` | README 상단 | 1400×420 |
| `before-after.svg` | 전후 비교 | 1400×760 |
| `og.svg` / `og.png` | Open Graph, 1280×640 | 소셜 미리보기 |
| `cli-demo.gif` | 터미널 데모 | vhs로 재생성 |
| `cli-demo.tape` | vhs 스크립트 | |

```bash
# SVG → PNG (rsvg-convert 또는 Inkscape)
rsvg-convert -w 1280 -h 640 assets/og.svg > assets/og.png

# 터미널 GIF
vhs assets/cli-demo.tape
```

`scripts/render-visuals.mjs`는 브라우저 없이 SVG를 PNG/GIF로 옮기려 시도합니다.
