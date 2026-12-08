import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/server/auth/session';
import { ApiErrorCode } from '@/server/constants';
import { AppError, jsonError } from '@/server/lib/errors';
import { requestPublish } from '@/server/services/jobs';

type Ctx = { params: Promise<{ id: string }> };

const publishSchema = z.object({
  pageConnectionId: z.string().uuid(),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const { userId } = await requireUser();
    const { id } = await ctx.params;
    const parsed = publishSchema.safeParse(await req.json());
    if (!parsed.success) {
      throw new AppError(
        ApiErrorCode.BadRequest,
        'pageConnectionId is required',
      );
    }
    const job = await requestPublish({
      userId,
      jobId: id,
      pageConnectionId: parsed.data.pageConnectionId,
    });
    return Response.json({
      job: {
        id: job.id,
        status: job.status,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
