# Lịch Việt

Static Vietnamese lunar calendar for **Cloudflare Pages** (no backend).

Solar + lunar month grid, Can Chi, tiết khí, trực, giờ hoàng đạo, and Vietnamese holidays.

## Stack

- Plain HTML / CSS / ESM JavaScript
- [`@lichta/core`](https://www.npmjs.com/package/@lichta/core) via jsDelivr ESM (Dương ↔ Âm, Can Chi, Giờ Hoàng Đạo, Tiết Khí, Trực)
- [`vietnamese-days`](https://www.npmjs.com/package/vietnamese-days) via jsDelivr ESM (ngày lễ / lễ âm)

## Local preview

```bash
npm run preview
# → http://localhost:4173
```

Or any static file server from the repo root.

```bash
npm run smoke
```

## Cloudflare Pages

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | _(empty)_ |
| Build output directory | `/` (repository root) |
| Production branch | `main` |

No Node build is required. Deploy the static files as-is.

Config in-repo: `wrangler.toml` (Pages output dir) and `_headers` (cache/security). Short notes: [`docs/cloudflare-pages.md`](docs/cloudflare-pages.md).

```bash
# Optional local Pages preview (needs Cloudflare account login for some flows)
npx wrangler pages dev .
```

## Design notes

Tokens live in `css/tokens.css` with comments naming the source skill for each family (elayadesign landing-page-design, ibelick baseline-ui, and project UI rules).
