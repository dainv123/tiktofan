import {
  ApiErrorCode,
  TikTokProviderName,
  WatermarkState,
} from '@/server/constants';
import { getEnv } from '@/server/lib/env';
import { AppError } from '@/server/lib/errors';
import {
  extractTikTokVideoId,
  normalizeTikTokUrl,
} from '@/server/providers/tiktok/normalize';
import type {
  TikTokProvider,
  TikTokResolvedMedia,
} from '@/server/providers/tiktok/types';

type TikwmResponse = {
  code: number;
  msg?: string;
  data?: {
    id?: string;
    title?: string;
    play?: string;
    wmplay?: string;
    hdplay?: string;
    cover?: string;
    duration?: number;
    author?: { unique_id?: string; nickname?: string };
  };
};

export class TikwmProvider implements TikTokProvider {
  readonly name = TikTokProviderName.Tikwm;

  normalizeUrl(input: string): Promise<string> {
    return normalizeTikTokUrl(input);
  }

  async resolve(url: string): Promise<TikTokResolvedMedia> {
    const canonicalUrl = await this.normalizeUrl(url);
    const base = getEnv().TIKTOK_PROVIDER_API_BASE.replace(/\/$/, '');
    const endpoint = `${base}/api/?url=${encodeURIComponent(canonicalUrl)}&hd=1`;

    const res = await fetch(endpoint, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'tiktok-fb-publisher/0.1',
      },
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      throw new AppError(
        ApiErrorCode.ResolveFailed,
        `TikTok provider HTTP ${res.status}`,
        502,
      );
    }

    const body = (await res.json()) as TikwmResponse;
    if (body.code !== 0 || !body.data) {
      throw new AppError(
        ApiErrorCode.ResolveFailed,
        body.msg || 'Could not resolve TikTok media',
        502,
        body,
      );
    }

    const mediaUrl = body.data.hdplay || body.data.play || body.data.wmplay;
    if (!mediaUrl) {
      throw new AppError(
        ApiErrorCode.ResolveFailed,
        'Provider returned no media URL',
        502,
      );
    }

    const watermark =
      body.data.hdplay || body.data.play
        ? WatermarkState.None
        : body.data.wmplay
          ? WatermarkState.Present
          : WatermarkState.Unknown;

    const videoId =
      body.data.id ||
      extractTikTokVideoId(canonicalUrl) ||
      `unknown-${Date.now()}`;

    return {
      canonicalUrl,
      videoId,
      caption: body.data.title?.trim() || '',
      authorHandle: body.data.author?.unique_id,
      thumbnailUrl: body.data.cover,
      durationSec: body.data.duration,
      mediaUrl,
      watermark,
      providerName: this.name,
    };
  }
}
