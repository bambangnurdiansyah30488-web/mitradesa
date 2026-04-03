import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { auditLog } from "../../../db/schema";
import { eq, desc } from "drizzle-orm";

export function infraAuditTools(server: McpServer) {
  server.tool(
    "infra_audit_list",
    "Daftar log aktivitas sistem (Audit Log)",
    {
      tenantId: z.string().uuid(),
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    },
    async ({ tenantId, limit, offset }) => {
      const rows = await db
        .select()
        .from(auditLog)
        .where(eq(auditLog.tenantId, tenantId))
        .orderBy(desc(auditLog.createdAt))
        .limit(limit)
        .offset(offset);

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }] };
    }
  );
}
