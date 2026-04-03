import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk } from "../../../db/schema";
import { eq, and, isNull } from "drizzle-orm";

export function pendudukGetTool(server: McpServer) {
  server.tool(
    "penduduk_get",
    "Ambil detail 1 penduduk by ID",
    {
      tenantId: z.string().uuid(),
      id: z.string().uuid(),
      callerRole: z.string().optional()
    },
    async ({ tenantId, id, callerRole }) => {
      const rows = await db
        .select()
        .from(penduduk)
        .where(and(eq(penduduk.id, id), eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)))
        .limit(1);

      if (rows.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ success: false, error: "NOT_FOUND", message: "Penduduk tidak ditemukan" }),
            },
          ],
        };
      }

      const p = rows[0];
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: {
                ...p,
                nikMasked: p.nik ? p.nik.slice(0, 12).padEnd(16, "*") : "-",
                nikFull: (callerRole === "SUPER_ADMIN" || callerRole === "ADMIN") ? p.nik : undefined,
                // Ensure legacy field names map correctly if needed, 
                // but p already contains the new camelCase names from drizzle
              },
            }),
          },
        ],
      };
    }
  );
}
