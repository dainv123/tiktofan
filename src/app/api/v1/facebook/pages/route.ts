import { requireUser } from '@/server/auth/session';
import { ApiErrorCode } from '@/server/constants';
import { AppError, jsonError } from '@/server/lib/errors';
import {
  disconnectPage,
  listPageConnections,
} from '@/server/services/jobs';

export async function GET() {
  try {
    const { userId } = await requireUser();
    const pages = await listPageConnections(userId);
    return Response.json({ pages });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId } = await requireUser();
    const url = new URL(req.url);
    const connectionId = url.searchParams.get('connectionId');
    if (!connectionId) {
      throw new AppError(ApiErrorCode.BadRequest, 'connectionId required');
    }
    await disconnectPage(userId, connectionId);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
