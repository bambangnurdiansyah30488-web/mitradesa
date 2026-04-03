import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import os from "os";

export function coreSystemTools(server: McpServer) {
  server.tool(
    "core_health_check",
    "Cek status kesehatan sistem dan sumber daya (CPU, RAM, Uptime)",
    {},
    async () => {
      const uptime = os.uptime();
      const loadAvg = os.loadavg();
      const freeMem = os.freemem();
      const totalMem = os.totalmem();

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: {
                status: "healthy",
                timestamp: new Date().toISOString(),
                uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`,
                memory: {
                  free: `${(freeMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
                  total: `${(totalMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
                  usage: `${((1 - freeMem / totalMem) * 100).toFixed(2)}%`,
                },
                cpuLoad: loadAvg,
              },
            }),
          },
        ],
      };
    }
  );
}
