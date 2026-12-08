import { getIronSession, type SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { ApiErrorCode } from '@/server/constants';
import { getDb } from '@/server/db/client';
import { users } from '@/server/db/schema';
import { getEnv } from '@/server/lib/env';
import { AppError } from '@/server/lib/errors';

export type SessionData = {
  userId?: string;
  email?: string;
  isLoggedIn: boolean;
};

export function sessionOptions(): SessionOptions {
  return {
    password: getEnv().SESSION_SECRET,
    cookieName: 'tiktok_fb_session',
    cookieOptions: {
      secure: getEnv().NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    },
  };
}

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions());
}

export async function requireUser() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) {
    throw new AppError(ApiErrorCode.Unauthorized, 'Login required', 401);
  }
  return { userId: session.userId, email: session.email!, session };
}

export async function ensureOperatorUser(email: string) {
  const db = getDb();
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing[0]) return existing[0];
  const inserted = await db.insert(users).values({ email }).returning();
  return inserted[0];
}

export async function loginWithPassword(password: string) {
  const env = getEnv();
  if (password !== env.OPERATOR_PASSWORD) {
    throw new AppError(ApiErrorCode.Unauthorized, 'Invalid credentials', 401);
  }
  const user = await ensureOperatorUser(env.OPERATOR_EMAIL);
  const session = await getSession();
  session.userId = user.id;
  session.email = user.email;
  session.isLoggedIn = true;
  await session.save();
  return user;
}

export async function logout() {
  const session = await getSession();
  session.destroy();
}
