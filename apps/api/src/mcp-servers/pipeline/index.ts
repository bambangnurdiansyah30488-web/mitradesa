import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { pipelineTools } from "./tools/pipeline_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

export function createPipelineMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-pipeline",
    version: "1.0.0",
  });
  registerPipelineTools(server);
  return server;
}

export function registerPipelineTools(server: McpServer): void {
  pipelineTools(server);
}
