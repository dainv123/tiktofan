# MVP Plan

## Objective

Ship a private operator tool:

**paste TikTok URL → preview no-WM video + caption → publish to connected FB Fanpage → history.**

## Phases

### Phase 0 — Spikes (1–2 days)

Must de-risk before UI polish.

| Spike | Success criteria | Kill / pivot if |
| --- | --- | --- |
| **S1 TikTok resolve** | From 10 real URLs: get caption + MP4 bytes for ≥ 8 | &lt; 50% success → try alternate provider immediately |
| **S2 Facebook upload** | Upload one local MP4 to test Page; get permalink | App permission / review blocked → stay in Dev mode with admin user only |
| **S3 Short links** | `vm.tiktok.com` expands reliably | Manual “paste full URL only” fallback |

Deliverable: spike notes in `docs/spikes/` (create when running spikes).

### Phase 1 — Vertical slice (3–6 days)

1. DB schema + migrations (`users`, `facebook_page_connections`, `publish_jobs`, `media_assets`)
2. Facebook OAuth + save Page token
3. `TikTokProvider` v1 + download to storage
4. Queue worker: prepare + publish
5. UI: Connect Page, Paste URL, Preview, Publish, History
6. Rights attestation checkbox (logged)

**Exit criteria:** operator publishes ≥ 3 distinct TikTok URLs to a real Page from the UI.

### Phase 2 — Hardening (2–4 days)

- Transcode fallback on FB reject
- Better error codes / UI messages
- Asset TTL cleanup cron
- Duplicate `tiktok_video_id` warning (non-blocking)
- Basic structured logging by `jobId`

### Phase 3 — Optional

- Multi-Page picker UX
- Provider failover
- SSE job updates
- Simple allowlist multi-user

## Out of scope (explicit)

- TikTok search / ranking / “funny” AI
- watermarkremover.io integration
- Auto-publish without preview
- Mobile apps
- Public SaaS onboarding / billing

## Suggested implementation order (code)

```text
1. DATA_MODEL migrations
2. FacebookPublisher spike → connection UI
3. TikTokProvider spike → CLI script resolve(url)
4. MediaService + storage
5. JobOrchestrator + worker
6. API_SPEC endpoints
7. Publish + History UI
```

Do **not** start with fancy UI.

## Effort summary

| Phase | Estimate |
| --- | --- |
| Spikes | 1–2 days |
| Vertical slice | 3–6 days |
| Hardening | 2–4 days |
| **Total usable MVP** | **~1–2 weeks** calendar for one familiar fullstack dev |

## Definition of Done (MVP)

- [ ] Docs match shipped behavior (update if drifted)
- [ ] Mode A flow works end-to-end on staging
- [ ] Tokens encrypted at rest
- [ ] Failed jobs show stage + message
- [ ] Temp media cleaned up
- [ ] Provider behind interface (swap without UI rewrite)