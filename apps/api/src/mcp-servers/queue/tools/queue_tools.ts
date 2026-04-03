import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { isQueueAvailable } from "../../../lib/queue";

export function queueTools(server: McpServer) {
  server.tool(
    "queue_check_status",
    "Cek status ketersediaan Redis/Queue server",
    {},
    async () => {
      const available = isQueueAvailable();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: {
                status: available ? "connected" : "disconnected/fallback",
                provider: "BullMQ (Redis)",
              },
            }),
          },
        ],
      };
    }
  );
}
