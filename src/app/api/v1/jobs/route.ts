import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/server/auth/session';
import { ApiErrorCode } from '@/server/constants';
import { AppError, jsonError } from '@/server/lib/errors';
import { createPrepareJob, listJobsForUser } from '@/server/services/jobs';

const createSchema = z.object({
  tiktokUrl: z.string().url(),
  pageConnectionId: z.string().uuid().optional(),
  rightsAttested: z.literal(true),
});

export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireUser();
    const status = new URL(req.url).searchParams.get('status') || undefined;
    const items = await listJobsForUser(userId, status || undefined);
    return Response.json({ items });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await requireUser();
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        ApiErrorCode.BadRequest,
        'tiktokUrl and rightsAttested=true are required',
      );
    }
    const job = await createPrepareJob({
      userId,
      tiktokUrl: parsed.data.tiktokUrl,
      pageConnectionId: parsed.data.pageConnectionId,
      rightsAttested: parsed.data.rightsAttested,
    });
    return Response.json({ job: { id: job.id, status: job.status } }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
