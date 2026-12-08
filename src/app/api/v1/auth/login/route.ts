import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireUser, loginWithPassword, logout } from '@/server/auth/session';
import { jsonError, AppError } from '@/server/lib/errors';
import { ApiErrorCode } from '@/server/constants';

const bodySchema = z.object({
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      throw new AppError(ApiErrorCode.BadRequest, 'Password required');
    }
    const user = await loginWithPassword(parsed.data.password);
    return Response.json({ user: { id: user.id, email: user.email } });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE() {
  try {
    await requireUser();
    await logout();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
