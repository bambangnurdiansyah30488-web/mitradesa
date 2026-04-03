import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "../../../db/client";
import { adminUser, tenant, penduduk } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { createHash } from "crypto";
import { recordAudit } from "../../../lib/audit";

export function authRegisterTool(server: McpServer) {
  server.tool(
    "auth_register",
    "Daftarkan akun baru menggunakan NIK",
    {
      nik: z.string().length(16),
      password: z.string().min(8),
      email: z.string().email().optional(),
      phone: z.string().min(10).max(20),
      tenantDomain: z.string().min(1),
    },
    async ({ nik, password, email, phone, tenantDomain }) => {
      // 1. Resolve tenant
      const tenants = await db
        .select({ id: tenant.id })
        .from(tenant)
        .where(eq(tenant.domain, tenantDomain))
        .limit(1);

      if (tenants.length === 0) {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, message: "Domain desa tidak valid" }) }],
        };
      }
      const tenantId = tenants[0].id;

      // 2. Verifikasi NIK ada di tabel penduduk (Hanya warga asli yang bisa daftar)
      const residents = await db
        .select()
        .from(penduduk)
        .where(and(eq(penduduk.nik, nik), eq(penduduk.tenantId, tenantId)))
        .limit(1);

      if (residents.length === 0) {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, message: "NIK tidak terdaftar dalam database kependudukan desa ini. Silakan daftar sebagai penduduk baru." }) }],
        };
      }

      // 3. Cek apakah NIK sudah punya akun
      const existingUser = await db
        .select()
        .from(adminUser)
        .where(and(eq(adminUser.nik, nik), eq(adminUser.tenantId, tenantId)))
        .limit(1);

      if (existingUser.length > 0) {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, message: "NIK ini sudah memiliki akun. Silakan login." }) }],
        };
      }

      // 4. Create User
      const passwordHash = await bcrypt.hash(password, 10);
      const [newUser] = await db.insert(adminUser).values({
        tenantId,
        nik,
        email: email || null,
        phone: phone || null,
        passwordHash,
        role: "OPERATOR", // Default role for public registration
        isActive: true,
      }).returning();

      // 5. Audit
      await recordAudit({
        tenantId,
        userId: newUser.id,
        action: "REGISTER",
        entityType: "admin_user",
        entityId: newUser.id,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              message: "Registrasi berhasil. Silakan login.",
              data: { id: newUser.id, nik: newUser.nik },
            }),
          },
        ],
      };
    }
  );
}
