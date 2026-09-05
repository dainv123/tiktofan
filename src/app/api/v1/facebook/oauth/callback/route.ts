import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { requireUser } from '@/server/auth/session';
import { getEnv } from '@/server/lib/env';
import { jsonError, AppError } from '@/server/lib/errors';
import { ApiErrorCode } from '@/server/constants';
import { facebookPublisher } from '@/server/publishers/facebook/facebook-publisher';
import { saveFacebookPagesForUser } from '@/server/services/jobs';

export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireUser();
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const cookieStore = await cookies();
    const expected = cookieStore.get('fb_oauth_state')?.value;
    cookieStore.delete('fb_oauth_state');

    if (!code || !state || !expected || state !== expected) {
      throw new AppError(ApiErrorCode.BadRequest, 'Invalid OAuth state');
    }

    const userToken = await facebookPublisher.exchangeCode(code);
    const pages = await facebookPublisher.listPages(userToken);
    if (pages.length === 0) {
      throw new AppError(
        ApiErrorCode.FacebookNotConnected,
        'No Facebook Pages available for this account',
      );
    }
    await saveFacebookPagesForUser(userId, pages);
    return Response.redirect(
      `${getEnv().APP_BASE_URL}/settings/connections?connected=1`,
      302,
    );
  } catch (error) {
    const message =
      error instanceof Error ? encodeURIComponent(error.message) : 'oauth_failed';
    return Response.redirect(
      `${getEnv().APP_BASE_URL}/settings/connections?error=${message}`,
      302,
    );
  }
}
