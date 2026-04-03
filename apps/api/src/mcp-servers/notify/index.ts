import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { notificationTools } from "./tools/notification_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-notify
 * Domain: Email, WhatsApp API, Web Push, WebSocket
 * Berisi tools untuk manajemen notifikasi dan komunikasi.
 */
export function createNotifyMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-notify",
    version: "6.0.0",
  });

  registerNotifyTools(server);

  return server;
}

export function registerNotifyTools(server: McpServer): void {
  notificationTools(server);
}
