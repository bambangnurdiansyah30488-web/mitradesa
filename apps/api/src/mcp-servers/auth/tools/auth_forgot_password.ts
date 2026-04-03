import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "../../../db/client";
import { adminUser, tenant } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function authForgotPasswordTool(server: McpServer) {
  server.tool(
    "auth_forgot_password",
    "Ganti password user jika lupa",
    {
      nik: z.string().length(16),
      newPassword: z.string().min(8),
      tenantDomain: z.string().min(1),
    },
    async ({ nik, newPassword, tenantDomain }) => {
      // 1. Resolve tenant
      const tenants = await db
        .select({ id: tenant.id })
        .from(tenant)
        .where(eq(tenant.domain, tenantDomain))
        .limit(1);

      if (tenants.length === 0) {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, message: "Domain tidak valid" }) }] };
      }
      const tenantId = tenants[0].id;

      // 2. Cari user by NIK
      const users = await db
        .select()
        .from(adminUser)
        .where(and(eq(adminUser.nik, nik), eq(adminUser.tenantId, tenantId)))
        .limit(1);

      if (users.length === 0) {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, message: "NIK tidak terdaftar sebagai akun pengguna" }) }] };
      }
      const user = users[0];

      // 3. Update Password
      const passwordHash = await bcrypt.hash(newPassword, 10);
      await db.update(adminUser).set({ passwordHash }).where(eq(adminUser.id, user.id));

      // 4. Audit
      await recordAudit({
        tenantId,
        userId: user.id,
        action: "PASSWORD_RESET",
        entityType: "admin_user",
        entityId: user.id,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              message: "Password berhasil diperbarui. Silakan login kembali.",
            }),
          },
        ],
      };
    }
  );
}
