import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { adminUser, roleEnum } from "../../../db/schema";
import { eq } from "drizzle-orm";

const RoleSchema = z.enum(roleEnum.enumValues);

export function adminUserListTool(server: McpServer) {
  server.tool(
    "admin_user_list",
    "Daftar semua user dalam tenant (SUPER_ADMIN only)",
    {
      tenantId: z.string().uuid(),
      callerRole: RoleSchema,
    },
    async ({ tenantId, callerRole }) => {
      if (callerRole !== "SUPER_ADMIN") {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, error: "FORBIDDEN", message: "Akses hanya untuk SUPER_ADMIN" }) }] };
      }

      const rows = await db
        .select({
          id: adminUser.id,
          email: adminUser.email,
          role: adminUser.role,
          isActive: adminUser.isActive,
          createdAt: adminUser.createdAt,
        })
        .from(adminUser)
        .where(eq(adminUser.tenantId, tenantId));

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }] };
    }
  );
}
