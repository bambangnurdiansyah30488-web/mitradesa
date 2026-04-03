import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { infraAuditTools } from "./tools/audit_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-infra
 * Domain: Audit Log, Health Check, Resource Monitor, Backup
 * Mengonsolidasi manajemen infrastruktur dan audit sistem.
 */
export function createInfraMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-infra",
    version: "6.0.0",
  });

  registerInfraTools(server);

  return server;
}

export function registerInfraTools(server: McpServer): void {
  infraAuditTools(server);
}
