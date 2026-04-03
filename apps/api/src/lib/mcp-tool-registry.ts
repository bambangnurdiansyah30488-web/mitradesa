import {
  McpServer,
  type RegisteredTool,
} from "@modelcontextprotocol/sdk/server/mcp.js";

const TOOL_MAP = new WeakMap<McpServer, Map<string, RegisteredTool>>();

export function createInstrumentedMcpServer(serverInfo: {
  name: string;
  version: string;
}): McpServer {
  const server = new McpServer(serverInfo);
  const tools = new Map<string, RegisteredTool>();
  TOOL_MAP.set(server, tools);

  const originalTool = server.tool.bind(server) as (
    ...args: any[]
  ) => RegisteredTool;
  server.tool = ((...args: any[]) => {
    const registeredTool = originalTool(...args);
    const name = typeof args[0] === "string" ? args[0] : null;
    if (name) tools.set(name, registeredTool);
    return registeredTool;
  }) as McpServer["tool"];

  const originalRegisterTool = server.registerTool.bind(server) as (
    name: string,
    config: Record<string, unknown>,
    cb: (...args: any[]) => any,
  ) => RegisteredTool;
  server.registerTool = ((
    name: string,
    config: Record<string, unknown>,
    cb: (...args: any[]) => any,
  ) => {
    const registeredTool = originalRegisterTool(name, config, cb);
    tools.set(name, registeredTool);
    return registeredTool;
  }) as McpServer["registerTool"];

  return server;
}

export function getRegisteredTools(
  server: McpServer,
): Map<string, RegisteredTool> {
  return TOOL_MAP.get(server) ?? new Map<string, RegisteredTool>();
}
