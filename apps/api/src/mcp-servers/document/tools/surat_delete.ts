import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratSubmission } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function suratDeleteTool(server: McpServer) {
  server.tool(
    "surat_delete",
    "Hapus data draft surat",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
      deletedBy: z.string().uuid(),
      deletedByRole: z.string(),
    },
    async ({ tenantId, submissionId, deletedBy, deletedByRole }) => {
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

      if (status !== "DRAFT" && status !== "DITOLAK" && deletedByRole !== "SUPER_ADMIN") {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, error: "FORBIDDEN", message: "Hanya SUPER_ADMIN yang bisa menghapus surat yang sudah diproses atau disetujui" }) }]
        };
      }

      await db
        .delete(suratSubmission)
        .where(eq(suratSubmission.id, submissionId));

      await recordAudit({
        tenantId,
        userId: deletedBy,
        action: "DELETE_SURAT",
        entityType: "surat_submission",
        entityId: submissionId,
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, message: "Surat berhasil dihapus" }) }]
      };
    }
  );
}
