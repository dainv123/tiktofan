import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import { Readable } from 'stream';
import { requireUser } from '@/server/auth/session';
import { ApiErrorCode, PublishJobStatus } from '@/server/constants';
import { AppError, jsonError } from '@/server/lib/errors';
import { mediaService } from '@/server/media/media-service';
import { getJobForUser } from '@/server/services/jobs';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { userId } = await requireUser();
    const { id } = await ctx.params;
    const { job, asset } = await getJobForUser(userId, id);

    if (
      job.status !== PublishJobStatus.ReadyForReview &&
      job.status !== PublishJobStatus.Publishing
    ) {
      throw new AppError(
        ApiErrorCode.InvalidState,
        'Preview only available while reviewing',
      );
    }
    if (!asset || asset.deletedAt) {
      throw new AppError(ApiErrorCode.AssetExpired, 'Media asset missing');
    }

    const filePath = mediaService.absolutePath(asset.storageKey);
    const fileStat = await stat(filePath);
    const nodeStream = createReadStream(filePath);
    const webStream = Readable.toWeb(nodeStream);

    return new Response(webStream as unknown as BodyInit, {
      headers: {
        'Content-Type': asset.contentType || 'video/mp4',
        'Content-Length': String(fileStat.size),
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
