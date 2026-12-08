import { and, desc, eq, gte, sql } from 'drizzle-orm';
import {
  ApiErrorCode,
  JobFailedStage,
  PublishJobStatus,
} from '@/server/constants';
import { getDb } from '@/server/db/client';
import {
  facebookPageConnections,
  jobEvents,
  mediaAssets,
  publishJobs,
} from '@/server/db/schema';
import { decryptSecret, encryptSecret } from '@/server/lib/crypto';
import { getEnv, getFacebookScopes } from '@/server/lib/env';
import { AppError } from '@/server/lib/errors';
import { mediaService } from '@/server/media/media-service';
import { getTikTokProvider } from '@/server/providers/tiktok/factory';
import { facebookPublisher } from '@/server/publishers/facebook/facebook-publisher';
import {
  enqueuePrepareJob,
  enqueuePublishJob,
} from '@/server/queue/queue';

export async function transitionJob(input: {
  jobId: string;
  from?: string | null;
  to: string;
  patch?: Partial<typeof publishJobs.$inferInsert>;
  message?: string;
}) {
  const db = getDb();
  await db
    .update(publishJobs)
    .set({
      status: input.to,
      updatedAt: new Date(),
      ...(input.patch ?? {}),
    })
    .where(eq(publishJobs.id, input.jobId));

  await db.insert(jobEvents).values({
    jobId: input.jobId,
    fromStatus: input.from ?? null,
    toStatus: input.to,
    message: input.message,
  });
}

export async function failJob(input: {
  jobId: string;
  from?: string | null;
  stage: string;
  message: string;
  detail?: unknown;
}) {
  await transitionJob({
    jobId: input.jobId,
    from: input.from,
    to: PublishJobStatus.Failed,
    message: input.message,
    patch: {
      failedStage: input.stage,
      errorMessage: input.message,
      errorDetail: input.detail ? sanitizeDetail(input.detail) : null,
    },
  });
}

function sanitizeDetail(detail: unknown) {
  try {
    return JSON.parse(JSON.stringify(detail));
  } catch {
    return { message: String(detail) };
  }
}

export async function createPrepareJob(input: {
  userId: string;
  tiktokUrl: string;
  pageConnectionId?: string;
  rightsAttested: boolean;
}) {
  if (!input.rightsAttested) {
    throw new AppError(
      ApiErrorCode.RightsNotAttested,
      'Rights attestation is required',
    );
  }

  await assertRateLimit(input.userId);

  const db = getDb();
  const [job] = await db
    .insert(publishJobs)
    .values({
      userId: input.userId,
      pageConnectionId: input.pageConnectionId,
      sourceUrlInput: input.tiktokUrl.trim(),
      status: PublishJobStatus.Queued,
      rightsAttested: true,
      rightsAttestedAt: new Date(),
    })
    .returning();

  await db.insert(jobEvents).values({
    jobId: job.id,
    fromStatus: null,
    toStatus: PublishJobStatus.Queued,
    message: 'Job created',
  });

  await enqueuePrepareJob(job.id);
  return job;
}

async function assertRateLimit(userId: string) {
  const db = getDb();
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(publishJobs)
    .where(
      and(eq(publishJobs.userId, userId), gte(publishJobs.createdAt, since)),
    );
  if (count >= getEnv().JOB_RATE_LIMIT_PER_HOUR) {
    throw new AppError(
      ApiErrorCode.RateLimited,
      'Hourly job rate limit reached',
      429,
    );
  }
}

