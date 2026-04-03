import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratSubmission, auditLog, roleEnum } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { pdfQueue } from "../../../lib/queue";
import { recordAudit } from "../../../lib/audit";
import { sql } from "drizzle-orm";
import { suratTemplate } from "../../../db/schema";

// Derived from DB enum — single source of truth, no literal duplication
const RoleSchema = z.enum(roleEnum.enumValues);

// ─── SUBMIT ──────────────────────────────────────────────────────────────────

export function suratSubmitTool(server: McpServer) {
  server.tool(
    "surat_submit",
    "Submit draft ke antrian verifikasi",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
      submittedBy: z.string(),
    },
    async ({ tenantId, submissionId, submittedBy }) => {
      const rows = await db
        .select()
        .from(suratSubmission)
        .where(and(eq(suratSubmission.id, submissionId), eq(suratSubmission.tenantId, tenantId)))
        .limit(1);

      if (rows.length === 0) return notFound();
      if (rows[0].status !== "DRAFT") return wrongStatus("DRAFT");

      await db
        .update(suratSubmission)
        .set({ status: "VERIFIKASI", updatedAt: new Date() })
        .where(eq(suratSubmission.id, submissionId));

      await recordAudit({
        tenantId,
        userId: submittedBy,
        action: "SUBMIT",
        entityType: "surat_submission",
        entityId: submissionId,
      });

      return ok({ submissionId, status: "VERIFIKASI" });
    }
  );
}

// ─── VERIFY ──────────────────────────────────────────────────────────────────

export function suratVerifyTool(server: McpServer) {
  server.tool(
    "surat_verify",
    "Verifikasi atau tolak surat (ADMIN/SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
      verifiedBy: z.string().uuid(),
      verifiedByRole: RoleSchema,
      action: z.enum(["APPROVE_VERIFY", "REJECT"]),
      catatan: z.string().optional(),
    },
    async ({ tenantId, submissionId, verifiedBy, verifiedByRole, action, catatan }) => {
      if (!["SUPER_ADMIN", "ADMIN"].includes(verifiedByRole)) {
        return err("FORBIDDEN", "Hanya ADMIN atau SUPER_ADMIN yang dapat memverifikasi surat");
      }

      const rows = await db
        .select()
        .from(suratSubmission)
        .where(and(eq(suratSubmission.id, submissionId), eq(suratSubmission.tenantId, tenantId)))
        .limit(1);

      if (rows.length === 0) return notFound();
      if (rows[0].status !== "VERIFIKASI") return wrongStatus("VERIFIKASI");

      if (action === "REJECT") {
        if (!catatan) return err("VALIDATION_ERROR", "Catatan wajib diisi jika menolak surat");
        const updatedData = { ...(rows[0].data as object), rejectionNote: catatan };
        await db
          .update(suratSubmission)
          .set({ status: "DITOLAK", data: updatedData, updatedAt: new Date() })
          .where(eq(suratSubmission.id, submissionId));

        await recordAudit({
          tenantId,
          userId: verifiedBy,
          action: "REJECT",
          entityType: "surat_submission",
          entityId: submissionId,
          payload: { catatan },
        });

        return ok({ submissionId, status: "DITOLAK" });
      }

      // APPROVE_VERIFY: status tetap VERIFIKASI (menunggu final approval SUPER_ADMIN)
      // FIX: was missing updatedAt update on APPROVE_VERIFY path
      await db
        .update(suratSubmission)
        .set({ updatedAt: new Date() })
        .where(eq(suratSubmission.id, submissionId));

      await recordAudit({
        tenantId,
        userId: verifiedBy,
        action: "VERIFY",
        entityType: "surat_submission",
        entityId: submissionId,
      });

      return ok({
        submissionId,
        status: "VERIFIKASI",
        message: "Diverifikasi, menunggu approval SUPER_ADMIN",
      });
    }
  );
}

// ─── APPROVE ─────────────────────────────────────────────────────────────────

export function suratApproveTool(server: McpServer) {
  server.tool(
    "surat_approve",
    "Final approval surat (SUPER_ADMIN only) → trigger PDF generation",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
      approvedBy: z.string().uuid(),
      approvedByRole: RoleSchema,
    },
    async ({ tenantId, submissionId, approvedBy, approvedByRole }) => {
      if (approvedByRole !== "SUPER_ADMIN") {
        return err("FORBIDDEN", "Hanya SUPER_ADMIN yang dapat menyetujui surat");
      }

       const rows = await db
        .select({
           status: suratSubmission.status,
           templateId: suratSubmission.templateId,
           templateCode: suratTemplate.code
         })
        .from(suratSubmission)
        .leftJoin(suratTemplate, eq(suratSubmission.templateId, suratTemplate.id))
        .where(and(eq(suratSubmission.id, submissionId), eq(suratSubmission.tenantId, tenantId)))
        .limit(1);

      if (rows.length === 0) return notFound();
      if (rows[0].status !== "VERIFIKASI") return wrongStatus("VERIFIKASI");

      return await db.transaction(async (tx) => {
        // Auto-Numbering Logic
        const romanMonths = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
        const currentMonth = new Date().getMonth();
        const romanMonth = romanMonths[currentMonth];
        const year = new Date().getFullYear();

        const tCode = rows[0].templateCode || "470";

        const countRes = await tx
           .select({ count: sql`count(*)` })
           .from(suratSubmission)
           .where(and(
             eq(suratSubmission.tenantId, tenantId), 
             eq(suratSubmission.templateId, rows[0].templateId),
             eq(suratSubmission.status, "SELESAI")
           ));

        const nextNum = Number(countRes[0].count) + 1;
        const padNum = String(nextNum).padStart(3, "0");

        const generatedNomor = `${tCode}/${padNum}/KDS.SRMB/${romanMonth}/${year}`;

        await tx
          .update(suratSubmission)
          .set({ 
            status: "SELESAI", 
            nomorUrut: nextNum,
            nomorSurat: generatedNomor, 
            updatedAt: new Date() 
          })
          .where(eq(suratSubmission.id, submissionId));

        // Enqueue PDF generation
        await pdfQueue.add("generate-pdf", { submissionId, tenantId });

        await recordAudit({
          tenantId,
          userId: approvedBy,
          action: "APPROVE",
          entityType: "surat_submission",
          entityId: submissionId,
        });

        return ok({
          submissionId,
          status: "SELESAI",
          message: "Surat disetujui, PDF sedang digenerate",
        });
      });
    }
  );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function ok(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify({ success: true, data }) }],
  };
}

function err(code: string, message: string) {
  return {
    content: [
      { type: "text" as const, text: JSON.stringify({ success: false, error: code, message }) },
    ],
  };
}

function notFound() {
  return err("NOT_FOUND", "Submission tidak ditemukan");
}

function wrongStatus(expected: string) {
  return err("VALIDATION_ERROR", `Status surat harus ${expected}`);
}
