import "dotenv/config";
import { Worker } from "bullmq";
import { redisConnection, type NotificationJobData } from "../lib/queue";
import { sendWhatsApp } from "../lib/fonnte";

console.log("[Notification Worker] Starting...");

const worker = new Worker<NotificationJobData>(
  "notification",
  async (job) => {
    const { phone, message, submissionId } = job.data;
    console.log(
      `[Notification Worker] Sending to ${phone}, submissionId=${submissionId}`
    );

    await sendWhatsApp({ phone, message });
    console.log(`[Notification Worker] Sent to ${phone}`);
  },
  { connection: redisConnection, concurrency: 5 }
);

worker.on("failed", (job, err) => {
  console.error(`[Notification Worker] Job ${job?.id} failed:`, err.message);
});

worker.on("completed", (job) => {
  console.log(`[Notification Worker] Job ${job.id} completed`);
});

// FIX: graceful shutdown — mirrors pattern from pdf-generation.worker.ts
process.on("SIGTERM", async () => {
  console.log("[Notification Worker] SIGTERM received, closing gracefully...");
  await worker.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("[Notification Worker] SIGINT received, closing gracefully...");
  await worker.close();
  process.exit(0);
});
