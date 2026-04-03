import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PendudukService } from "../../../services/penduduk/penduduk.service";

export function pendudukTools(server: McpServer) {
  const service = new PendudukService();

  server.tool(
    "penduduk_get_by_nik",
    "Mencari data penduduk berdasarkan NIK",
    {
      tenantId: z.string().uuid(),
      nik: z.string().length(16),
    },
    async ({ tenantId, nik }) => {
      const data = await service.getByNik(tenantId, nik);
      return {
        content: [{ type: "text", text: JSON.stringify(data || { error: "NOT_FOUND" }) }],
      };
    }
  );

  server.tool(
    "penduduk_register",
    "Mendaftarkan warga baru ke sistem desa",
    {
      tenantId: z.string().uuid(),
      data: z.object({
        nik: z.string().length(16),
        nama: z.string(),
        tempatLahir: z.string().optional(),
        tanggalLahir: z.string().optional(),
        dusun: z.string().optional(),
        rt: z.string().optional(),
        rw: z.string().optional(),
        alamat: z.string().optional(),
        pekerjaan: z.string().optional(),
        agama: z.string().optional(),
      }),
    },
    async ({ tenantId, data }) => {
      const result = await service.registerResident(tenantId, data);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
      };
    }
  );
}
