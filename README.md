# The World on 3 December 2026

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/BadrulFlut/makefun-news-image/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/BadrulFlut/makefun-news-image/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

Entry for the make.fun bounty [**news-image-20261203**](https://make.fun/bounty/news-image-20261203) — "Sum up 3 December's world news in one image".

- `design/frontpage.html` — the front page, laid out in HTML with hand-drawn inline SVG illustrations.
- `tools/render.sh` — renders it to `entry.png` (1024×1024) with headless Chrome.
- `main.ts` — the entry program (Node 22, standard library only): copies `entry.png` to `/output/entry.png`
  and checks it against the gate (≤ 1 MiB, ≤ 1024×1024, valid PNG chunks).

```sh
./tools/render.sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

License: MIT.
