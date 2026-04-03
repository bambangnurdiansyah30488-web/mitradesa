import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { queueTools } from "./tools/queue_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-queue
 * Domain: Job Scheduling, Background Processing, Delayed Tasks
 * Mengelola antrian tugas latar belakang menggunakan BullMQ.
 */
export function createQueueMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-queue",
    version: "6.0.0",
  });

  registerQueueTools(server);

  return server;
}

export function registerQueueTools(server: McpServer): void {
  queueTools(server);
}
