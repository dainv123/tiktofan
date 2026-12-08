# Architecture

## 1. Overview

Monolith-friendly app (Next.js) with a background worker for long-running media jobs. TikTok acquisition and Facebook publishing are isolated behind interfaces so either side can be replaced without rewriting the product surface.

```text
┌─────────────────────────────────────────────────────────────┐
│                         Web App (Next.js)                   │
│  Publish UI · Connections UI · History UI                   │
└─────────────────────────────┬───────────────────────────────┘
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         API Layer                           │
│  Auth · Jobs · Facebook OAuth · History                     │
└───────────────┬─────────────────────────────┬───────────────┘
                │                             │
                ▼                             ▼
┌───────────────────────────┐   ┌─────────────────────────────┐
│  Postgres                 │   │  Queue (BullMQ / Redis)     │
│  users, pages, jobs,      │   │  resolve → download →       │
│  tokens, assets           │   │  publish                    │
└───────────────────────────┘   └──────────────┬──────────────┘
                                               │
                 ┌─────────────────────────────┼────────────────┐
                 ▼                             ▼                ▼
        ┌────────────────┐           ┌────────────────┐  ┌────────────┐
        │ TikTokProvider │           │  MediaService  │  │ Facebook   │
        │  (swappable)   │           │  storage+ffmpg │  │ Publisher  │
        └────────────────┘           └────────────────┘  └────────────┘
                 │                             │                │
                 ▼                             ▼                ▼
           TikTok CDN /                 S3 / R2 / local     Graph API
           third-party resolver
```

## 2. Domain components

| Component | Responsibility |
| --- | --- |
| **TikTokProvider** | URL normalize, resolve metadata + media URLs (caption, thumb, no-WM play URL). |
| **MediaService** | Download bytes, optional transcode, store object, issue signed/local path for upload. |
| **FacebookPublisher** | OAuth token exchange, Page token persistence, video upload + post creation. |
| **JobOrchestrator** | State machine for a publish job; retries per stage; failure recording. |
| **HistoryService** | Query/filter past jobs for UI. |
| **SecretsStore** | Encrypt/decrypt Page access tokens. |

## 3. Job state machine

```text
queued
  → resolving          # TikTokProvider
  → downloading        # MediaService pull
  → ready_for_review   # MVP may skip hold and go straight to publishing if publish-on-create
  → publishing         # FacebookPublisher
  → published
  → failed             # terminal; includes failed_stage
  → cancelled          # optional
```

### MVP simplification

Two UX modes (choose one in implementation; default **A**):

- **A — Preview then publish:** `resolve+download` first → UI preview → user clicks Publish → `publishing`.
- **B — One-shot:** single CTA runs resolve → download → publish end-to-end (harder UX on failure mid-way).

**Recommended: Mode A.**

## 4. Sequence — Mode A (recommended)

### 4.1 Resolve & prepare

```text
User                API                 Queue               TikTokProvider      MediaService
 |-- POST /jobs --->|                     |                      |                   |
 |                  |-- enqueue prepare ->|                      |                   |
 |                  |<-- jobId -----------|                      |                   |
 |-- GET /jobs/:id -|                     |                      |                   |
 |                  |                     |-- resolve ---------->|                   |
 |                  |                     |<-- meta+playUrl -----|                   |
 |                  |                     |-- download ----------------------------->|
 |                  |                     |<-- assetId ------------------------------|
 |                  |                     |-- status=ready_for_review               |
 |<-- preview data -|                     |                      |                   |
```

### 4.2 Publish

```text
User                API                 Queue               FacebookPublisher    Media
 |-- POST publish ->|                     |                      |                 |
 |                  |-- enqueue publish ->|                      |                 |
 |                  |                     |-- get asset -------------------------->|
 |                  |                     |-- upload+post ------->|                 |
 |                  |                     |<-- postId ------------|                 |
 |                  |                     |-- status=published                     |
 |                  |                     |-- schedule asset TTL delete            |
 |<-- post link ----|                     |                      |                 |
```

## 5. TikTokProvider contract

```ts
interface TikTokProvider {
  normalizeUrl(input: string): Promise<string>;
  resolve(url: string): Promise<TikTokResolvedMedia>;
}

interface TikTokResolvedMedia {
  canonicalUrl: string;
  videoId: string;
  caption: string;
  authorHandle?: string;
  thumbnailUrl?: string;
  durationSec?: number;
  /** Prefer no-watermark progressive MP4 when available */
  mediaUrl: string;
  mediaHeaders?: Record<string, string>;
  watermark: 'none' | 'present' | 'unknown';
  providerName: string;
  raw?: unknown; // debug only, do not expose to client in prod
}
```

Implementation notes:

- Provider may use unofficial HTTP endpoints / third-party resolver APIs.
- Expect periodic breakage → keep `providerName` + version in job records.
- Never scrape watermarkremover.io HTML as the primary path (see ADR-003).

## 6. FacebookPublisher contract

```ts
interface FacebookPublisher {
  getOAuthUrl(state: string): string;
  exchangeCode(code: string): Promise<FacebookUserToken>;
  listPages(userToken: string): Promise<FacebookPage[]>;
  savePageConnection(input: SavePageInput): Promise<void>;
  publishVideo(input: {
    pageId: string;
    filePathOrUrl: string;
    description: string;
  }): Promise<{ postId: string; permalink?: string }>;
}
```

Graph API high-level steps:

1. User OAuth with required Page permissions.
2. `GET /me/accounts` → choose Page → store **Page access token**.
3. Upload video to Page (resumable upload or hosted-file URL depending on Meta path chosen).
4. Persist `post_id`.

Exact Graph endpoints locked during implementation spike (see MVP_PLAN spike tasks).

## 7. Media handling

```text
download → /tmp or stream → put object `assets/{jobId}.mp4`
optional: ffmpeg normalize (H.264 + AAC, yuv420p) if FB rejects source
publish reads from storage
on published | TTL: delete object
```

Constraints:

- TikTok CDN URLs expire → **download immediately** after resolve; do not persist only the remote URL for later publish.
- Max size: configure soft limit (e.g. 500MB) and fail early.

## 8. Auth model (MVP)

Minimal:

- Single-operator app password / magic invite, **or**
- NextAuth with one allowlisted email/user id

Facebook is connected per operator account. No public self-serve signup in MVP.

## 9. Deployment sketch

```text
Vercel / Fly / Railway
  ├── web+api
  ├── worker process (same image, different cmd)
  ├── Postgres
  ├── Redis
  └── R2/S3
```

Local: Docker Compose for Postgres + Redis; filesystem storage adapter.

## 10. Observability (minimum)

- Structured logs per `jobId` + `stage`
- Metrics later: success rate, resolve latency, provider error rate
- Alert when resolve failure rate &gt; threshold (provider likely broken)

## 11. Extension points (post-MVP)

- Multiple TikTokProviders with failover
- Rights attestation UI + policy gates
- Duplicate detection by `videoId` / content hash
- Caption templates / UTM
- Multi-Page scheduling