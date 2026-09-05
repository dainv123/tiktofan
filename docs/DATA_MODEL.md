# Data Model

## 1. ER overview

```text
User 1──* FacebookPageConnection
User 1──* PublishJob
PublishJob 1──0..1 MediaAsset
PublishJob *──* JobEvent (optional audit log)
```

## 2. Enums

### `PublishJobStatus`

```text
queued
resolving
downloading
ready_for_review
publishing
published
failed
cancelled
```

### `JobFailedStage`

```text
normalize | resolve | download | transcode | facebook_auth | facebook_upload | unknown
```

### `WatermarkState`

```text
none | present | unknown
```

## 3. Tables (Postgres)

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| email | text UNIQUE | |
| created_at | timestamptz | |

### `facebook_page_connections`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid FK → users | |
| page_id | text | Meta Page id |
| page_name | text | |
| access_token_encrypted | text | |
| token_expires_at | timestamptz NULL | long-lived Page tokens often null |
| scopes | text[] | granted scopes snapshot |
| is_active | boolean | |
| created_at | timestamptz | |
| updated_at | timestamptz | |

Unique: `(user_id, page_id)`

### `publish_jobs`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid FK | |
| page_connection_id | uuid FK NULL | set when publishing |
| source_url_input | text | exactly what user pasted |
| canonical_url | text NULL | after normalize |
| tiktok_video_id | text NULL | |
| caption_original | text NULL | from TikTok |
| caption_final | text NULL | after user edit |
| author_handle | text NULL | |
| thumbnail_url | text NULL | remote thumb (may expire) |
| status | text | enum above |
| failed_stage | text NULL | |
| error_message | text NULL | safe client message |
| error_detail | jsonb NULL | internal / redacted |
| provider_name | text NULL | e.g. `tikwm`, `custom-v1` |
| watermark | text NULL | enum |
| fb_post_id | text NULL | |
| fb_permalink | text NULL | |
| rights_attested | boolean | default false |
| rights_attested_at | timestamptz NULL | |
| created_at | timestamptz | |
| updated_at | timestamptz | |
| published_at | timestamptz NULL | |

Indexes:

- `(user_id, created_at DESC)`
- `(status)`
- `(tiktok_video_id)` for duplicate hints

### `media_assets`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| job_id | uuid FK UNIQUE | 1:1 with job in MVP |
| storage_key | text | `assets/{jobId}.mp4` |
| content_type | text | `video/mp4` |
| byte_size | bigint | |
| checksum_sha256 | text NULL | |
| duration_sec | numeric NULL | |
| expires_at | timestamptz | TTL |
| deleted_at | timestamptz NULL | |
| created_at | timestamptz | |

### `job_events` (optional but useful)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| job_id | uuid FK | |
| from_status | text NULL | |
| to_status | text | |
| message | text NULL | |
| created_at | timestamptz | |

## 4. TypeScript domain types (canonical)

```ts
export type PublishJobStatus =
  | 'queued'
  | 'resolving'
  | 'downloading'
  | 'ready_for_review'
  | 'publishing'
  | 'published'
  | 'failed'
  | 'cancelled';

export interface PublishJob {
  id: string;
  userId: string;
  pageConnectionId?: string;
  sourceUrlInput: string;
  canonicalUrl?: string;
  tiktokVideoId?: string;
  captionOriginal?: string;
  captionFinal?: string;
  authorHandle?: string;
  thumbnailUrl?: string;
  status: PublishJobStatus;
  failedStage?: string;
  errorMessage?: string;
  providerName?: string;
  watermark?: 'none' | 'present' | 'unknown';
  fbPostId?: string;
  fbPermalink?: string;
  rightsAttested: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}
```

## 5. Retention

| Data | Policy (MVP default) |
| --- | --- |
| Media objects | Delete on `published` success + async cleanup, or TTL 24h |
| Jobs / history | Keep ≥ 90 days |
| FB tokens | Until user disconnects |
| `error_detail` | Redact secrets; rotate/delete with job retention |