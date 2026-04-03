import "dotenv/config";
import { Worker } from "bullmq";
import { redisConnection, type PdfJobData } from "../lib/queue";
import { db } from "../db/client";
import {
  suratSubmission,
  suratTemplate,
  penduduk,
  generatedDocument,
} from "../db/schema";
import { eq } from "drizzle-orm";
import { renderPdf, injectTemplate } from "../lib/pdf";
import path from "path";
import QRCode from "qrcode";

// FIX: validate env before starting worker
if (!process.env.STORAGE_PATH) {
  console.error("❌ STORAGE_PATH env var is required");
  process.exit(1);
}

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

console.log("[PDF Worker] Starting V9.1 (Digital Seal Ready)...");

const worker = new Worker<PdfJobData>(
  "pdf-generation",
  async (job) => {
    const { submissionId, tenantId } = job.data;
    console.log(
      `[PDF Worker] Processing job ${job.id}: submissionId=${submissionId}`,
    );

    const rows = await db
      .select({
        submissionData: suratSubmission.data,
        nomorSurat: suratSubmission.nomorSurat,
        htmlTemplate: suratTemplate.htmlTemplate,
        templateName: suratTemplate.name,
        pendudukNama: penduduk.nama,
        pendudukDusun: penduduk.dusun,
        pendudukRt: penduduk.rt,
        pendudukRw: penduduk.rw,
        pendudukDesa: penduduk.desa,
        pendudukKecamatan: penduduk.kecamatan,
        pendudukKabupaten: penduduk.kabupaten,
        pendudukProvinsi: penduduk.provinsi,
        pendudukTanggalLahir: penduduk.tanggalLahir,
      })
      .from(suratSubmission)
      .leftJoin(suratTemplate, eq(suratSubmission.templateId, suratTemplate.id))
      .leftJoin(penduduk, eq(suratSubmission.pendudukId, penduduk.id))
      .where(eq(suratSubmission.id, submissionId))
      .limit(1);

    if (rows.length === 0)
      throw new Error(`Submission ${submissionId} tidak ditemukan`);

    const r = rows[0];

    const addressParts = [
      [r.pendudukRt, r.pendudukRw].filter(Boolean).length > 0
        ? `RT ${r.pendudukRt || "-"} / RW ${r.pendudukRw || "-"}`
        : null,
      r.pendudukDusun,
      r.pendudukDesa,
      r.pendudukKecamatan,
      r.pendudukKabupaten,
      r.pendudukProvinsi,
    ].filter(Boolean);

    const pendudukAlamat = addressParts.join(", ");

    if (!r.htmlTemplate) {
      throw new Error(`Template HTML null untuk submission ${submissionId}`);
    }

    // --- Generate Digital Seal (QR Code) ---
    const verifyUrl = `${FRONTEND_URL}/v/${submissionId}`;
    const qrBuffer = await QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 120,
      color: { dark: "#1A1A1A", light: "#FFFFFF" },
    });

    const mergedData: Record<string, unknown> = {
      ...(r.submissionData as object),
      NAMA: r.pendudukNama,
      ALAMAT: pendudukAlamat,
      TANGGAL_LAHIR: r.pendudukTanggalLahir,
      TITLE_SURAT: r.templateName?.toUpperCase() || "SURAT KETERANGAN",
      NOMOR_SURAT: r.nomorSurat || "Draft/Menunggu",
      QR_SEAL: `<img src="${qrBuffer}" style="width: 100px; height: 100px; filter: contrast(150%);" />`,
      VERIFY_URL: verifyUrl,
    };

    const html = injectTemplate(r.htmlTemplate, mergedData);
    const storageBase = process.env.STORAGE_PATH!;
    const outputDir = path.join(storageBase, tenantId, "surat");
    const filePath = await renderPdf({
      html,
      outputDir,
      filename: `${submissionId}.pdf`,
    });

    await db
      .insert(generatedDocument)
      .values({ submissionId, filePath })
      .onConflictDoUpdate({
        target: generatedDocument.submissionId,
        set: { filePath, generatedAt: new Date() },
      });

    console.log(`[PDF Worker] Done: ${submissionId} (with QR SEAL)`);

    return { submissionId };
  },
  { connection: redisConnection, concurrency: 3 },
);

worker.on("failed", (job, err) => {
  console.error(`[PDF Worker] Job ${job?.id} failed:`, err.message);
});

worker.on("completed", (job) => {
  console.log(`[PDF Worker] Job ${job.id} completed`);
});

const shutdown = async () => {
  console.log("[PDF Worker] SIGTERM received, closing gracefully...");
  await worker.close();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
