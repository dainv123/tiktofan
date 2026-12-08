-- Manual bootstrap if drizzle-kit push is unavailable.
-- Prefer: pnpm db:push

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS facebook_page_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  page_id text NOT NULL,
  page_name text NOT NULL,
  access_token_encrypted text NOT NULL,
  token_expires_at timestamptz,
  scopes text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS facebook_page_user_page_uidx
  ON facebook_page_connections(user_id, page_id);

CREATE TABLE IF NOT EXISTS publish_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  page_connection_id uuid REFERENCES facebook_page_connections(id),
  source_url_input text NOT NULL,
  canonical_url text,
  tiktok_video_id text,
  caption_original text,
  caption_final text,
  author_handle text,
  thumbnail_url text,
  status text NOT NULL,
  failed_stage text,
  error_message text,
  error_detail jsonb,
  provider_name text,
  watermark text,
  fb_post_id text,
  fb_permalink text,
  rights_attested boolean NOT NULL DEFAULT false,
  rights_attested_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

CREATE INDEX IF NOT EXISTS publish_jobs_user_created_idx
  ON publish_jobs(user_id, created_at);
CREATE INDEX IF NOT EXISTS publish_jobs_status_idx ON publish_jobs(status);
CREATE INDEX IF NOT EXISTS publish_jobs_tiktok_video_id_idx
  ON publish_jobs(tiktok_video_id);

CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL UNIQUE REFERENCES publish_jobs(id),
  storage_key text NOT NULL,
  content_type text NOT NULL DEFAULT 'video/mp4',
  byte_size bigint NOT NULL,
  checksum_sha256 text,
  duration_sec numeric,
  expires_at timestamptz NOT NULL,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS job_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES publish_jobs(id),
  from_status text,
  to_status text NOT NULL,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
