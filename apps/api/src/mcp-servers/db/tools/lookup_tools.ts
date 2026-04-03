import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { publicWilayah, publicPekerjaan, keuangan } from "../../../db/schema";
import { eq, and, sql } from "drizzle-orm";

export function lookupTools(server: McpServer) {
  // Tool untuk mengambil daftar wilayah (Dusun, RT, RW)
  server.tool(
    "db_wilayah_list",
    "Ambil daftar wilayah (Dusun, RW, RT) milik tenant",
    {
      tenantId: z.string().uuid(),
    },
    async ({ tenantId }) => {
      const rows = await db
        .select()
        .from(publicWilayah)
        .where(eq(publicWilayah.tenantId, tenantId))
        .orderBy(publicWilayah.dusun);

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }],
      };
    }
  );

  // Tool untuk mengambil daftar pekerjaan
  server.tool(
    "db_pekerjaan_list",
    "Ambil daftar referensi pekerjaan",
    {},
    async () => {
      const rows = await db.select().from(publicPekerjaan).orderBy(publicPekerjaan.nama);
      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }],
      };
    }
  );

  // Tool untuk Dashboard: Rekap APBDes
  server.tool(
    "db_apbdes_recap",
    "Ambil rekapitulasi APBDes (Anggaran vs Realisasi)",
    {
      tenantId: z.string().uuid(),
      tahun: z.number().default(new Date().getFullYear()),
    },
    async ({ tenantId, tahun }) => {
      const rows = await db
        .select({
          jenis: keuangan.jenis,
          nominal: sql<number>`SUM(CAST(${keuangan.nominal} AS NUMERIC))`,
          realisasi: sql<number>`SUM(CAST(${keuangan.realisasi} AS NUMERIC))`,
        })
        .from(keuangan)
        .where(and(eq(keuangan.tenantId, tenantId), eq(keuangan.tahun, tahun)))
        .groupBy(keuangan.jenis);

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }],
      };
    }
  );
}
