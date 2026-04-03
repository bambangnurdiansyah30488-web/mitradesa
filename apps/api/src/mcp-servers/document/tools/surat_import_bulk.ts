import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratSubmission, penduduk, suratTemplate } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function suratImportBulkTool(server: McpServer) {
  server.tool(
    "surat_import_bulk",
    "Import data surat massal dari CSV JSON array",
    {
      tenantId: z.string().uuid(),
      importedBy: z.string().uuid(),
      records: z.array(z.record(z.string(), z.any())),
    },
    async ({ tenantId, importedBy, records }) => {
      let insertedCount = 0;
      let failedCount = 0;
      const errors = [];

      // Create maps for caching DB checks to avoid too many queries
      const templateMap = new Map<string, string | null>();
      const pendudukMap = new Map<string, string | null>();

      for (let i = 0; i < records.length; i++) {
        const row = records[i];
        try {
          // Normalize Keys (case insensitive, trim)
          const normalized: Record<string, any> = {};
          for (const key of Object.keys(row)) {
            const cleanKey = key.trim().toLowerCase().replace(/[\s_]+/g, "");
            normalized[cleanKey] = typeof row[key] === "string" ? row[key].trim() : row[key];
          }

          const nik = normalized["nik"] || normalized["identity"] || normalized["nomorindukkependudukan"];
          const templateCode = normalized["templatecode"] || normalized["jenissurat"] || normalized["kode"] || normalized["template"];
          const status = (normalized["status"] || "DRAFT").toUpperCase();
          const nomorSurat = normalized["nomorsurat"] || null;
          const catatan = normalized["catatan"] || null;
          const createdAtRaw = normalized["tanggaldibuat"] || normalized["createdat"];

          if (!nik) throw new Error("Kolom NIK wajib ada");
          if (!templateCode) throw new Error("Kolom KODE TEMPLATE wajib ada");

          // Resolve Penduduk
          if (pendudukMap.get(nik) === undefined) {
             const p = await db.select({ id: penduduk.id }).from(penduduk).where(and(eq(penduduk.nik, nik), eq(penduduk.tenantId, tenantId))).limit(1);
             pendudukMap.set(nik, p.length ? p[0].id : null);
          }
          const pendudukId = pendudukMap.get(nik);
          if (!pendudukId) throw new Error(`Penduduk dengan NIK ${nik} tidak terdaftar di database desa.`);

          // Resolve Template
          if (templateMap.get(templateCode) === undefined) {
             const t = await db.select({ id: suratTemplate.id }).from(suratTemplate)
                .where(and(
                   eq(suratTemplate.tenantId, tenantId),
                   eq(suratTemplate.isActive, true)
                ))
                // Can't strictly map via strict equality because CSV could have "SKTM", "Surat Keterangan", etc
                // We'll trust exact `name` or `code` match for now.
             const matched = t.find(() => true); // In a real robust system, use a specific SQL LIKE or ILIKE for templateCode 
             
             const tData = await db.select({ id: suratTemplate.id, name: suratTemplate.name, code: suratTemplate.code })
                .from(suratTemplate).where(eq(suratTemplate.tenantId, tenantId));
             
             const match = tData.find(x => 
                x.code?.toLowerCase() === templateCode.toLowerCase() || 
                x.name.toLowerCase().includes(templateCode.toLowerCase()) || 
                templateCode.toLowerCase().includes(x.name.toLowerCase())
             );
             
             templateMap.set(templateCode, match ? match.id : null);
          }
          
          const templateId = templateMap.get(templateCode);
          if (!templateId) throw new Error(`Template dengan pencarian '${templateCode}' tidak diketemukan.`);

          // Extract extra data to store
          const cleanupKeys = ["nik", "templatecode", "status", "nomorsurat", "catatan", "tanggaldibuat", "createdat"];
          const extraData: any = {};
          if (catatan) extraData.catatan = catatan;

          await db.insert(suratSubmission).values({
            tenantId,
            pendudukId,
            templateId,
            status: ["DRAFT", "VERIFIKASI", "SELESAI", "DITOLAK"].includes(status) ? status : "DRAFT",
            nomorSurat,
            data: extraData,
            createdAt: createdAtRaw ? new Date(createdAtRaw) : new Date(),
          });

          insertedCount++;
        } catch (err: any) {
          failedCount++;
          errors.push(`Baris ${i + 1}: ${err.message || String(err)}`);
        }
      }

      if (insertedCount > 0) {
        await recordAudit({
          tenantId,
          userId: importedBy,
          action: "IMPORT_SURAT",
          entityType: "surat_submission",
          entityId: tenantId,
          payload: { insertedCount, failedCount },
        });
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              data: {
                inserted: insertedCount,
                failed: failedCount,
                errors: errors.slice(0, 10), // Limit error reporting
              },
            }),
          },
        ],
      };
    }
  );
}
