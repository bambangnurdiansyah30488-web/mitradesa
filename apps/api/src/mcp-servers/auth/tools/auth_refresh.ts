import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { verifyToken, signAccess } from "../../../lib/jwt";

export function authRefreshTool(server: McpServer) {
  server.tool(
    "auth_refresh",
    "Refresh access token menggunakan refresh token",
    { refreshToken: z.string().min(1) },
    async ({ refreshToken }) => {
      try {
        const payload = verifyToken(refreshToken);
        const accessToken = signAccess({
          userId: payload.userId,
          tenantId: payload.tenantId,
          role: payload.role,
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ success: true, data: { accessToken } }),
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "AUTH_INVALID",
                message: "Refresh token tidak valid atau sudah expired",
              }),
            },
          ],
        };
      }
    }
  );
}
