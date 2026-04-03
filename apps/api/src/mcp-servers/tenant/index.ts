import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { adminUserCreateTool } from "./tools/admin_user_create";
import { adminUserListTool } from "./tools/admin_user_list";
import { adminUserUpdateRoleTool } from "./tools/admin_user_update_role";
import { adminUserDeactivateTool } from "./tools/admin_user_deactivate";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-tenant
 * Domain: Multi-tenant Logic, User Management, Role/RBAC, Subscription
 * Mengonsolidasi manajemen pengguna dan hak akses tenant.
 */
export function createTenantMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-tenant",
    version: "6.0.0",
  });

  registerTenantTools(server);

  return server;
}

export function registerTenantTools(server: McpServer): void {
  adminUserCreateTool(server);
  adminUserListTool(server);
  adminUserUpdateRoleTool(server);
  adminUserDeactivateTool(server);
}
