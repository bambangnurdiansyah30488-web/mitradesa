import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { laporanWarga } from "../../../db/schema";
import { eq, desc } from "drizzle-orm";

export function laporanTools(server: McpServer) {
  // Submit laporan warga
  server.tool(
    "cms_laporan_submit",
    "Kirim laporan atau keluhan warga dari landing page",
    {
      tenantId: z.string().uuid(),
      nama: z.string().min(2),
      kontak: z.string().optional(),
      isiLaporan: z.string().min(10),
    },
    async ({ tenantId, nama, kontak, isiLaporan }) => {
      const [inserted] = await db
        .insert(laporanWarga)
        .values({
          tenantId,
          nama,
          kontak,
          isiLaporan,
        })
        .returning();

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: inserted }) }],
      };
    }
  );

  // List laporan warga (untuk admin)
  server.tool(
    "cms_laporan_list",
    "Dapatkan daftar laporan warga",
    {
      tenantId: z.string().uuid(),
    },
    async ({ tenantId }) => {
      const rows = await db
        .select()
        .from(laporanWarga)
        .where(eq(laporanWarga.tenantId, tenantId))
        .orderBy(desc(laporanWarga.createdAt));

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }],
      };
    }
  );
}
