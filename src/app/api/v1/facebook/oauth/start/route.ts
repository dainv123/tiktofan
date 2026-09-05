import { requireUser } from '@/server/auth/session';
import { facebookPublisher } from '@/server/publishers/facebook/facebook-publisher';
import { jsonError } from '@/server/lib/errors';
import { randomBytes } from 'crypto';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    await requireUser();
    const state = randomBytes(16).toString('hex');
    const cookieStore = await cookies();
    cookieStore.set('fb_oauth_state', state, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 600,
    });
    const url = facebookPublisher.getOAuthUrl(state);
    return Response.redirect(url, 302);
  } catch (error) {
    return jsonError(error);
  }
}
