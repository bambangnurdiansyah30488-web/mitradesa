import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client.js";
import { villageProfile, tenant } from "../../../db/schema.js";
import { eq } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit.js";

export function profilTools(server: McpServer) {
  server.tool(
    "get_tenant_by_domain",
    "Ambil tenant ID berdasarkan domain",
    { domain: z.string() },
    async ({ domain }) => {
      const [row] = await db.select({ id: tenant.id }).from(tenant).where(eq(tenant.domain, domain)).limit(1);
      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: row || null }) }] };
    }
  );

  server.tool(
    "get_profil_desa",
    "Ambil profil desa",
    { tenantId: z.string().uuid() },
    async ({ tenantId }) => {
      const rows = await db.select().from(villageProfile).where(eq(villageProfile.tenantId, tenantId)).limit(1);
      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: rows[0] || null }) }] };
    }
  );

  server.tool(
    "update_profil_desa",
    "Update profil desa",
    {
      tenantId: z.string().uuid(),
      updatedBy: z.string().uuid(),
      namaDesa: z.string().optional(),
      alamat: z.string().optional(),
      kontak: z.string().optional(),
      email: z.string().optional(),
      website: z.string().optional(),
      visi: z.string().optional(),
      misi: z.string().optional(),
      sejarah: z.string().optional(),
    },
    async ({ tenantId, updatedBy, ...data }) => {
      const [updated] = await db
        .update(villageProfile)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(villageProfile.tenantId, tenantId))
        .returning();

      await recordAudit({
        tenantId,
        userId: updatedBy,
        action: "UPDATE_PROFILE",
        entityType: "village_profile",
        entityId: updated.id,
      });

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: updated }) }] };
    }
  );
}
