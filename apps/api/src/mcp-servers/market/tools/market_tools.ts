import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function marketTools(server: McpServer) {
  server.tool(
    "market_status",
    "Cek status operasional pasar desa",
    { tenantId: z.string().uuid() },
    async ({ tenantId }) => {
      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, operational: true, tenantId }) }]
      };
    }
  );
}
