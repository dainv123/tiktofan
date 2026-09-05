# Spike S1 — TikTok resolve

**Date:** 2026-09-05  
**Provider v1:** `tikwm` (`TIKTOK_PROVIDER=tikwm`, base `https://www.tikwm.com`)  
**Fallback:** `yt-dlp` (`TIKTOK_PROVIDER=yt-dlp`) if binary on PATH

## How no-watermark is obtained

tikwm returns `hdplay` / `play` (treated as `watermark: none`) or `wmplay` (`present`).

## Results (this environment)

| URL | Result |
| --- | --- |
| `https://www.tiktok.com/@tiktok/video/7235712981920828678` | FAIL — tikwm `Url parsing is failed` |
| `https://www.tiktok.com/@scout2015/video/6718339390218308869` | FAIL — tikwm parse / yt-dlp webpage extract |

Third-party resolvers are unstable from this sandbox (bot protection / dead sample IDs).

## Decision

- Keep **swappable `TikTokProvider`** with `tikwm` default.
- Operator should re-run:

```bash
pnpm spike:tiktok "<fresh-public-tiktok-url>"
```

- If tikwm fails consistently, set `TIKTOK_PROVIDER=yt-dlp` after installing yt-dlp.
- Do **not** integrate watermarkremover.io.

## Next

Re-validate with 10 fresh public URLs once Docker/network + live clips are available; record success rate here (≥80% target).
