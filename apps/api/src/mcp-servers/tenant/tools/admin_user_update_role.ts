import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { adminUser, roleEnum } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

const RoleSchema = z.enum(roleEnum.enumValues);

export function adminUserUpdateRoleTool(server: McpServer) {
  server.tool(
    "admin_user_update_role",
    "Update role user (SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      userId: z.string().uuid(),
      newRole: z.enum(["ADMIN", "OPERATOR"]),
      updatedBy: z.string().uuid(),
      updatedByRole: RoleSchema,
    },
    async ({ tenantId, userId, newRole, updatedBy, updatedByRole }) => {
      if (updatedByRole !== "SUPER_ADMIN") return { content: [{ type: "text", text: JSON.stringify({ success: false, error: "FORBIDDEN", message: "Akses ditolak" }) }] };

      await db
        .update(adminUser)
        .set({ role: newRole })
        .where(and(eq(adminUser.id, userId), eq(adminUser.tenantId, tenantId)));

      await recordAudit({
        tenantId,
        userId: updatedBy,
        action: "UPDATE_USER_ROLE",
        entityType: "admin_user",
        entityId: userId,
        payload: { newRole },
      });

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: { userId, newRole } }) }] };
    }
  );
}
