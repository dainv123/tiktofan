import { config } from 'dotenv';
import { getTikTokProvider } from '../server/providers/tiktok/factory';

config({ path: '.env.local' });
config();

async function main() {
  const url = process.argv[2];
  if (!url) {
    console.error('Usage: pnpm spike:tiktok <tiktok-url>');
    process.exit(1);
  }
  const provider = getTikTokProvider();
  const normalized = await provider.normalizeUrl(url);
  console.log('normalized:', normalized);
  const resolved = await provider.resolve(normalized);
  console.log(
    JSON.stringify(
      {
        videoId: resolved.videoId,
        authorHandle: resolved.authorHandle,
        watermark: resolved.watermark,
        providerName: resolved.providerName,
        caption: resolved.caption.slice(0, 120),
        mediaUrl: resolved.mediaUrl.slice(0, 80) + '...',
        durationSec: resolved.durationSec,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
