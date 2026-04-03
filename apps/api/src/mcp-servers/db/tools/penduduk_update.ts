import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk } from "../../../db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function pendudukUpdateTool(server: McpServer) {
  server.tool(
    "penduduk_update",
    "Update data penduduk (NIK tidak dapat diubah unless explicitly supplied)",
    {
      tenantId: z.string().uuid(),
      id: z.string().uuid(),
      updatedBy: z.string().uuid(),
      nomorKK: z.string().optional().nullable(),
      nik: z.string().length(16).optional(),
      nama: z.string().min(3).optional(),
      jenisKelamin: z.string().optional().nullable(),
      tempatLahir: z.string().optional().nullable(),
      tanggalLahir: z.string().optional().nullable(),
      statusHubunganKeluarga: z.string().optional().nullable(),
      statusPerkawinan: z.string().optional().nullable(),
      agama: z.string().optional().nullable(),
      pendidikan: z.string().optional().nullable(),
      pekerjaan: z.string().optional().nullable(),
      kewarganegaraan: z.string().optional().nullable(),
      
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
    },
    async (args) => {
      const { tenantId, id, updatedBy, ...updatesArgs } = args;
      
      const hasAnyField = Object.values(updatesArgs).some(v => v !== undefined);
      
      if (!hasAnyField) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                error: "VALIDATION_ERROR",
                message: "Setidaknya satu field harus diisi untuk diupdate",
              }),
            },
          ],
        };
      }

      const existing = await db
        .select()
        .from(penduduk)
        .where(and(eq(penduduk.id, id), eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)))
        .limit(1);

      if (existing.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ success: false, error: "NOT_FOUND", message: "Penduduk tidak ditemukan" }),
            },
          ],
        };
      }

      const updates: Partial<typeof penduduk.$inferInsert> = {};
      for(const [k, v] of Object.entries(updatesArgs)) {
         if (v !== undefined) {
             (updates as any)[k] = v;
         }
      }
      updates.updatedAt = new Date();

      const [updated] = await db
        .update(penduduk)
        .set(updates)
        .where(eq(penduduk.id, id))
        .returning();

      await recordAudit({
        tenantId,
        userId: updatedBy,
        action: "UPDATE_PENDUDUK",
        entityType: "penduduk",
        entityId: id,
        payload: { before: existing[0], after: updates },
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: updated,
            }),
          },
        ],
      };
    }
  );
}
