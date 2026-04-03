import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { coreSystemTools } from "./tools/system_tools";
import { pendudukTools } from "./tools/penduduk_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-core
 * Domain: Layanan Dasar, Health Check, Metadata Project, Registry
 * Mengelola fungsionalitas inti dan orkestrasi sistem.
 */
export function createCoreMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-core",
    version: "6.0.0",
  });

  registerCoreTools(server);

  return server;
}

export function registerCoreTools(server: McpServer): void {
  coreSystemTools(server);
  pendudukTools(server);
}
