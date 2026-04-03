import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "../../../db/client";
import { adminUser, roleEnum } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

const RoleSchema = z.enum(roleEnum.enumValues);

export function adminUserCreateTool(server: McpServer) {
  server.tool(
    "admin_user_create",
    "Buat akun admin/operator baru (SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      nik: z.string().min(16).max(16),
      email: z.string().email(),
      password: z.string().min(8),
      role: z.enum(["ADMIN", "OPERATOR"]),
      createdBy: z.string().uuid(),
      createdByRole: RoleSchema,
    },
    async ({ tenantId, nik, email, password, role, createdBy, createdByRole }) => {
      if (createdByRole !== "SUPER_ADMIN") {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, error: "FORBIDDEN", message: "Hanya SUPER_ADMIN yang dapat membuat user" }) }] };
      }

      const existing = await db
        .select({ id: adminUser.id })
        .from(adminUser)
        .where(and(eq(adminUser.email, email), eq(adminUser.tenantId, tenantId)))
        .limit(1);

      if (existing.length > 0) {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, error: "CONFLICT", message: "Email sudah terdaftar dalam tenant ini" }) }] };
      }

      const existingNik = await db
        .select({ id: adminUser.id })
        .from(adminUser)
        .where(and(eq(adminUser.nik, nik), eq(adminUser.tenantId, tenantId)))
        .limit(1);

      if (existingNik.length > 0) {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, error: "CONFLICT", message: "NIK ini sudah terdaftar sebagai akun!" }) }] };
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const [created] = await db
        .insert(adminUser)
        .values({ tenantId, nik, email, passwordHash, role })
        .returning({ id: adminUser.id, email: adminUser.email, role: adminUser.role, createdAt: adminUser.createdAt });

      await recordAudit({
        tenantId,
        userId: createdBy,
        action: "CREATE_USER",
        entityType: "admin_user",
        entityId: created.id,
        payload: { email, nik, role },
      });

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: created }) }] };
    }
  );
}
