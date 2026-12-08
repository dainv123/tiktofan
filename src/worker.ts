import { config } from 'dotenv';
import { Worker } from 'bullmq';
import { JobName, QueueName } from '@/server/constants';
import { redisConnection } from '@/server/queue/queue';
import { runPrepareJob, runPublishJob } from '@/server/services/jobs';

config({ path: '.env.local' });
config();

type PreparePayload = { jobId: string };
type PublishPayload = { jobId: string; pageConnectionId: string };

const worker = new Worker(
  QueueName.Jobs,
  async (job) => {
    switch (job.name) {
      case JobName.Prepare: {
        const data = job.data as PreparePayload;
        console.log(`[worker] prepare ${data.jobId}`);
        await runPrepareJob(data.jobId);
        return;
      }
      case JobName.Publish: {
        const data = job.data as PublishPayload;
        console.log(`[worker] publish ${data.jobId}`);
        await runPublishJob(data.jobId, data.pageConnectionId);
        return;
      }
      default:
        console.warn(`[worker] unknown job ${job.name}`);
    }
  },
  { connection: redisConnection(), concurrency: 2 },
);

worker.on('failed', (job, err) => {
  console.error(`[worker] failed ${job?.name} ${job?.id}`, err);
});

worker.on('ready', () => {
  console.log('[worker] ready');
});

async function shutdown() {
  await worker.close();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