export async function runPrepareJob(jobId: string) {
  const db = getDb();
  const [job] = await db
    .select()
    .from(publishJobs)
    .where(eq(publishJobs.id, jobId))
    .limit(1);
  if (!job) return;

  const provider = getTikTokProvider();

  try {
    await transitionJob({
      jobId,
      from: job.status,
      to: PublishJobStatus.Resolving,
    });

    let canonicalUrl: string;
    try {
      canonicalUrl = await provider.normalizeUrl(job.sourceUrlInput);
    } catch (err) {
      await failJob({
        jobId,
        from: PublishJobStatus.Resolving,
        stage: JobFailedStage.Normalize,
        message: err instanceof Error ? err.message : 'Normalize failed',
        detail: err,
      });
      return;
    }

    let resolved;
    try {
      resolved = await provider.resolve(canonicalUrl);
    } catch (err) {
      await failJob({
        jobId,
        from: PublishJobStatus.Resolving,
        stage: JobFailedStage.Resolve,
        message: err instanceof Error ? err.message : 'Resolve failed',
        detail: err,
      });
      return;
    }

    await db
      .update(publishJobs)
      .set({
        canonicalUrl: resolved.canonicalUrl,
        tiktokVideoId: resolved.videoId,
        captionOriginal: resolved.caption,
        captionFinal: resolved.caption,
        authorHandle: resolved.authorHandle,
        thumbnailUrl: resolved.thumbnailUrl,
        providerName: resolved.providerName,
        watermark: resolved.watermark,
        updatedAt: new Date(),
      })
      .where(eq(publishJobs.id, jobId));

    await transitionJob({
      jobId,
      from: PublishJobStatus.Resolving,
      to: PublishJobStatus.Downloading,
    });

    let stored;
    try {
      stored = await mediaService.downloadToStorage({
        jobId,
        mediaUrl: resolved.mediaUrl,
        headers: resolved.mediaHeaders,
      });
    } catch (err) {
      await failJob({
        jobId,
        from: PublishJobStatus.Downloading,
        stage: JobFailedStage.Download,
        message: err instanceof Error ? err.message : 'Download failed',
        detail: err,
      });
      return;
    }

    const expiresAt = new Date(
      Date.now() + getEnv().ASSET_TTL_HOURS * 60 * 60 * 1000,
    );

    await db.insert(mediaAssets).values({
      jobId,
      storageKey: stored.storageKey,
      contentType: stored.contentType,
      byteSize: stored.byteSize,
      checksumSha256: stored.checksumSha256,
      durationSec: resolved.durationSec?.toString(),
      expiresAt,
    });

    await transitionJob({
      jobId,
      from: PublishJobStatus.Downloading,
      to: PublishJobStatus.ReadyForReview,
      message: 'Ready for review',
    });
  } catch (err) {
    await failJob({
      jobId,
      from: null,
      stage: JobFailedStage.Unknown,
      message: err instanceof Error ? err.message : 'Prepare failed',
      detail: err,
    });
  }
}

export async function updateJobCaption(
  userId: string,
  jobId: string,
  captionFinal: string,
) {
  const db = getDb();
  const [job] = await db
    .select()
    .from(publishJobs)
    .where(and(eq(publishJobs.id, jobId), eq(publishJobs.userId, userId)))
    .limit(1);
  if (!job) {
    throw new AppError(ApiErrorCode.NotFound, 'Job not found', 404);
  }
  if (job.status !== PublishJobStatus.ReadyForReview) {
    throw new AppError(
      ApiErrorCode.InvalidState,
      'Caption can only be edited when ready for review',
    );
  }
  const [updated] = await db
    .update(publishJobs)
    .set({ captionFinal, updatedAt: new Date() })
    .where(eq(publishJobs.id, jobId))
    .returning();
  return updated;
}

export async function requestPublish(input: {
  userId: string;
  jobId: string;
  pageConnectionId: string;
}) {
  const db = getDb();
  const [job] = await db
    .select()
    .from(publishJobs)
    .where(
      and(eq(publishJobs.id, input.jobId), eq(publishJobs.userId, input.userId)),
    )
    .limit(1);
  if (!job) {
    throw new AppError(ApiErrorCode.NotFound, 'Job not found', 404);
  }
  if (job.status !== PublishJobStatus.ReadyForReview) {
    throw new AppError(
      ApiErrorCode.InvalidState,
      'Job is not ready for publish',
    );
  }

  const [connection] = await db
    .select()
    .from(facebookPageConnections)
    .where(
      and(
        eq(facebookPageConnections.id, input.pageConnectionId),
        eq(facebookPageConnections.userId, input.userId),
        eq(facebookPageConnections.isActive, true),
      ),
    )
    .limit(1);
  if (!connection) {
    throw new AppError(
      ApiErrorCode.FacebookNotConnected,
      'Facebook Page not connected',
    );
  }

  const [asset] = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.jobId, input.jobId))
    .limit(1);
  if (!asset || asset.deletedAt || asset.expiresAt < new Date()) {
    throw new AppError(
      ApiErrorCode.AssetExpired,
      'Media asset missing or expired; prepare again',
    );
  }

  await db
    .update(publishJobs)
    .set({
      pageConnectionId: input.pageConnectionId,
      status: PublishJobStatus.Publishing,
      updatedAt: new Date(),
    })
    .where(eq(publishJobs.id, input.jobId));

  await db.insert(jobEvents).values({
    jobId: input.jobId,
    fromStatus: PublishJobStatus.ReadyForReview,
    toStatus: PublishJobStatus.Publishing,
    message: 'Publish requested',
  });

  await enqueuePublishJob(input.jobId, input.pageConnectionId);

  const [updated] = await db
    .select()
    .from(publishJobs)
    .where(eq(publishJobs.id, input.jobId))
    .limit(1);
  return updated;
}

