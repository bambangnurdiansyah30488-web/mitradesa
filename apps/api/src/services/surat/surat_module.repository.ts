import { db } from "../../db/client";
import { suratSubmission, auditLog, generatedDocument, penduduk, suratTemplate } from "../../db/schema";
import { eq, and, sql } from "drizzle-orm";

export class SuratModuleRepository {
  async findPendudukById(id: string, tenantId: string) {
    const result = await db
      .select()
      .from(penduduk)
      .where(and(eq(penduduk.id, id), eq(penduduk.tenantId, tenantId)))
      .limit(1);
    return result[0];
  }

  async findTemplateById(id: string, tenantId: string) {
    const result = await db
      .select()
      .from(suratTemplate)
      .where(and(eq(suratTemplate.id, id), eq(suratTemplate.tenantId, tenantId)))
      .limit(1);
    return result[0];
  }

  async createSubmission(data: {
    tenantId: string;
    pendudukId: string;
    templateId: string;
    data: any;
    status: "DRAFT" | "VERIFIKASI" | "DITOLAK" | "SELESAI";
  }) {
    const result = await db.insert(suratSubmission).values({
      ...data,
      id: crypto.randomUUID(),
    }).returning();
    return result[0];
  }

  async findSubmissionById(id: string, tenantId: string) {
    const result = await db
      .select()
      .from(suratSubmission)
      .where(and(eq(suratSubmission.id, id), eq(suratSubmission.tenantId, tenantId)))
      .limit(1);
    return result[0];
  }

  async updateSubmissionStatus(id: string, tenantId: string, status: string) {
    const result = await db
      .update(suratSubmission)
      .set({ status: status as any, updatedAt: new Date() })
      .where(and(eq(suratSubmission.id, id), eq(suratSubmission.tenantId, tenantId)))
      .returning();
    return result[0];
  }

  async createAuditLog(data: {
    tenantId: string;
    action: string;
    entityType: string;
    entityId: string;
    userId: string;
  }) {
    await db.insert(auditLog).values({
      ...data,
    });
  }

  async createGeneratedDocument(data: {
    submissionId: string;
    filePath: string;
    qrPath: string;
  }) {
    await db.insert(generatedDocument).values({
      ...data,
      id: crypto.randomUUID(),
    });
  }

  async findSubmissionWithPenduduk(id: string) {
    const result = await db
      .select({
        submission: suratSubmission,
        penduduk: penduduk,
      })
      .from(suratSubmission)
      .innerJoin(penduduk, eq(suratSubmission.pendudukId, penduduk.id))
      .where(eq(suratSubmission.id, id))
      .limit(1);
    return result[0];
  }

  async findAllSubmissions(tenantId: string, status?: string) {
    const conditions = [eq(suratSubmission.tenantId, tenantId)];
    if (status) {
      conditions.push(eq(suratSubmission.status, status as any));
    }

    return await db
      .select({
        submission: suratSubmission,
        penduduk: penduduk,
      })
      .from(suratSubmission)
      .innerJoin(penduduk, eq(suratSubmission.pendudukId, penduduk.id))
      .where(and(...conditions));
  }
}
