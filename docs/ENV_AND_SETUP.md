# Environment & Setup

## 1. Required services

| Service | Purpose |
| --- | --- |
| PostgreSQL | Durable data |
| Redis | BullMQ |
| Object storage (R2/S3) or local disk | Temp MP4 |
| Meta Developer App | Facebook OAuth + Page publish |
| TikTok media provider | Unofficial resolver (chosen at spike) |

## 2. Environment variables (draft)

```bash
# App
NODE_ENV=development
APP_BASE_URL=http://localhost:3000
SESSION_SECRET=replace-me
TOKEN_ENCRYPTION_KEY=32-byte-base64-or-hex-key

# Database
DATABASE_URL=postgres://user:pass@localhost:5432/tiktok_fb

# Redis / queue
REDIS_URL=redis://localhost:6379

# Storage
STORAGE_DRIVER=local # local | s3
STORAGE_LOCAL_DIR=./.data/assets
# if s3/r2:
S3_ENDPOINT=
S3_REGION=auto
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
ASSET_TTL_HOURS=24

# Facebook / Meta
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
FACEBOOK_REDIRECT_URI=http://localhost:3000/api/v1/facebook/oauth/callback
# comma-separated scopes; finalize during spike
FACEBOOK_SCOPES=pages_show_list,pages_manage_posts,pages_read_engagement

# TikTok provider
TIKTOK_PROVIDER=provider_x
TIKTOK_PROVIDER_API_BASE=
TIKTOK_PROVIDER_API_KEY=

# Limits
MAX_VIDEO_BYTES=524288000
JOB_RATE_LIMIT_PER_HOUR=30
```

## 3. Meta App checklist

1. Create app in Meta for Developers.
2. Add Facebook Login / OAuth redirect URI matching `FACEBOOK_REDIRECT_URI`.
3. Request Page-related permissions needed for listing Pages and publishing videos.
4. Add operator account as Admin/Developer/Tester while app is in Development mode.
5. Create/use a Fanpage the operator administers.
6. Complete App Review only when expanding beyond testers.

Exact Graph video-upload endpoint path should be confirmed in Phase 0 spike S2 and recorded under `docs/spikes/facebook-upload.md`.

## 4. Local run (target after implementation)

```bash
# infra
docker compose up -d postgres redis

# app
cp .env.example .env
pnpm install
pnpm db:migrate
pnpm dev          # web + api
pnpm worker       # separate terminal
```

## 5. Smoke test script (manual)

1. Connect Facebook → select Page.
2. Paste a known public TikTok URL.
3. Wait until `ready_for_review`.
4. Confirm preview plays; edit caption.
5. Publish → open FB permalink.
6. Confirm history row `published`.
7. Confirm object storage asset deleted or TTL set.

## 6. Provider swap procedure

1. Implement new class conforming to `TikTokProvider`.
2. Set `TIKTOK_PROVIDER=...`.
3. Run S1 spike suite (10 URLs).
4. Deploy worker + API together.
5. Watch resolve failure rate for 24h.