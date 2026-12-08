# Product Spec — TikTok → FB Fanpage Publisher

## 1. Problem

Operators want a fast path from a known TikTok clip to a Facebook Fanpage post, without manually downloading, cleaning branding, copying caption, and uploading in Meta UI.

## 2. Goals

### In scope (MVP)

1. User pastes one TikTok video URL.
2. System resolves:
   - video file (prefer no-watermark source when available)
   - caption / description text
   - basic metadata (author handle, thumb, duration if available)
3. User previews caption (editable) and thumbnail.
4. User publishes to a **pre-connected** Facebook Fanpage.
5. System stores publish history (source URL, FB post id, status, timestamps).

### Non-goals (MVP)

- TikTok keyword search / “funniest” ranking
- Multi-network publish (IG, YT Shorts, TikTok)
- Auto-publish without preview
- AI scoring (funny / hook / brand-safe)
- Agency multi-tenant billing
- Integrating watermarkremover.io (or similar) via UI scraping
- Guaranteeing rights clearance for third-party content

## 3. Primary user

| Persona | Need |
| --- | --- |
| Page operator (single admin) | Paste URL → review → post to own Fanpage in &lt; 2 minutes |

Assumed: one operator (or small trusted team), one or few Pages, high tolerance for occasional TikTok-provider breakage.

## 4. User journey

```text
[Connect Facebook Page]   ← once
        ↓
[Paste TikTok URL]
        ↓
[Resolve] → preview thumb + caption + meta
        ↓
[Edit caption] (optional)
        ↓
[Publish to Fanpage]
        ↓
[Success: FB post link] | [Failure: actionable error]
        ↓
[History list]
```

### Screen map

1. **Setup / Connections** — Facebook OAuth, select Page, connection status.
2. **Publish** — URL input, resolve status, preview, publish CTA.
3. **History** — table of past jobs (filter by status).
4. **Job detail** — source URL, caption snapshot, FB post id/link, error log.

## 5. Functional requirements

| ID | Requirement |
| --- | --- |
| FR-01 | Accept TikTok URLs: full (`tiktok.com/@user/video/{id}`) and short (`vm.tiktok.com/...`, `vt.tiktok.com/...`). |
| FR-02 | Normalize short links to canonical video URL before resolve. |
| FR-03 | Extract caption text used as default FB description. |
| FR-04 | Obtain downloadable MP4; prefer no-watermark play URL when provider supports it. |
| FR-05 | Persist media temporarily in object storage until publish completes (or TTL expiry). |
| FR-06 | Allow caption edit before publish. |
| FR-07 | Publish video to selected Facebook Page via Graph API. |
| FR-08 | Return FB `post_id` / permalink when successful. |
| FR-09 | Record every attempt in history with status machine. |
| FR-10 | Show clear failure reasons (resolve failed, download failed, FB auth, FB upload rejected). |
| FR-11 | Support at least one connected Page in MVP; multi-Page select if multiple granted. |

## 6. Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-01 | Publish path is async (queue). HTTP must not block on multi‑MB download + FB upload. |
| NFR-02 | Job status pollable within ≤ 2s of state change (SSE optional later). |
| NFR-03 | Temporary media deleted after success or after TTL (default 24h). |
| NFR-04 | Page tokens stored encrypted at rest. |
| NFR-05 | TikTok provider is swappable behind an interface (expect breakage). |
| NFR-06 | Single-region deploy OK for MVP; no HA requirement. |

## 7. Acceptance criteria (MVP)

- Given a valid public TikTok URL and a connected Page, operator can publish within one flow without leaving the app.
- Caption on FB matches edited preview (modulo FB length limits).
- History shows success with FB post id, or failure with stage + message.
- Short TikTok links work after redirect resolution.
- Replacing the TikTok provider implementation does not require changing Publish UI or FacebookPublisher.

## 8. Explicit product stance

- Content rights remain the operator’s responsibility.
- MVP may include a lightweight attestation checkbox (“I have the right to publish this content”) logged with the job — not legal clearance.
- Watermark removal is a **media acquisition** feature, not a rights feature.