# Cloudflare Pages notes

This repo is a **static** site. Cloudflare Pages should publish the repository root as-is.

## Dashboard settings

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | **None** |
| Build command | *(leave empty)* |
| Build output directory | `/` |

Do **not** set a Node/npm build. Libraries load from jsDelivr in the browser.

## Repo files used by Pages

- `wrangler.toml` — project name + `pages_build_output_dir = "."`
- `_headers` — cache and security headers (must stay at the **output root**, not under `public/`)

## Verify after deploy

1. Open the `*.pages.dev` URL from the deployment.
2. Confirm **Lịch Việt** brand, month grid, and day detail load.
3. Navigate months and select a day; check mobile sheet if on a phone viewport.
4. Optional: attach a custom domain under **Custom domains** in the Pages project.
