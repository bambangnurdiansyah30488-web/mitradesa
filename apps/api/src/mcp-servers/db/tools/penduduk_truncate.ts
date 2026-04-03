import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client.js";
import { penduduk, auditLog, roleEnum } from "../../../db/schema.js";
import { eq } from "drizzle-orm";

const RoleSchema = z.enum(roleEnum.enumValues);
const TRUNCATE_CONFIRM_TEXT = "HAPUS SEMUA PENDUDUK";
const TRUNCATE_COOLDOWN_MS = 5 * 60 * 1000;
const lastTruncateByTenant = new Map<string, number>();

export function pendudukTruncateTool(server: McpServer) {
  server.tool(
    "penduduk_truncate",
    "Hapus SELURUH data penduduk secara permanen (Hard Delete). Membutuhkan konfirmasi ekstrem.",
    {
      tenantId: z.string().uuid(),
      userId: z.string().uuid().optional(),
      deactivatedBy: z.string().uuid().optional(),
      callerRole: RoleSchema,
      confirmText: z.string().min(1),
    },
    async ({ tenantId, userId, deactivatedBy, callerRole, confirmText }) => {
      try {
        const actorUserId = userId || deactivatedBy;
        if (!actorUserId) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  success: false,
                  error: "VALIDATION_ERROR",
                  message: "userId/deactivatedBy wajib diisi.",
                }),
              },
            ],
          };
        }

        if (callerRole !== "SUPER_ADMIN") {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  success: false,
                  error: "FORBIDDEN",
                  message: "Hanya SUPER_ADMIN yang boleh menjalankan truncate.",
                }),
              },
            ],
          };
        }

        if (confirmText !== TRUNCATE_CONFIRM_TEXT) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  success: false,
                  error: "CONFIRMATION_REQUIRED",
                  message: `Konfirmasi tidak valid. Isi confirmText dengan '${TRUNCATE_CONFIRM_TEXT}'.`,
                }),
              },
            ],
          };
        }

        const now = Date.now();
        const lastTruncateAt = lastTruncateByTenant.get(tenantId);
        if (lastTruncateAt && now - lastTruncateAt < TRUNCATE_COOLDOWN_MS) {
          const retryAfterSeconds = Math.ceil(
            (TRUNCATE_COOLDOWN_MS - (now - lastTruncateAt)) / 1000,
          );
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  success: false,
                  error: "COOLDOWN_ACTIVE",
                  message: `Truncate baru saja dijalankan. Coba lagi dalam ${retryAfterSeconds} detik.`,
                }),
              },
            ],
          };
        }

        // 1. Perform Hard Delete
        // Since surat_submission has onDelete: "cascade" in schema.ts,
        // deleting residents will also delete their submissions and generated docs.
        const result = await db
          .delete(penduduk)
          .where(eq(penduduk.tenantId, tenantId));
        lastTruncateByTenant.set(tenantId, now);

        // 2. Log this critical action to audit_log
        await db.insert(auditLog).values({
          tenantId,
          userId: actorUserId,
          action: "TRUNCATE_PENDUDUK",
          entityType: "system",
          entityId: tenantId, // Using tenantId as entityId for system-level actions
          payload: {
            timestamp: new Date().toISOString(),
            message: "Bulk delete all resident data",
            confirmation: confirmText,
            actorRole: callerRole,
            deletedRows: (result as any)?.rowCount ?? null,
          },
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: true,
                message: "Seluruh data penduduk berhasil dihapus permanen.",
              }),
            },
          ],
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "SERVER_ERROR",
                message: error.message || "Gagal menghapus data.",
              }),
            },
          ],
        };
      }
    },
  );
}
