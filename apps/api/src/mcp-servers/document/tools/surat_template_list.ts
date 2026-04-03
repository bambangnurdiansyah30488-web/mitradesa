import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratTemplate } from "../../../db/schema";
import { eq, and } from "drizzle-orm";

export function suratTemplateListTool(server: McpServer) {
  server.tool(
    "surat_template_list",
    "Ambil semua template surat aktif milik tenant",
    {
      tenantId: z.string().uuid(),
      isActive: z.boolean().default(true),
    },
    async ({ tenantId, isActive }) => {
      // FIX: Zod default may not apply through MCP JSON-RPC — ensure isActive is always boolean
      const active = isActive ?? true;
      const rows = await db
        .select({
          id: suratTemplate.id,
          name: suratTemplate.name,
          code: suratTemplate.code,
          description: suratTemplate.description,
          dna: suratTemplate.dna,
          isActive: suratTemplate.isActive,
          createdAt: suratTemplate.createdAt,
        })
        .from(suratTemplate)
        .where(and(eq(suratTemplate.tenantId, tenantId), eq(suratTemplate.isActive, active)));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, data: rows }),
          },
        ],
      };
    }
  );
}
