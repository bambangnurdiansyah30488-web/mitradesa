import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function pipelineTools(server: McpServer) {
  server.tool(
    "pipeline_status",
    "Cek status antrean data pipeline",
    { tenantId: z.string().uuid() },
    async ({ tenantId }) => {
      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, status: "IDLE", tenantId }) }]
      };
    }
  );
}
