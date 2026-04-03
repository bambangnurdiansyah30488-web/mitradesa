import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk } from "../../../db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

const createPendudukSchema = {
  tenantId: z.string().uuid(),
  createdBy: z.string().uuid(),
  
  nomorKK: z.string().optional().nullable(),
  nik: z.string().length(16),
  nama: z.string().min(3),
  jenisKelamin: z.string().optional().nullable(),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  statusHubunganKeluarga: z.string().optional().nullable(),
  statusPerkawinan: z.string().optional().nullable(),
  agama: z.string().optional().nullable(),
  pendidikan: z.string().optional().nullable(),
  pekerjaan: z.string().optional().nullable(),
  kewarganegaraan: z.string().optional().nullable().default("WNI"),
  
  // Location
  rt: z.string().optional().nullable(),
  rw: z.string().optional().nullable(),
  dusun: z.string().optional().nullable(),
  desa: z.string().optional().nullable(),
  kecamatan: z.string().optional().nullable(),
  kabupaten: z.string().optional().nullable(),
  provinsi: z.string().optional().nullable(),

  // Socio-Economic
  pendapatanBulanan: z.string().optional().nullable(),
  suku: z.string().optional().nullable(),
  kepemilikanRumah: z.string().optional().nullable(),
  luasRumah: z.string().optional().nullable(),
  jumlahLantai: z.string().optional().nullable(),
  jenisLantai: z.string().optional().nullable(),
  jenisDinding: z.string().optional().nullable(),
  jenisAtap: z.string().optional().nullable(),
  kepemilikanTanah: z.string().optional().nullable(),
  luasTanah: z.string().optional().nullable(),
  penerangan: z.string().optional().nullable(),
  energiMasak: z.string().optional().nullable(),
  mck: z.string().optional().nullable(),
  sumberAir: z.string().optional().nullable(),

  // Welfare & Health
  bantuanSosial: z.string().optional().nullable(),
  bantuanExtra: z.string().optional().nullable(),
  bpjsKesehatan: z.string().optional().nullable(),
  bpjsKetenagakerjaan: z.string().optional().nullable(),
  kepemilikanAset: z.string().optional().nullable(),
  kondisiFisik: z.string().optional().nullable(),
  namaIbu: z.string().optional().nullable(),
  namaAyah: z.string().optional().nullable(),
  golonganDarah: z.string().optional().nullable(),
};

export function pendudukCreateTool(server: McpServer) {
  server.tool(
    "penduduk_create",
    "Tambah data penduduk baru",
    createPendudukSchema,
    async (args: any) => {
      const {
        tenantId, createdBy, ...payload
      } = args;
      
      const existing = await db
        .select({ id: penduduk.id })
        .from(penduduk)
        .where(and(eq(penduduk.nik, nik), eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)))
        .limit(1);

      if (existing.length > 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "CONFLICT",
                message: "NIK sudah terdaftar dalam sistem",
              }),
            },
          ],
        };
      }

      const [created] = await db
        .insert(penduduk)
        .values({
          tenantId,
          ...payload,
        } as any)
        .returning();

      await recordAudit({
        tenantId,
        userId: createdBy,
        action: "CREATE_PENDUDUK",
        entityType: "penduduk",
        entityId: created.id,
        payload: { nama, nik },
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: created,
            }),
          },
        ],
      };
    }
  );
}
