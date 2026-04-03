import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratSubmission } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function suratUpdateTool(server: McpServer) {
  server.tool(
    "surat_update",
    "Ubah data detail / catatan surat",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
      catatan: z.string().optional(),
      updatedBy: z.string().uuid(),
    },
    async ({ tenantId, submissionId, catatan, updatedBy }) => {
      const submissions = await db
        .select()
        .from(suratSubmission)
        .where(
          and(
            eq(suratSubmission.id, submissionId),
            eq(suratSubmission.tenantId, tenantId)
          )
        )
        .limit(1);

      if (submissions.length === 0) {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, error: "NOT_FOUND", message: "Surat tidak ditemukan" }) }]
        };
      }

      const status = submissions[0].status;

      if (status !== "DRAFT" && status !== "DITOLAK") {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, error: "FORBIDDEN", message: "Hanya surat DRAFT atau DITOLAK yang bisa diubah catatannya" }) }]
        };
      }

      // Preserve existing data, modify 'catatan'
      const existingData = (submissions[0].data as Record<string, any>) || {};
      const newData = { ...existingData };
      if (catatan !== undefined) {
          newData.catatan = catatan;
      }

      await db
        .update(suratSubmission)
        .set({ data: newData, updatedAt: new Date() })
        .where(eq(suratSubmission.id, submissionId));

      await recordAudit({
        tenantId,
        userId: updatedBy,
        action: "UPDATE_SURAT",
        entityType: "surat_submission",
        entityId: submissionId,
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, message: "Catatan surat berhasil diubah" }) }]
      };
    }
  );
}
