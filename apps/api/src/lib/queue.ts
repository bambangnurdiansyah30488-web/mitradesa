import { Queue, QueueOptions } from "bullmq";
import IORedis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// Graceful Redis connection
export const redisConnection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
  retryStrategy(times) {
    if (times > 3) return null; // Stop after 3 retries
    return Math.min(times * 3000, 15000);
  },
});

let isRedisUp = false;
let redisErrorLogged = false;

redisConnection.on("error", (err) => {
  isRedisUp = false;
  if (!redisErrorLogged) {
    console.warn(`[Redis] Connection failed (${REDIS_URL}):`, err.message);
    redisErrorLogged = true;
  }
});

redisConnection.on("connect", () => {
  isRedisUp = true;
  redisErrorLogged = false;
  console.log("[Redis] Connected Successfully");
});

// Helper to provide safe Queue options
const defaultQueueOptions: QueueOptions = {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: true,
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  },
};

// BullMQ Queue instances
export const pdfQueue = new Queue("pdf-generation", defaultQueueOptions);
export const notificationQueue = new Queue("notification", defaultQueueOptions);

// Prevent BullMQ from logging "Unhandled error event" to stderr
pdfQueue.on("error", () => {});
notificationQueue.on("error", () => {});

/**
 * Check if the specialized queue is available
 */
export async function isQueueAvailable(): Promise<boolean> {
  if (!isRedisUp) return false;
  try {
    const client = await redisConnection.connect().catch(() => null);
    return !!client;
  } catch {
    return false;
  }
}

export type PdfJobData = {
  submissionId: string;
  tenantId: string;
};

export type NotificationJobData = {
  tenantId: string;
  phone: string;
  message: string;
  submissionId?: string;
};
