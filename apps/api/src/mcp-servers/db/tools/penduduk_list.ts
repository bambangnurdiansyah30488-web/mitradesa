import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk } from "../../../db/schema";
import { eq, and, or, ilike, isNull, count } from "drizzle-orm";

export function pendudukListTool(server: McpServer) {
  server.tool(
    "penduduk_list",
    "Ambil daftar penduduk dengan pagination dan search",
    {
      tenantId: z.string().uuid(),
      search: z.string().optional(),
      jenisKelamin: z.string().optional(),
      dusun: z.string().optional(),
      agama: z.string().optional(),
      pendidikan: z.string().optional(),
      statusPerkawinan: z.string().optional(),
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(100).default(20),
    },
    async ({ tenantId, search, jenisKelamin, dusun, agama, pendidikan, statusPerkawinan, page, limit }) => {
      const offset = (page - 1) * limit;

      const baseWhere = and(
        eq(penduduk.tenantId, tenantId),
        isNull(penduduk.deletedAt),
        search ? or(ilike(penduduk.nama, `%${search}%`), ilike(penduduk.nik, `%${search}%`)) : undefined,
        jenisKelamin ? eq(penduduk.jenisKelamin, jenisKelamin) : undefined,
        dusun ? eq(penduduk.dusun, dusun) : undefined,
        agama ? eq(penduduk.agama, agama) : undefined,
        pendidikan ? eq(penduduk.pendidikan, pendidikan) : undefined,
        statusPerkawinan ? eq(penduduk.statusPerkawinan, statusPerkawinan) : undefined
      );

      const [rows, totalRows] = await Promise.all([
        db
          .select()
          .from(penduduk)
          .where(baseWhere)
          .limit(limit)
          .offset(offset),
        db.select({ count: count() }).from(penduduk).where(baseWhere),
      ]);

      const data = rows.map((p) => ({
        ...p,
        nikMasked: p.nik ? p.nik.slice(0, 12).padEnd(16, "*") : "-", 
      }));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: { data, total: Number(totalRows[0].count), page, limit },
            }),
          },
        ],
      };
    }
  );
}
