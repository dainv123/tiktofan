import { spawn } from 'child_process';
import { ApiErrorCode, WatermarkState } from '@/server/constants';
import { getEnv } from '@/server/lib/env';
import { AppError } from '@/server/lib/errors';
import {
  extractTikTokVideoId,
  normalizeTikTokUrl,
} from '@/server/providers/tiktok/normalize';
import { TikwmProvider } from '@/server/providers/tiktok/tikwm';
import type {
  TikTokProvider,
  TikTokResolvedMedia,
} from '@/server/providers/tiktok/types';

type YtDlpJson = {
  id?: string;
  title?: string;
  description?: string;
  uploader?: string;
  uploader_id?: string;
  thumbnail?: string;
  duration?: number;
  url?: string;
  webpage_url?: string;
  formats?: Array<{
    url?: string;
    vcodec?: string;
    acodec?: string;
    ext?: string;
  }>;
};

/** Optional provider: shells out to `yt-dlp` if installed on PATH. */
export class YtDlpProvider implements TikTokProvider {
  readonly name = 'yt-dlp';

  normalizeUrl(input: string): Promise<string> {
    return normalizeTikTokUrl(input);
  }

  async resolve(url: string): Promise<TikTokResolvedMedia> {
    const canonicalUrl = await this.normalizeUrl(url);
    const raw = await runYtDlpJson(canonicalUrl);
    const mediaUrl =
      raw.url ||
      raw.formats?.find((f) => f.ext === 'mp4' && f.url)?.url ||
      raw.formats?.find((f) => f.url)?.url;

    if (!mediaUrl) {
      throw new AppError(
        ApiErrorCode.ResolveFailed,
        'yt-dlp returned no media URL',
        502,
        raw,
      );
    }

    return {
      canonicalUrl: raw.webpage_url || canonicalUrl,
      videoId: raw.id || extractTikTokVideoId(canonicalUrl) || `yt-${Date.now()}`,
      caption: (raw.description || raw.title || '').trim(),
      authorHandle: raw.uploader_id || raw.uploader,
      thumbnailUrl: raw.thumbnail,
      durationSec: raw.duration,
      mediaUrl,
      watermark: WatermarkState.Unknown,
      providerName: this.name,
    };
  }
}

function runYtDlpJson(url: string): Promise<YtDlpJson> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'yt-dlp',
      ['-J', '--no-download', '--no-warnings', url],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => {
      stdout += String(c);
    });
    child.stderr.on('data', (c) => {
      stderr += String(c);
    });
    child.on('error', (err) => {
      reject(
        new AppError(
          ApiErrorCode.ResolveFailed,
          'yt-dlp is not installed or not on PATH',
          500,
          err,
        ),
      );
    });
    child.on('close', (code) => {
      if (code !== 0) {
        reject(
          new AppError(
            ApiErrorCode.ResolveFailed,
            stderr.trim() || `yt-dlp exited ${code}`,
            502,
          ),
        );
        return;
      }
      try {
        resolve(JSON.parse(stdout) as YtDlpJson);
      } catch (err) {
        reject(
          new AppError(
            ApiErrorCode.ResolveFailed,
            'yt-dlp returned invalid JSON',
            502,
            err,
          ),
        );
      }
    });
  });
}

export function createTikTokProvider(name: string): TikTokProvider {
  switch (name) {
    case 'yt-dlp':
      return new YtDlpProvider();
    case 'tikwm':
    case 'provider_x':
    default:
      return new TikwmProvider();
  }
}

export function getTikTokProvider(): TikTokProvider {
  return createTikTokProvider(getEnv().TIKTOK_PROVIDER);
}
