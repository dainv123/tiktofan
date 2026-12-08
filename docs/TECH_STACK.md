# Tech Stack

## Recommended stack

| Layer | Choice | Why |
| --- | --- | --- |
| App framework | **Next.js (App Router) + TypeScript** | UI + API in one repo; fast MVP |
| DB | **PostgreSQL** | Jobs/history/tokens; relational fits well |
| ORM | **Drizzle** or **Prisma** | Prefer Drizzle if wanting thinner SQL; either OK |
| Queue | **BullMQ + Redis** | Reliable async for download/upload |
| Object storage | **Cloudflare R2** or **S3** | Temp MP4s; local FS adapter for dev |
| Media | **ffmpeg** (optional worker sidecar) | Transcode when FB rejects source |
| Auth (app) | **NextAuth / Auth.js** or simple session secret | Single-operator MVP |
| Secrets | **AES-GCM** with `TOKEN_ENCRYPTION_KEY` | Encrypt Page tokens at rest |
| Hosting | Fly.io / Railway / Render | Need **long-running worker**, not only serverless |

### Avoid for MVP

- Scraping watermarkremover.io / browser automation as core media path
- Kubernetes
- Separate microservice per domain (Provider/Publisher stay modules in one codebase)
- Kafka / event bus

## Package layout (suggested)

```text
apps/web                 # Next.js
packages/core            # optional later; start as /src
  domain/
  providers/tiktok/
  publishers/facebook/
  media/
  queue/
docs/                    # this documentation set
```

For true MVP, a single Next.js app + `src/worker.ts` is enough:

```text
src/
  app/                   # UI routes
  app/api/v1/            # HTTP API
  server/
    db/
    services/
    providers/tiktok/
    publishers/facebook/
    media/
    queue/
  worker.ts
```

## TikTok acquisition options (ranked for this project)

| Option | Pros | Cons | Verdict |
| --- | --- | --- | --- |
| **Swappable unofficial resolver** (HTTP API / maintained lib) | Fast PoC | Breaks; ToS grey | **Default for MVP** |
| Self-maintained parser against TikTok web/API | Control | High churn | Only if commercial lock-in |
| Official TikTok APIs | Compliant | No arbitrary video download for this use case | Not sufficient alone |
| watermarkremover.io web automation | Seems ready-made | Fragile, ToS, not a real API partnership | **Rejected** |

## Facebook publishing options

| Option | Notes |
| --- | --- |
| Graph API Page video upload | **Chosen** |
| Meta Business Suite manual | Out of product scope |
| Third-party social schedulers | Unnecessary indirection for MVP |

## Language / quality bar

- TypeScript strict
- Exhaustive switches on `PublishJobStatus`
- No inline imports
- Prefer reusing constants for status strings / error codes (see DATA_MODEL + API_SPEC)

## Local dependencies

- Node 20+
- Docker: Postgres + Redis
- ffmpeg binary on worker image if transcode enabled