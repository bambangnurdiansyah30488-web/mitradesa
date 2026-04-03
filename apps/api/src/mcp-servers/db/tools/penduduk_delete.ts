import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk, suratSubmission, auditLog } from "../../../db/schema";
import { eq, and, isNull, notInArray } from "drizzle-orm";

export function pendudukDeleteTool(server: McpServer) {
  server.tool(
    "penduduk_delete",
    "Soft delete penduduk (tidak bisa dihapus jika ada surat aktif)",
    {
      tenantId: z.string().uuid(),
      id: z.string().uuid(),
      deletedBy: z.string().uuid(),
    },
    async ({ tenantId, id, deletedBy }) => {
      // FIX: verify the record exists and is not already soft-deleted
      // before running any further checks. Previously the delete would run
      // against 0 rows but still write an audit log entry.
      const existing = await db
        .select({ id: penduduk.id })
        .from(penduduk)
        .where(
          and(
            eq(penduduk.id, id),
            eq(penduduk.tenantId, tenantId),
            isNull(penduduk.deletedAt)
          )
        )
        .limit(1);

      if (existing.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "NOT_FOUND",
                message: "Penduduk tidak ditemukan atau sudah dihapus",
              }),
            },
          ],
        };
      }

      // 1. Cek tidak ada submission aktif
      const activeSurat = await db
        .select({ id: suratSubmission.id })
        .from(suratSubmission)
        .where(
          and(
            eq(suratSubmission.pendudukId, id),
            eq(suratSubmission.tenantId, tenantId),
            notInArray(suratSubmission.status, ["SELESAI", "DITOLAK"])
          )
        )
        .limit(1);

      if (activeSurat.length > 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "FORBIDDEN",
                message: "Penduduk memiliki surat aktif yang belum selesai",
              }),
            },
          ],
        };
      }

      // 2. Soft delete
      await db
        .update(penduduk)
        .set({ deletedAt: new Date() })
        .where(
          and(
            eq(penduduk.id, id),
            eq(penduduk.tenantId, tenantId),
            isNull(penduduk.deletedAt)
          )
        );

      // 3. Audit log — only written after confirming the record exists
      await db.insert(auditLog).values({
        tenantId,
        userId: deletedBy,
        action: "DELETE_PENDUDUK",
        entityType: "penduduk",
        entityId: id,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, data: { id, deleted: true } }),
          },
        ],
      };
    }
  );
}
