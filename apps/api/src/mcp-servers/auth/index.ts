import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { authLoginTool } from "./tools/auth_login";
import { authRefreshTool } from "./tools/auth_refresh";
import { authRegisterTool } from "./tools/auth_register";
import { authForgotPasswordTool } from "./tools/auth_forgot_password";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

export function createAuthMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mitra-auth-mcp",
    version: "1.0.0",
  });

  registerAuthTools(server);

  return server;
}

export function registerAuthTools(server: McpServer): void {
  authLoginTool(server);
  authRegisterTool(server);
  authRefreshTool(server);
  authForgotPasswordTool(server);
}
