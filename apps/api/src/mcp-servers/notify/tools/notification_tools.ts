import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sendWhatsApp } from "../../../lib/fonnte";
import { roleEnum } from "../../../db/schema";

const RoleSchema = z.enum(roleEnum.enumValues);

function ok(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, data }) }] };
}
function err(code: string, message: string) {
  return { content: [{ type: "text" as const, text: JSON.stringify({ success: false, error: code, message }) }] };
}

export function notificationTools(server: McpServer) {
  // ─── SEND SINGLE ──────────────────────────────────────────────────────────
  server.tool(
    "notification_send",
    "Kirim notifikasi WhatsApp ke satu nomor via Fonnte (ADMIN/SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      callerRole: RoleSchema,
      phone: z.string().regex(/^628[0-9]{8,11}$/, "Format: 628xxx"),
      message: z.string().min(1),
      submissionId: z.string().uuid().optional(),
    },
    async ({ callerRole, phone, message }) => {
      if (!["SUPER_ADMIN", "ADMIN", "OPERATOR"].includes(callerRole)) {
        return err("FORBIDDEN", "Role tidak diizinkan untuk mengirim notifikasi");
      }

      try {
        await sendWhatsApp({ phone, message });
        return ok({ phone, status: "sent" });
      } catch (error) {
        return err("INTERNAL_ERROR", error instanceof Error ? error.message : "Gagal mengirim WhatsApp");
      }
    }
  );

  // ─── SEND BULK ────────────────────────────────────────────────────────────
  server.tool(
    "notification_send_bulk",
    "Kirim notifikasi ke banyak nomor sekaligus (ADMIN/SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      callerRole: RoleSchema,
      targets: z.array(
        z.object({
          phone: z.string().regex(/^628[0-9]{8,11}$/),
          message: z.string().min(1),
        })
      ).min(1).max(100),
    },
    async ({ callerRole, targets }) => {
      if (!["SUPER_ADMIN", "ADMIN"].includes(callerRole)) {
        return err("FORBIDDEN", "Hanya ADMIN atau SUPER_ADMIN yang dapat mengirim notifikasi bulk");
      }

      const results: { phone: string; status: string; error?: string }[] = [];
      for (const target of targets) {
        try {
          await sendWhatsApp(target);
          results.push({ phone: target.phone, status: "sent" });
        } catch (e) {
          results.push({ phone: target.phone, status: "failed", error: e instanceof Error ? e.message : "unknown" });
        }
      }

      const sent = results.filter((r) => r.status === "sent").length;
      const failed = results.filter((r) => r.status === "failed").length;
      return ok({ sent, failed, results });
    }
  );

  // ─── STATUS ───────────────────────────────────────────────────────────────
  server.tool(
    "notification_status",
    "Cek status pengiriman notifikasi untuk submission tertentu",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
    },
    async ({ submissionId }) => {
      return ok({ submissionId, status: "unknown", message: "Tracking belum diimplementasikan" });
    }
  );
}
