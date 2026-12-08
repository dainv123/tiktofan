# Architecture Decision Records

## ADR-001 — URL-in, not search-in

**Status:** Accepted  
**Context:** TikTok keyword search / Research API is unsuitable for a commercial or private ops tool of this shape.  
**Decision:** Only accept explicit TikTok video URLs. No discovery/search module in MVP.  
**Consequences:** Simpler product; operator must find URLs elsewhere; avoids Research API dependency.

## ADR-002 — Preview-then-publish (Mode A)

**Status:** Accepted  
**Context:** One-shot publish hides failures and makes caption edits awkward.  
**Decision:** Prepare job (resolve+download) → human preview/edit → publish job.  
**Consequences:** Extra click; clearer UX; assets exist before FB call.

## ADR-003 — No watermarkremover.io as core dependency

**Status:** Accepted  
**Context:** Site offers TikTok no-WM download UX; public API focus is largely images; HTML automation is brittle.  
**Decision:** Implement `TikTokProvider` against a dedicated resolver/downloader approach; forbid Puppeteer-against-that-site as primary path.  
**Consequences:** We own provider breakage; cleaner architecture.

## ADR-004 — No-watermark via source fetch, not AI inpaint

**Status:** Accepted  
**Context:** “Remove watermark” colloquially means clean file. AI video inpaint is expensive and unreliable for bouncing logos.  
**Decision:** Prefer original/no-watermark media URL from provider; record `watermark` state; do not build AI remover in MVP.  
**Consequences:** Sometimes watermark may still be present (`present`/`unknown`); product must tolerate that honestly in UI.

## ADR-005 — Swappable TikTokProvider

**Status:** Accepted  
**Context:** Unofficial TikTok media resolution changes often.  
**Decision:** All TikTok I/O behind `TikTokProvider` interface; persist `provider_name` on jobs.  
**Consequences:** Slight abstraction cost; enables emergency swap.

## ADR-006 — Async queue for media + FB upload

**Status:** Accepted  
**Context:** Downloads and uploads exceed typical HTTP timeouts.  
**Decision:** BullMQ (or equivalent) with prepare/publish jobs; API returns job ids for polling.  
**Consequences:** Need Redis + worker process.

## ADR-007 — Postgres as system of record

**Status:** Accepted  
**Context:** Need history, token storage metadata, job state.  
**Decision:** PostgreSQL for all durable entities. Redis is queue/broker only.  
**Consequences:** Standard ops; easy history queries.

## ADR-008 — Private operator auth first

**Status:** Accepted  
**Context:** Public multi-tenant SaaS raises abuse and review risk.  
**Decision:** MVP locked to allowlisted operator(s).  
**Consequences:** Faster ship; no billing; reconnect stories simpler.

## ADR-009 — Rights attestation required, not verified

**Status:** Accepted  
**Context:** Tool cannot verify copyright automatically.  
**Decision:** Hard-require checkbox attestation; store on job; do not claim compliance engine.  
**Consequences:** Shifts responsibility to operator; reduces casual misuse slightly.

## ADR-010 — Encrypt Facebook Page tokens at rest

**Status:** Accepted  
**Context:** Page tokens are high-value secrets.  
**Decision:** Encrypt with app-managed key before DB write.  
**Consequences:** Key management required in env/secrets manager.