import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { penduduk } from "../../../db/schema";
import { eq, and, isNull } from "drizzle-orm";

export function pendudukExportCsvTool(server: McpServer) {
  server.tool(
    "penduduk_export_csv",
    "Download seluruh data penduduk aktif dalam format CSV",
    {
      tenantId: z.string().uuid(),
    },
    async ({ tenantId }) => {
      const records = await db
        .select()
        .from(penduduk)
        .where(and(eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)))
        .orderBy(penduduk.nama);

      if (records.length === 0) {
        return { content: [{ type: "text", text: JSON.stringify({ success: true, data: "" }) }] };
      }

      // Full 18-column CSV matching the flattened schema
      const headers = [
        "Nomor KK", "NIK", "Nama Lengkap", "Jenis Kelamin", "Tempat Lahir", 
        "Tanggal Lahir", "Agama", "Pendidikan", "Pekerjaan", "Status Kawin", 
        "Status Keluarga", "Kewarganegaraan", "RT", "Dusun", "Desa",
        "Kecamatan", "Kabupaten", "Provinsi"
      ];

      const csvRows = [headers.join(",")];
      for(const r of records) {
        const row = [
          r.nomorKK || "",
          r.nik,           // Full NIK, no masking in export
          r.nama,
          r.jenisKelamin || "",
          r.tempatLahir || "",
          r.tanggalLahir || "",
          r.agama || "",
          r.pendidikan || "",
          r.pekerjaan || "",
          r.statusPerkawinan || "",
          r.statusKeluarga || "",
          r.kewarganegaraan || "WNI",
          r.rt || "",
          r.dusun || "",
          r.desa || "",
          r.kecamatan || "",
          r.kabupaten || "",
          r.provinsi || ""
        ];
        
        // RFC 4180 compliant CSV escaping: double-quote all fields
        const escapedRow = row.map(v => {
           let str = String(v).replace(/"/g, '""');
           return `"${str}"`;
        });

        csvRows.push(escapedRow.join(","));
      }

      const csvString = csvRows.join("\n");
      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: csvString }) }],
      };
    }
  );
}
