import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "../../../db/client";
import { adminUser, tenant } from "../../../db/schema";
import { signAccess, signRefresh } from "../../../lib/jwt";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function authLoginTool(server: McpServer) {
  server.tool(
    "auth_login",
    "Login user dan dapatkan JWT token",
    {
      nik: z.string().length(16),
      password: z.string().min(8),
      // FIX: tenantDomain wajib untuk mencegah tabrakan NIK lintas tenant.
      tenantDomain: z.string().min(1),
    },
    async ({ nik, password, tenantDomain }) => {
      // 1. Resolve tenant dari domain
      const tenants = await db
        .select({ id: tenant.id })
        .from(tenant)
        .where(eq(tenant.domain, tenantDomain))
        .limit(1);

      if (tenants.length === 0) {
        return authFail();
      }

      const tenantId = tenants[0].id;

      // 2. Cari user by nik + tenantId (mencegah cross-tenant collision)
      const users = await db
        .select()
        .from(adminUser)
        .where(
          and(
            eq(adminUser.nik, nik),
            eq(adminUser.tenantId, tenantId),
            eq(adminUser.isActive, true)
          )
        )
        .limit(1);

      if (users.length === 0) {
        return authFail();
      }

      const user = users[0];

      // 3. Verifikasi password
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return authFail();
      }

      // 4. Generate tokens
      const payload = { userId: user.id, tenantId: user.tenantId, role: user.role };
      const accessToken = signAccess(payload);
      const refreshToken = signRefresh(payload);

      // 5. Audit log
      await recordAudit({
        tenantId: user.tenantId,
        userId: user.id,
        action: "LOGIN",
        entityType: "admin_user",
        entityId: user.id,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: {
                accessToken,
                refreshToken,
                user: {
                  id: user.id,
                  nik: user.nik,
                  role: user.role,
                  tenantId: user.tenantId,
                },
              },
            }),
          },
        ],
      };
    }
  );
}

/** Pesan error login selalu identik untuk mencegah user enumeration. */
function authFail() {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({
          success: false,
          error: "AUTH_INVALID",
          message: "NIK, password, atau domain tidak valid",
        }),
      },
    ],
  };
}
