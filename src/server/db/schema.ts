import {
  boolean,
  bigint,
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const facebookPageConnections = pgTable(
  'facebook_page_connections',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    pageId: text('page_id').notNull(),
    pageName: text('page_name').notNull(),
    accessTokenEncrypted: text('access_token_encrypted').notNull(),
    tokenExpiresAt: timestamp('token_expires_at', { withTimezone: true }),
    scopes: text('scopes').array().notNull().default([]),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex('facebook_page_user_page_uidx').on(t.userId, t.pageId)],
);

export const publishJobs = pgTable(
  'publish_jobs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    pageConnectionId: uuid('page_connection_id').references(
      () => facebookPageConnections.id,
    ),
    sourceUrlInput: text('source_url_input').notNull(),
    canonicalUrl: text('canonical_url'),
    tiktokVideoId: text('tiktok_video_id'),
    captionOriginal: text('caption_original'),
    captionFinal: text('caption_final'),
    authorHandle: text('author_handle'),
    thumbnailUrl: text('thumbnail_url'),
    status: text('status').notNull(),
    failedStage: text('failed_stage'),
    errorMessage: text('error_message'),
    errorDetail: jsonb('error_detail'),
    providerName: text('provider_name'),
    watermark: text('watermark'),
    fbPostId: text('fb_post_id'),
    fbPermalink: text('fb_permalink'),
    rightsAttested: boolean('rights_attested').notNull().default(false),
    rightsAttestedAt: timestamp('rights_attested_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
  },
  (t) => [
    index('publish_jobs_user_created_idx').on(t.userId, t.createdAt),
    index('publish_jobs_status_idx').on(t.status),
    index('publish_jobs_tiktok_video_id_idx').on(t.tiktokVideoId),
  ],
);

export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  jobId: uuid('job_id')
    .notNull()
    .unique()
    .references(() => publishJobs.id),
  storageKey: text('storage_key').notNull(),
  contentType: text('content_type').notNull().default('video/mp4'),
  byteSize: bigint('byte_size', { mode: 'number' }).notNull(),
  checksumSha256: text('checksum_sha256'),
  durationSec: numeric('duration_sec'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const jobEvents = pgTable('job_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  jobId: uuid('job_id')
    .notNull()
    .references(() => publishJobs.id),
  fromStatus: text('from_status'),
  toStatus: text('to_status').notNull(),
  message: text('message'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});
