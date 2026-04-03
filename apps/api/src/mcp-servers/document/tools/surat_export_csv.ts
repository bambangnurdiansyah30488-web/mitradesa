import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratSubmission, penduduk, suratTemplate } from "../../../db/schema";
import { eq, and, SQL } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";

export function suratExportCsvTool(server: McpServer) {
  server.tool(
    "surat_export_csv",
    "Export tabel data surat (berdasarkan status) ke format CSV",
    {
      tenantId: z.string().uuid(),
      status: z.enum(["DRAFT", "VERIFIKASI", "SELESAI", "DITOLAK", "ALL"]).default("ALL"),
      requestedBy: z.string().uuid(),
    },
    async ({ tenantId, status, requestedBy }) => {
      const conditions: SQL[] = [eq(suratSubmission.tenantId, tenantId)];
      if (status !== "ALL") {
        conditions.push(eq(suratSubmission.status, status as "DRAFT" | "VERIFIKASI" | "SELESAI" | "DITOLAK"));
      }
      const where = and(...conditions);

      const rows = await db
        .select({
          id: suratSubmission.id,
          nomorSurat: suratSubmission.nomorSurat,
          status: suratSubmission.status,
          createdAt: suratSubmission.createdAt,
          pendudukNama: penduduk.nama,
          pendudukNik: penduduk.nik,
          templateName: suratTemplate.name,
        })
        .from(suratSubmission)
        .leftJoin(penduduk, eq(suratSubmission.pendudukId, penduduk.id))
        .leftJoin(suratTemplate, eq(suratSubmission.templateId, suratTemplate.id))
        .where(where);

      if (rows.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ success: false, error: "NOT_FOUND", message: "Tidak ada data surat untuk diexport" }),
            },
          ],
        };
      }

      // Generate CSV String
      const header = ["ID_SURAT", "NOMOR_URUT_SURAT", "NAMA_PENDUDUK", "NIK", "JENIS_LAYANAN", "STATUS", "TANGGAL_DIBUAT"];
      const csvRows = rows.map((r) => [
        `"${r.id}"`,
        `"${r.nomorSurat || '-'}"`,
        `"${r.pendudukNama || '-'}"`,
        `"${r.pendudukNik || '-'}"`,
        `"${r.templateName || '-'}"`,
        `"${r.status}"`,
        `"${new Date(r.createdAt).toISOString()}"`
      ]);

      const csvContent = [header.join(","), ...csvRows.map(r => r.join(","))].join("\n");
      // Encode as Base64 to avoid JSON string escape issues during transmission
      const encodedUrl = `data:text/csv;charset=utf-8;base64,${Buffer.from(csvContent).toString("base64")}`;

      await recordAudit({
        tenantId,
        userId: requestedBy,
        action: "EXPORT_SURAT",
        entityType: "surat_submission",
        entityId: tenantId, // Generic action
        payload: { status_filter: status, total_exported: rows.length }
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, url: encodedUrl, filename: `Export_Surat_${status}.csv` }),
          },
        ],
      };
    }
  );
}
