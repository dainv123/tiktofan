import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/server/auth/session';
import { ApiErrorCode, PublishJobStatus } from '@/server/constants';
import { AppError, jsonError } from '@/server/lib/errors';
import { getJobForUser, updateJobCaption } from '@/server/services/jobs';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const { userId } = await requireUser();
    const { id } = await ctx.params;
    const { job, asset } = await getJobForUser(userId, id);
    return Response.json({
      job: serializeJob(job),
      asset: asset
        ? {
            id: asset.id,
            byteSize: asset.byteSize,
            contentType: asset.contentType,
            previewUrl:
              job.status === PublishJobStatus.ReadyForReview ||
              job.status === PublishJobStatus.Publishing ||
              job.status === PublishJobStatus.Published
                ? `/api/v1/jobs/${job.id}/preview-media`
                : null,
            expiresAt: asset.expiresAt,
            deletedAt: asset.deletedAt,
          }
        : null,
    });
  } catch (error) {
    return jsonError(error);
  }
}

const patchSchema = z.object({
  captionFinal: z.string().min(1),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const { userId } = await requireUser();
    const { id } = await ctx.params;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      throw new AppError(ApiErrorCode.BadRequest, 'captionFinal required');
    }
    const job = await updateJobCaption(userId, id, parsed.data.captionFinal);
    return Response.json({ job: serializeJob(job) });
  } catch (error) {
    return jsonError(error);
  }
}

function serializeJob(job: {
  id: string;
  status: string;
  sourceUrlInput: string;
  canonicalUrl: string | null;
  tiktokVideoId: string | null;
  captionOriginal: string | null;
  captionFinal: string | null;
  authorHandle: string | null;
  thumbnailUrl: string | null;
  watermark: string | null;
  providerName: string | null;
  errorMessage: string | null;
  failedStage: string | null;
  fbPostId: string | null;
  fbPermalink: string | null;
  pageConnectionId: string | null;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}) {
  return {
    id: job.id,
    status: job.status,
    sourceUrlInput: job.sourceUrlInput,
    canonicalUrl: job.canonicalUrl,
    tiktokVideoId: job.tiktokVideoId,
    captionOriginal: job.captionOriginal,
    captionFinal: job.captionFinal,
    authorHandle: job.authorHandle,
    thumbnailUrl: job.thumbnailUrl,
    watermark: job.watermark,
    providerName: job.providerName,
    errorMessage: job.errorMessage,
    failedStage: job.failedStage,
    fbPostId: job.fbPostId,
    fbPermalink: job.fbPermalink,
    pageConnectionId: job.pageConnectionId,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    publishedAt: job.publishedAt?.toISOString() ?? null,
  };
}
