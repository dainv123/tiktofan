# Implementation Checklist

Track delivery against the docs set. Check items off as done. Update `OPEN_QUESTIONS.md` / ADRs when spike answers change defaults.

---

## Phase 0 — Spikes

### S1 TikTok resolve
- [x] Pick candidate provider/lib (`TIKTOK_PROVIDER` v1 = `tikwm`, fallback `yt-dlp`)
- [x] Script: input URL → caption + MP4 bytes (`pnpm spike:tiktok`)
- [ ] Test 10 real URLs (full + short links) — blocked by provider/bot in this env; re-run locally
- [x] Record notes in `docs/spikes/tiktok-resolve.md`
- [x] Confirm how “no watermark” is obtained (source fetch via hdplay/play)
- [x] Decision: keep swappable provider; operator validates with fresh URLs

### S2 Facebook upload
- [ ] Create Meta Developer App (operator)
- [ ] Configure OAuth redirect URI
- [x] Scopes draft in env + `docs/spikes/facebook-upload.md`
- [x] Code path: exchange token → list Pages → encrypt Page token
- [x] Code path: upload MP4 to Page via Graph `/{page-id}/videos`
- [ ] First live upload permalink (needs Meta credentials)

### S3 Short links
- [x] Expand `vm.tiktok.com` / `vt.tiktok.com` in `normalizeTikTokUrl`
- [x] Fallback error: paste full URL

---

## Phase 1 — Vertical slice

### Foundations
- [x] Scaffold Next.js + TypeScript app
- [x] Docker Compose: Postgres + Redis
- [x] `.env.example` / `.env.local`
- [x] DB schema (Drizzle) + `drizzle/0000_init.sql` + `pnpm db:push`
- [x] Constants/enums for job status + error codes
- [x] Operator auth (password + iron-session)

### Facebook connection
- [x] `GET /facebook/oauth/start`
- [x] `GET /facebook/oauth/callback`
- [x] Encrypt Page tokens at rest
- [x] `GET /facebook/pages`
- [x] `DELETE /facebook/pages?connectionId=`
- [x] UI: `/settings/connections`

### TikTok + media
- [x] `TikTokProvider` interface
- [x] Provider v1 (`tikwm`) + `yt-dlp` option
- [x] URL normalize + resolve
- [x] `MediaService`: download → local storage
- [x] Asset TTL field on create

### Jobs / worker
- [x] Redis + BullMQ setup
- [x] Worker process (`pnpm worker`)
- [x] `prepare_job` / `publish_job`
- [x] Persist `provider_name`, `watermark`, `failed_stage`

### API
- [x] `POST /jobs` (require `rightsAttested: true`)
- [x] `GET /jobs/:id`
- [x] `PATCH /jobs/:id`
- [x] `POST /jobs/:id/publish`
- [x] `GET /jobs`
- [x] `GET /jobs/:id/preview-media`

### UI (Mode A)
- [x] Publish page
- [x] Progress statuses
- [x] Review + caption + watermark badge
- [x] Publish CTA / result
- [x] History + job detail

### Phase 1 exit
- [ ] Publish ≥ 3 distinct TikTok URLs to a real Page from UI
- [ ] History shows success + failure correctly

---

## Phase 2 — Hardening

- [ ] Transcode fallback when FB rejects source format
- [x] Stable error codes (partial)
- [ ] Detect invalid Page token → reconnect CTA
- [x] Asset delete on published
- [ ] Duplicate `tiktok_video_id` warning
- [x] Rate limit `POST /jobs`
- [x] Worker logs with job id
- [x] Soft max video size

---

## Operator runbook (do this next)

1. Start Docker Desktop
2. `pnpm docker:up && pnpm db:push`
3. Set `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` in `.env.local`
4. `pnpm dev` + `pnpm worker`
5. Login → Connect Facebook → Prepare URL → Publish
6. Re-run `pnpm spike:tiktok "<url>"` until provider ≥80% on 10 URLs
