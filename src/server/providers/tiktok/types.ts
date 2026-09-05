import type { WatermarkState } from '@/server/constants';

export interface TikTokResolvedMedia {
  canonicalUrl: string;
  videoId: string;
  caption: string;
  authorHandle?: string;
  thumbnailUrl?: string;
  durationSec?: number;
  mediaUrl: string;
  mediaHeaders?: Record<string, string>;
  watermark: WatermarkState;
  providerName: string;
}

export interface TikTokProvider {
  readonly name: string;
  normalizeUrl(input: string): Promise<string>;
  resolve(url: string): Promise<TikTokResolvedMedia>;
}
