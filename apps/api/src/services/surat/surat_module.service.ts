import { SuratModuleRepository } from "./surat_module.repository";
import {
  pdfQueue,
  notificationQueue,
  isQueueAvailable,
} from "../../lib/queue";

type SuratStatus = "DRAFT" | "VERIFIKASI" | "DITOLAK" | "SELESAI";

export class SuratModuleService {
  private repository = new SuratModuleRepository();

  async createDraft(
    tenantId: string,
    payload: { pendudukId: string; templateId: string; data: any },
  ) {
    const p = await this.repository.findPendudukById(
      payload.pendudukId,
      tenantId,
    );
    if (!p) throw new Error("Penduduk tidak ditemukan");

    const submission = await this.repository.createSubmission({
      tenantId,
      pendudukId: payload.pendudukId,
      templateId: payload.templateId,
      data: payload.data,
      status: "DRAFT",
    });

    await this.repository.createAuditLog({
      tenantId,
      action: "CREATE_DRAFT",
      entityType: "SURAT",
      entityId: submission.id,
      userId: tenantId,
    });

    return submission;
  }

  async submit(tenantId: string, id: string) {
    const submission = await this.repository.findSubmissionById(id, tenantId);
    if (!submission) throw new Error("Surat tidak ditemukan");
    if (submission.status !== "DRAFT")
      throw new Error("Status tidak valid untuk submit");

    const updated = await this.repository.updateSubmissionStatus(
      id,
      tenantId,
      "VERIFIKASI",
    );

    await this.repository.createAuditLog({
      tenantId,
      action: "SUBMIT",
      entityType: "SURAT",
      entityId: id,
      userId: tenantId,
    });

    // Notify resident about submission
    this.sendNotification(id, "SUBMITTED").catch(console.error);

    return updated;
  }

  async verify(
    tenantId: string,
    id: string,
    approved: boolean,
    userId: string,
  ) {
    const submission = await this.repository.findSubmissionById(id, tenantId);
    if (!submission) throw new Error("Surat tidak ditemukan");
    if (submission.status !== "VERIFIKASI")
      throw new Error("Hanya surat dalam verifikasi yang bisa di-verify");

    if (!approved) {
      const updated = await this.repository.updateSubmissionStatus(
        id,
        tenantId,
        "DITOLAK",
      );
      await this.repository.createAuditLog({
        tenantId,
        action: "REJECT",
        entityType: "SURAT",
        entityId: id,
        userId,
      });
      // Notify Rejection
      this.sendNotification(id, "REJECTED").catch(console.error);
      return updated;
    }

    await this.repository.createAuditLog({
      tenantId,
      action: "VERIFY",
      entityType: "SURAT",
      entityId: id,
      userId,
    });

    return submission;
  }

  async approve(tenantId: string, id: string, userId: string) {
    const submission = await this.repository.findSubmissionById(id, tenantId);
    if (!submission) throw new Error("Surat tidak ditemukan");
    if (submission.status !== "VERIFIKASI")
      throw new Error("Hanya status VERIFIKASI yang bisa di-approve");

    const updated = await this.repository.updateSubmissionStatus(
      id,
      tenantId,
      "SELESAI",
    );

    await this.repository.createAuditLog({
      tenantId,
      action: "APPROVE",
      entityType: "SURAT",
      entityId: id,
      userId,
    });

    // 1. Enqueue PDF generation via BullMQ worker (non-blocking)
    await this.enqueuePdfGeneration(id, tenantId);

    // 2. Notify Completion
    this.sendNotification(id, "COMPLETED").catch(console.error);

    return updated;
  }

  async verifyPublic(id: string) {
    const result = await this.repository.findSubmissionWithPenduduk(id);
    if (!result) return { valid: false };
    if (result.submission.status !== "SELESAI") return { valid: false };

    return {
      valid: true,
      nama: result.penduduk.nama,
      jenis_surat: result.submission.templateId,
      tanggal: result.submission.createdAt,
      status: result.submission.status,
    };
  }

  async getById(id: string, tenantId: string) {
    const result = await this.repository.findSubmissionWithPenduduk(id);
    if (!result || result.submission.tenantId !== tenantId) return null;
    return result;
  }

  async listSubmissions(tenantId: string, status?: string) {
    return await this.repository.findAllSubmissions(tenantId, status);
  }

  // --- ASYNC QUEUE DISPATCHERS ---

  /**
   * Enqueue a PDF generation job to the BullMQ pdf-generation worker.
   * The worker handles: template rendering, QR code seal, PDF output, and DB persistence.
   * Falls back gracefully if Redis/queue is unavailable.
   */
  private async enqueuePdfGeneration(
    submissionId: string,
    tenantId: string,
  ): Promise<void> {
    try {
      const queueReady = await isQueueAvailable();
      if (!queueReady) {
        console.warn(
          `[SuratService] PDF queue unavailable — skipping PDF generation for ${submissionId}. ` +
            `Document can be regenerated manually once Redis is online.`,
        );
        return;
      }

      await pdfQueue.add(
        "generate-pdf",
        { submissionId, tenantId },
        {
          jobId: `pdf-${submissionId}`,
          removeOnComplete: true,
          attempts: 3,
          backoff: { type: "exponential", delay: 5000 },
        },
      );

      console.log(
        `[SuratService] PDF generation enqueued for submission ${submissionId}`,
      );
    } catch (err) {
      console.error(
        `[SuratService] Failed to enqueue PDF generation for ${submissionId}:`,
        err,
      );
    }
  }

  private async sendNotification(
    submissionId: string,
    stage: "SUBMITTED" | "COMPLETED" | "REJECTED",
  ) {
    const result =
      await this.repository.findSubmissionWithPenduduk(submissionId);
    if (!result || !result.penduduk.phone) return;

    let message = "";
    if (stage === "SUBMITTED") {
      message = `Halo ${result.penduduk.nama}, pengajuan surat Anda telah diterima dan sedang dalam proses verifikasi. ID Tracking: ${submissionId}.`;
    } else if (stage === "COMPLETED") {
      message = `Halo ${result.penduduk.nama}, surat Anda telah SELESAI dan ditandatangani secara digital. Silakan unduh di kantor desa atau cek portal. ID: ${submissionId}`;
    } else if (stage === "REJECTED") {
      message = `Halo ${result.penduduk.nama}, permohonan surat Anda dengan ID ${submissionId} belum dapat disetujui. Silakan hubungi admin desa untuk informasi lebih lanjut.`;
    }

    try {
      await notificationQueue.add("send-whatsapp", {
        tenantId: result.submission.tenantId,
        phone: result.penduduk.phone,
        message,
        submissionId,
      });
    } catch (err) {
      console.error("Failed enqueueing WhatsApp notification:", err);
    }
  }
}
