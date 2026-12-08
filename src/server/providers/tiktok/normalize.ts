import { ApiErrorCode } from '@/server/constants';
import { AppError } from '@/server/lib/errors';

const TIKTOK_HOSTS = new Set([
  'tiktok.com',
  'www.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
  'm.tiktok.com',
]);

export async function normalizeTikTokUrl(input: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new AppError(ApiErrorCode.InvalidUrl, 'Not a valid URL');
  }

  const host = url.hostname.toLowerCase();
  const allowed = [...TIKTOK_HOSTS].some(
    (h) => host === h || host.endsWith(`.${h}`),
  );
  if (!allowed && !host.includes('tiktok.com')) {
    throw new AppError(ApiErrorCode.InvalidUrl, 'URL must be a TikTok link');
  }

  if (host.startsWith('vm.') || host.startsWith('vt.')) {
    const expanded = await expandShortUrl(url.toString());
    return stripTracking(expanded);
  }

  return stripTracking(url.toString());
}

export function extractTikTokVideoId(url: string): string | null {
  const match = url.match(/\/video\/(\d+)/);
  return match?.[1] ?? null;
}

async function expandShortUrl(shortUrl: string): Promise<string> {
  try {
    const res = await fetch(shortUrl, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': 'tiktok-fb-publisher/0.1' },
      signal: AbortSignal.timeout(15_000),
    });
    return res.url || shortUrl;
  } catch {
    throw new AppError(
      ApiErrorCode.NormalizeFailed,
      'Could not expand short TikTok URL. Paste the full video URL.',
      400,
    );
  }
}

function stripTracking(url: string): string {
  const u = new URL(url);
  u.search = '';
  u.hash = '';
  return u.toString();
}