export async function runPublishJob(
  jobId: string,
  pageConnectionId: string,
) {
  const db = getDb();
  const [job] = await db
    .select()
    .from(publishJobs)
    .where(eq(publishJobs.id, jobId))
    .limit(1);
  if (!job) return;

  try {
    const [connection] = await db
      .select()
      .from(facebookPageConnections)
      .where(eq(facebookPageConnections.id, pageConnectionId))
      .limit(1);
    if (!connection?.isActive) {
      await failJob({
        jobId,
        from: PublishJobStatus.Publishing,
        stage: JobFailedStage.FacebookAuth,
        message: 'Facebook Page connection inactive',
      });
      return;
    }

    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.jobId, jobId))
      .limit(1);
    if (!asset || asset.deletedAt) {
      await failJob({
        jobId,
        from: PublishJobStatus.Publishing,
        stage: JobFailedStage.FacebookUpload,
        message: 'Media asset missing',
      });
      return;
    }

    const token = decryptSecret(connection.accessTokenEncrypted);
    const filePath = mediaService.absolutePath(asset.storageKey);
    const result = await facebookPublisher.publishVideo({
      pageId: connection.pageId,
      pageAccessToken: token,
      filePath,
      description: job.captionFinal || job.captionOriginal || '',
    });

    await transitionJob({
      jobId,
      from: PublishJobStatus.Publishing,
      to: PublishJobStatus.Published,
      message: 'Published',
      patch: {
        fbPostId: result.postId,
        fbPermalink: result.permalink,
        publishedAt: new Date(),
        errorMessage: null,
        failedStage: null,
      },
    });

    await mediaService.delete(asset.storageKey);
    await db
      .update(mediaAssets)
      .set({ deletedAt: new Date() })
      .where(eq(mediaAssets.id, asset.id));
  } catch (err) {
    await failJob({
      jobId,
      from: PublishJobStatus.Publishing,
      stage: JobFailedStage.FacebookUpload,
      message: err instanceof Error ? err.message : 'Publish failed',
      detail: err,
    });
  }
}

export async function getJobForUser(userId: string, jobId: string) {
  const db = getDb();
  const [job] = await db
    .select()
    .from(publishJobs)
    .where(and(eq(publishJobs.id, jobId), eq(publishJobs.userId, userId)))
    .limit(1);
  if (!job) {
    throw new AppError(ApiErrorCode.NotFound, 'Job not found', 404);
  }
  const [asset] = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.jobId, jobId))
    .limit(1);
  return { job, asset: asset ?? null };
}

export async function listJobsForUser(
  userId: string,
  status?: string,
  limit = 20,
) {
  const db = getDb();
  const conditions = [eq(publishJobs.userId, userId)];
  if (status) conditions.push(eq(publishJobs.status, status));
  return db
    .select()
    .from(publishJobs)
    .where(and(...conditions))
    .orderBy(desc(publishJobs.createdAt))
    .limit(limit);
}

export async function saveFacebookPagesForUser(
  userId: string,
  pages: Array<{ id: string; name: string; accessToken: string }>,
) {
  const db = getDb();
  const scopes = getFacebookScopes();
  for (const page of pages) {
    const encrypted = encryptSecret(page.accessToken);
    const existing = await db
      .select()
      .from(facebookPageConnections)
      .where(
        and(
          eq(facebookPageConnections.userId, userId),
          eq(facebookPageConnections.pageId, page.id),
        ),
      )
      .limit(1);

    if (existing[0]) {
      await db
        .update(facebookPageConnections)
        .set({
          pageName: page.name,
          accessTokenEncrypted: encrypted,
          scopes,
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(facebookPageConnections.id, existing[0].id));
    } else {
      await db.insert(facebookPageConnections).values({
        userId,
        pageId: page.id,
        pageName: page.name,
        accessTokenEncrypted: encrypted,
        scopes,
        isActive: true,
      });
    }
  }
}

export async function listPageConnections(userId: string) {
  const db = getDb();
  return db
    .select({
      id: facebookPageConnections.id,
      pageId: facebookPageConnections.pageId,
      pageName: facebookPageConnections.pageName,
      isActive: facebookPageConnections.isActive,
    })
    .from(facebookPageConnections)
    .where(eq(facebookPageConnections.userId, userId))
    .orderBy(desc(facebookPageConnections.updatedAt));
}

export async function disconnectPage(userId: string, connectionId: string) {
  const db = getDb();
  const deleted = await db
    .delete(facebookPageConnections)
    .where(
      and(
        eq(facebookPageConnections.id, connectionId),
        eq(facebookPageConnections.userId, userId),
      ),
    )
    .returning();
  if (!deleted[0]) {
    throw new AppError(ApiErrorCode.NotFound, 'Connection not found', 404);
  }
}
