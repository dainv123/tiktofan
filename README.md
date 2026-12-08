# ClipBridge

**Paste a TikTok URL → preview caption + video → one-click publish to your Facebook Fanpage.**

Self-hosted ops tool for creators and page admins. Next.js + Postgres + Redis/BullMQ. Preview-before-publish. Encrypted Page tokens. Swappable TikTok media provider.

> Use only with content you have the right to publish. This project does not grant copyright or music licenses.

## Features

- TikTok URL in (full + short links)
- Resolve caption / metadata / media (prefer no-watermark source when available)
- Edit caption, then publish to a connected Facebook Page
- Job history + failure stages
- Operator login (private by default)

## Quick start

```bash
# 1) Infra
pnpm docker:up

# 2) Env
cp .env.example .env.local
# set OPERATOR_PASSWORD, FACEBOOK_APP_ID, FACEBOOK_APP_SECRET

# 3) DB
pnpm db:push

# 4) App + worker (two terminals)
pnpm dev
pnpm worker
```

Open http://localhost:3000 → Login → **Connections** → **Publish**.

### TikTok resolve spike

```bash
pnpm spike:tiktok "https://www.tiktok.com/@user/video/123"
```

## Stack

Next.js · TypeScript · Postgres · Redis/BullMQ · Meta Graph API · Drizzle

## Docs

| Doc | Purpose |
| --- | --- |
| [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) | Goals, users, UX, acceptance criteria |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Schema |
| [docs/API_SPEC.md](docs/API_SPEC.md) | HTTP API |
| [docs/TECH_STACK.md](docs/TECH_STACK.md) | Stack |
| [docs/MVP_PLAN.md](docs/MVP_PLAN.md) | Phases |
| [docs/RISKS.md](docs/RISKS.md) | Risks |
| [docs/DECISIONS.md](docs/DECISIONS.md) | ADRs |
| [docs/ENV_AND_SETUP.md](docs/ENV_AND_SETUP.md) | Env / Meta setup |
| [docs/UI_SPEC.md](docs/UI_SPEC.md) | UI |
| [docs/OPEN_QUESTIONS.md](docs/OPEN_QUESTIONS.md) | Open questions |
| [docs/CHECKLIST.md](docs/CHECKLIST.md) | Implementation checklist |

## License

Add a license before going public (MIT recommended for star-hunting OSS).
