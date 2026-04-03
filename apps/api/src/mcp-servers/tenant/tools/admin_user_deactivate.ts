import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { adminUser, roleEnum } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

const RoleSchema = z.enum(roleEnum.enumValues);

export function adminUserDeactivateTool(server: McpServer) {
  server.tool(
    "admin_user_deactivate",
    "Nonaktifkan akun user (SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      userId: z.string().uuid(),
      deactivatedBy: z.string().uuid(),
      deactivatedByRole: RoleSchema,
    },
    async ({ tenantId, userId, deactivatedBy, deactivatedByRole }) => {
      if (deactivatedByRole !== "SUPER_ADMIN") return { content: [{ type: "text", text: JSON.stringify({ success: false, error: "FORBIDDEN", message: "Akses ditolak" }) }] };

      await db
        .update(adminUser)
        .set({ isActive: false })
        .where(and(eq(adminUser.id, userId), eq(adminUser.tenantId, tenantId)));

      await recordAudit({
        tenantId,
        userId: deactivatedBy,
        action: "DEACTIVATE_USER",
        entityType: "admin_user",
        entityId: userId,
      });

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: { userId, isActive: false } }) }] };
    }
  );
}
