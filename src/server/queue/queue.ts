import { Queue, type ConnectionOptions } from 'bullmq';
import IORedis from 'ioredis';
import { JobName, QueueName } from '@/server/constants';
import { getEnv } from '@/server/lib/env';

const globalForRedis = globalThis as unknown as {
  redis?: IORedis;
  jobQueue?: Queue;
};

export function getRedis(): IORedis {
  if (!globalForRedis.redis) {
    globalForRedis.redis = new IORedis(getEnv().REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }
  return globalForRedis.redis;
}

export function redisConnection(): ConnectionOptions {
  return getRedis();
}

export function getJobQueue(): Queue {
  if (!globalForRedis.jobQueue) {
    globalForRedis.jobQueue = new Queue(QueueName.Jobs, {
      connection: redisConnection(),
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 200,
      },
    });
  }
  return globalForRedis.jobQueue;
}

export async function enqueuePrepareJob(jobId: string) {
  await getJobQueue().add(
    JobName.Prepare,
    { jobId },
    {
      attempts: 1,
      jobId: `prepare-${jobId}`,
    },
  );
}

export async function enqueuePublishJob(
  jobId: string,
  pageConnectionId: string,
) {
  await getJobQueue().add(
    JobName.Publish,
    { jobId, pageConnectionId },
    {
      attempts: 2,
      backoff: { type: 'fixed', delay: 5000 },
      jobId: `publish-${jobId}-${Date.now()}`,
    },
  );
}
