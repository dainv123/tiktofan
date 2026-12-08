export const PublishJobStatus = {
  Queued: 'queued',
  Resolving: 'resolving',
  Downloading: 'downloading',
  ReadyForReview: 'ready_for_review',
  Publishing: 'publishing',
  Published: 'published',
  Failed: 'failed',
  Cancelled: 'cancelled',
} as const;

export type PublishJobStatus =
  (typeof PublishJobStatus)[keyof typeof PublishJobStatus];

export const JobFailedStage = {
  Normalize: 'normalize',
  Resolve: 'resolve',
  Download: 'download',
  Transcode: 'transcode',
  FacebookAuth: 'facebook_auth',
  FacebookUpload: 'facebook_upload',
  Unknown: 'unknown',
} as const;

export type JobFailedStage =
  (typeof JobFailedStage)[keyof typeof JobFailedStage];

export const WatermarkState = {
  None: 'none',
  Present: 'present',
  Unknown: 'unknown',
} as const;

export type WatermarkState =
  (typeof WatermarkState)[keyof typeof WatermarkState];

export const ApiErrorCode = {
  InvalidUrl: 'INVALID_URL',
  NormalizeFailed: 'NORMALIZE_FAILED',
  ResolveFailed: 'RESOLVE_FAILED',
  DownloadFailed: 'DOWNLOAD_FAILED',
  AssetExpired: 'ASSET_EXPIRED',
  InvalidState: 'INVALID_STATE',
  FacebookNotConnected: 'FACEBOOK_NOT_CONNECTED',
  FacebookUploadFailed: 'FACEBOOK_UPLOAD_FAILED',
  RightsNotAttested: 'RIGHTS_NOT_ATTESTED',
  RateLimited: 'RATE_LIMITED',
  Unauthorized: 'UNAUTHORIZED',
  NotFound: 'NOT_FOUND',
  BadRequest: 'BAD_REQUEST',
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];

export const TikTokProviderName = {
  Tikwm: 'tikwm',
} as const;

export type TikTokProviderName =
  (typeof TikTokProviderName)[keyof typeof TikTokProviderName];

export const QueueName = {
  Jobs: 'publish-jobs',
} as const;

export const JobName = {
  Prepare: 'prepare_job',
  Publish: 'publish_job',
} as const;

export const StorageDriver = {
  Local: 'local',
  S3: 's3',
} as const;

export type StorageDriver =
  (typeof StorageDriver)[keyof typeof StorageDriver];

export const FacebookGraphVersion = 'v21.0';

export const DefaultFacebookScopes = [
  'pages_show_list',
  'pages_manage_posts',
  'pages_read_engagement',
] as const;

export const RightsAttestationCopy =
  'I have the right to publish this video to the selected Facebook Page.';
