# API Spec

Base path: `/api/v1`  
Auth: session cookie (operator). All endpoints require auth unless noted.

Errors:

```json
{
  "error": {
    "code": "RESOLVE_FAILED",
    "message": "Could not resolve TikTok media",
    "jobId": "uuid"
  }
}
```

---

## 1. Facebook connection

### `GET /facebook/oauth/start`

Starts OAuth. Redirects browser to Meta.

Query: `returnTo` optional.

### `GET /facebook/oauth/callback`

OAuth redirect handler. Exchanges code, lists pages, redirects to UI setup.

### `GET /facebook/pages`

Returns connected pages for current user.

```json
{
  "pages": [
    {
      "id": "uuid-connection-id",
      "pageId": "123",
      "pageName": "My Fanpage",
      "isActive": true
    }
  ]
}
```

### `DELETE /facebook/pages/:connectionId`

Disconnects Page (deletes stored token).

---

## 2. Jobs

### `POST /jobs`

Create a prepare job (resolve + download). Does **not** publish yet (Mode A).

Request:

```json
{
  "tiktokUrl": "https://vm.tiktok.com/XXXX/",
  "pageConnectionId": "uuid",
  "rightsAttested": true
}
```

Response `201`:

```json
{
  "job": {
    "id": "uuid",
    "status": "queued"
  }
}
```

Validation:

- `tiktokUrl` required, must look like TikTok host
- `rightsAttested` must be `true` to proceed (product gate)
- `pageConnectionId` required if only one Page flow wants pre-bind; else allow bind at publish time

### `GET /jobs/:id`

Polling endpoint.

```json
{
  "job": {
    "id": "uuid",
    "status": "ready_for_review",
    "canonicalUrl": "https://www.tiktok.com/@user/video/123",
    "tiktokVideoId": "123",
    "captionOriginal": "...",
    "captionFinal": "...",
    "authorHandle": "user",
    "thumbnailUrl": "https://...",
    "watermark": "none",
    "providerName": "provider-x",
    "errorMessage": null,
    "fbPostId": null,
    "fbPermalink": null,
    "createdAt": "...",
    "updatedAt": "..."
  },
  "asset": {
    "id": "uuid",
    "byteSize": 4200000,
    "contentType": "video/mp4",
    "previewUrl": "/api/v1/jobs/{id}/preview-media"
  }
}
```

`previewUrl` is auth-gated, short-lived.

### `PATCH /jobs/:id`

Update editable fields before publish.

```json
{
  "captionFinal": "edited caption #tags"
}
```

Only allowed when `status === ready_for_review`.

### `POST /jobs/:id/publish`

Enqueue Facebook publish.

Request:

```json
{
  "pageConnectionId": "uuid"
}
```

Response:

```json
{
  "job": { "id": "uuid", "status": "publishing" }
}
```

### `GET /jobs`

History list.

Query:

- `status` optional
- `limit` default 20
- `cursor` optional

```json
{
  "items": [ /* job summaries */ ],
  "nextCursor": null
}
```

### `GET /jobs/:id/preview-media`

Streams or redirects to stored MP4 for in-app preview. Auth required.

---

## 3. Error codes

| Code | When |
| --- | --- |
| `INVALID_URL` | Not a TikTok URL |
| `NORMALIZE_FAILED` | Short link expand failed |
| `RESOLVE_FAILED` | Provider could not get media/caption |
| `DOWNLOAD_FAILED` | Could not fetch MP4 bytes |
| `ASSET_EXPIRED` | TTL passed before publish |
| `INVALID_STATE` | Patch/publish in wrong status |
| `FACEBOOK_NOT_CONNECTED` | No Page token |
| `FACEBOOK_UPLOAD_FAILED` | Graph API reject |
| `RIGHTS_NOT_ATTESTED` | Checkbox missing |
| `RATE_LIMITED` | Too many jobs |

---

## 4. Worker job payloads (internal)

### `prepare_job`

```json
{ "jobId": "uuid" }
```

Steps: normalize → resolve → download → set `ready_for_review` | `failed`.

### `publish_job`

```json
{ "jobId": "uuid", "pageConnectionId": "uuid" }
```

Steps: load asset → FB upload → set `published` | `failed` → schedule asset delete.

### Retries

| Stage | Max attempts | Backoff |
| --- | --- | --- |
| resolve | 2 | 2s, 5s |
| download | 3 | 2s, 5s, 15s |
| facebook_upload | 2 | 5s, 20s |

Do not infinite-retry resolve failures that look like permanent provider/parser errors.

---

## 5. Webhooks

None in MVP. Polling is enough. Optional later: SSE `GET /jobs/:id/events`.