import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client.js";
import { penduduk } from "../../../db/schema.js";
import { eq, and, isNull } from "drizzle-orm";

export function pendudukPublicCheckTool(server: McpServer) {
  server.tool(
    "penduduk_public_check",
    "Cek ketersediaan NIK di database warga dan ambil profil dasar untuk autofill",
    {
      tenantId: z.string().uuid(),
      nik: z.string().min(16).max(16).describe("NIK 16 digit warga"),
    },
    async ({ tenantId, nik }) => {
      const rows = await db
        .select({
          id: penduduk.id,
          nama: penduduk.nama,
          tanggalLahir: penduduk.tanggalLahir,
          tempatLahir: penduduk.tempatLahir,
          jenisKelamin: penduduk.jenisKelamin,
          pekerjaan: penduduk.pekerjaan,
          agama: penduduk.agama,
          kewarganegaraan: penduduk.kewarganegaraan,
          dusun: penduduk.dusun,
          rt: penduduk.rt,
          desa: penduduk.desa,
          kecamatan: penduduk.kecamatan,
          kabupaten: penduduk.kabupaten,
          provinsi: penduduk.provinsi,
        })
        .from(penduduk)
        .where(
          and(
            eq(penduduk.nik, nik),
            eq(penduduk.tenantId, tenantId),
            isNull(penduduk.deletedAt)
          )
        )
        .limit(1);

      if (rows.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "NOT_FOUND",
                message: "NIK tidak terdaftar dalam database warga desa.",
              }),
            },
          ],
        };
      }

      const p = rows[0];
      const fullAddress = [
        p.rt ? `RT ${p.rt}` : "",
        p.dusun,
        p.desa,
        p.kecamatan,
        p.kabupaten,
        p.provinsi
      ].filter(Boolean).join(", ").toUpperCase();

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: {
                ...p,
                alamatLengkap: fullAddress
              },
            }),
          },
        ],
      };
    }
  );
}
