# Open Questions

Resolve during Phase 0 spikes; update ADRs when answered.

| # | Question | Default assumption | Owner |
| --- | --- | --- | --- |
| Q1 | Which TikTok provider/library for v1? | Pick whichever passes ≥80% on 10-URL spike | Eng spike S1 |
| Q2 | Exact Meta Graph video upload path (hosted URL vs multipart vs resumable)? | Prefer upload session / documented Page video publish | Eng spike S2 |
| Q3 | Required FB scopes final list? | `pages_show_list`, `pages_manage_posts`, `pages_read_engagement` (+ video-related if separate) | Spike S2 |
| Q4 | Long-lived Page token refresh strategy? | Reconnect manually in MVP | Product |
| Q5 | Hosting target (Fly vs Railway vs other)? | Must support worker + ffmpeg optional | Eng |
| Q6 | App auth: NextAuth vs shared password? | Allowlisted email NextAuth if OAuth email available; else password | Eng |
| Q7 | Allow publish when `watermark !== 'none'`? | Yes, with badge warning | Product — **assumed yes** |
| Q8 | Max concurrent jobs per user? | 2 | Eng |
| Q9 | Keep failed job assets until TTL for retry? | Yes | Eng |
| Q10 | Multi-Page in MVP UI? | Yes if OAuth returns multiple; auto-select if one | Product |

## Parking lot (post-MVP)

- Provider health dashboard
- Automatic second provider failover
- Content hash duplicate blocking
- Caption templates
- Scheduling posts
- IG Reels cross-post