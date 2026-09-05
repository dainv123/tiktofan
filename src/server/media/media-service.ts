import { createHash } from 'crypto';
import { createWriteStream } from 'fs';
import { mkdir, unlink, stat } from 'fs/promises';
import path from 'path';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';
import { ApiErrorCode, StorageDriver } from '@/server/constants';
import { getEnv } from '@/server/lib/env';
import { AppError } from '@/server/lib/errors';

export interface StoredAsset {
  storageKey: string;
  absolutePath: string;
  byteSize: number;
  checksumSha256: string;
  contentType: string;
}

export class MediaService {
  private localDir(): string {
    return path.resolve(getEnv().STORAGE_LOCAL_DIR);
  }

  async ensureLocalDir() {
    if (getEnv().STORAGE_DRIVER === StorageDriver.Local) {
      await mkdir(this.localDir(), { recursive: true });
    }
  }

  storageKeyForJob(jobId: string): string {
    return `assets/${jobId}.mp4`;
  }

  absolutePath(storageKey: string): string {
    if (getEnv().STORAGE_DRIVER !== StorageDriver.Local) {
      throw new AppError(
        ApiErrorCode.BadRequest,
        'Only local storage is implemented in MVP',
        500,
      );
    }
    return path.join(this.localDir(), storageKey);
  }

  async downloadToStorage(input: {
    jobId: string;
    mediaUrl: string;
    headers?: Record<string, string>;
  }): Promise<StoredAsset> {
    await this.ensureLocalDir();
    const storageKey = this.storageKeyForJob(input.jobId);
    const absolutePath = this.absolutePath(storageKey);
    await mkdir(path.dirname(absolutePath), { recursive: true });

    const res = await fetch(input.mediaUrl, {
      headers: {
        'User-Agent': 'tiktok-fb-publisher/0.1',
        ...(input.headers ?? {}),
      },
      signal: AbortSignal.timeout(120_000),
    });

    if (!res.ok || !res.body) {
      throw new AppError(
        ApiErrorCode.DownloadFailed,
        `Media download failed (${res.status})`,
        502,
      );
    }

    const contentLength = Number(res.headers.get('content-length') || 0);
    const maxBytes = getEnv().MAX_VIDEO_BYTES;
    if (contentLength > maxBytes) {
      throw new AppError(
        ApiErrorCode.DownloadFailed,
        `Video exceeds max size (${maxBytes} bytes)`,
        400,
      );
    }

    const hash = createHash('sha256');
    let byteSize = 0;
    const nodeStream = Readable.fromWeb(
      res.body as import('stream/web').ReadableStream,
    );

    nodeStream.on('data', (chunk: Buffer) => {
      byteSize += chunk.length;
      hash.update(chunk);
      if (byteSize > maxBytes) {
        nodeStream.destroy(
          new AppError(
            ApiErrorCode.DownloadFailed,
            `Video exceeds max size (${maxBytes} bytes)`,
            400,
          ),
        );
      }
    });

    try {
      await pipeline(nodeStream, createWriteStream(absolutePath));
    } catch (err) {
      await unlink(absolutePath).catch(() => undefined);
      if (err instanceof AppError) throw err;
      throw new AppError(
        ApiErrorCode.DownloadFailed,
        'Failed while writing media to disk',
        502,
        err,
      );
    }

    const fileStat = await stat(absolutePath);
    return {
      storageKey,
      absolutePath,
      byteSize: fileStat.size,
      checksumSha256: hash.digest('hex'),
      contentType: res.headers.get('content-type') || 'video/mp4',
    };
  }

  async delete(storageKey: string): Promise<void> {
    const absolutePath = this.absolutePath(storageKey);
    await unlink(absolutePath).catch(() => undefined);
  }
}

export const mediaService = new MediaService();
