import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk } from "../../../db/schema";
import { eq, and, isNull, count, countDistinct } from "drizzle-orm";

export function pendudukStatsTool(server: McpServer) {
  server.tool(
    "penduduk_stats",
    "Ambil statistik ringkasan penduduk desa",
    {
      tenantId: z.string().uuid(),
    },
    async ({ tenantId }) => {
      // 1. Total Penduduk
      const [totalRes] = await db
        .select({ value: count() })
        .from(penduduk)
        .where(and(eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)));

      // 2. Total Keluarga (Count distinct nomorKK)
      const [totalFam] = await db
        .select({ value: countDistinct(penduduk.nomorKK) })
        .from(penduduk)
        .where(and(eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)));

      // 3. Ambil semua tanggal lahir untuk kategori usia (sederhana)
      const allPenduduk = await db
        .select({ tanggalLahir: penduduk.tanggalLahir })
        .from(penduduk)
        .where(and(eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)));

      const now = new Date();
      const stats = {
        totalPenduduk: Number(totalRes.value),
        totalKeluarga: Number(totalFam.value),
        usia: {
          anak: 0, // < 18
          dewasa: 0, // 18 - 60
          lansia: 0, // > 60
        },
      };

      allPenduduk.forEach((p) => {
        if (!p.tanggalLahir) return;
        const birthDate = new Date(p.tanggalLahir);
        if (isNaN(birthDate.getTime())) return;
        
        const age = now.getFullYear() - birthDate.getFullYear();
        if (age < 18) stats.usia.anak++;
        else if (age <= 60) stats.usia.dewasa++;
        else stats.usia.lansia++;
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: stats,
            }),
          },
        ],
      };
    }
  );
}
