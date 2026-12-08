# UI Spec

## Principles

- One primary action per screen.
- Always show job stage explicitly during long work.
- Never hide Facebook/TikTok failures behind a generic “Something went wrong” only — show `code` + short message.

## 1. Connections

**Route:** `/settings/connections`

- Button: **Connect Facebook**
- List of connected Pages: name, page id, status (active / needs reconnect), Disconnect
- Empty state: explain that a Fanpage admin role is required

## 2. Publish

**Route:** `/` or `/publish`

### Step 1 — Input

- Text field: TikTok URL
- Checkbox: rights attestation (required)
- Select: Fanpage (if &gt; 1 connection)
- Button: **Prepare** → `POST /jobs`

### Step 2 — Progress

Show status chip:

`queued → resolving → downloading → ready_for_review`

Disable Prepare while in-flight for same session job.

### Step 3 — Review

- Video preview player (`previewUrl`)
- Caption textarea (prefilled)
- Meta: author, watermark badge (`none|present|unknown`), canonical URL link
- Buttons: **Publish to Facebook** | **Discard**

### Step 4 — Result

- Success: permalink button + copy post id
- Failure: failed stage + message + **Retry publish** (only if asset still valid) or **Start over**

## 3. History

**Route:** `/history`

Table columns:

| Time | Source | Page | Status | FB Post | Actions |
| --- | --- | --- | --- | --- | --- |
| … | truncated URL | name | chip | link/— | View |

Filters: status tabs `all | published | failed | in_progress`

## 4. Job detail

**Route:** `/jobs/[id]`

- Full caption original/final
- Timeline of statuses (from `job_events` if present)
- Error detail for operators (not raw secrets)

## 5. Copy deck (MVP)

| Key | Text |
| --- | --- |
| rights_checkbox | I have the right to publish this video to the selected Facebook Page. |
| watermark_unknown | Watermark status unknown — preview before publishing. |
| watermark_present | Source may still include branding. |
| provider_down | Could not fetch this TikTok video. Try again later or another URL. |
| fb_reconnect | Facebook Page connection expired. Reconnect in Settings. |

## 6. Non-goals for UI MVP

- Dark-theme marketing landing
- Drag-drop multi upload
- Kanban / calendar scheduler