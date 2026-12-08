# Risks & Constraints

## 1. Risk register

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| R1 | TikTok unofficial resolve/download breaks | High | High | Provider interface + failover; monitor failure rate; expect ongoing maintenance |
| R2 | Copyright / rights complaints on republished content | High | High | Attestation gate; operator responsibility; keep source URL in history; do not market as “steal viral” |
| R3 | Music rights claims on Facebook | Medium | Medium | Operator education; failure surfaces FB error; optional mute/replace audio later |
| R4 | Meta App Review delays / rejected permissions | Medium | High | Dev-mode admin-only MVP; document exact scopes early |
| R5 | Page token invalidation | Medium | Medium | Reconnect UI; detect 190-type errors → mark connection inactive |
| R6 | CDN URL expiry before download | High | Medium | Download immediately in prepare stage; never publish-by-remote-TikTok-URL later |
| R7 | Large video timeouts | Medium | Medium | Async queue; size limits; resumable FB upload if needed |
| R8 | Hosting on pure serverless incompatible with ffmpeg/worker | Medium | Medium | Use platform with worker process |
| R9 | Legal exposure if product is offered to third parties as “no-WM repost any TikTok” | Medium | High | Keep private/internal; ToS; attestation; avoid remove-WM marketing claims |
| R10 | Dependency on a single third-party downloader SaaS | Medium | High | Abstract provider; keep 2nd provider candidate documented |

## 2. Constraints (hard)

1. **No official TikTok API** guarantees arbitrary public video download for this product shape.
2. **Facebook publish** only to Pages the operator manages (Graph API rules).
3. **Watermark “removal”** in this architecture means **preferring a no-watermark source file**, not guaranteed AI erasure of burned-in logos.
4. MVP is **single-operator / private** unless Phase 3 says otherwise.

## 3. Threat / abuse notes (engineering)

- Rate-limit `POST /jobs` per user.
- Do not expose raw provider payloads to browsers in production.
- Signed/auth-gated media preview URLs only.
- Encrypt Page tokens; never log them.

## 4. What “keep watermark” would change

Not the chosen product direction, but for record:

- Simpler provider requirements sometimes
- Does **not** reduce copyright risk
- Chosen MVP still prefers `watermark: none` when available

## 5. Operator acknowledgment (product copy suggestion)

Before publish:

> I confirm I have the right to publish this video to the selected Facebook Page. This tool does not grant copyright or music licenses.

Store `rights_attested=true` + timestamp on the job.