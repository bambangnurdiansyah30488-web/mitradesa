import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratListTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_list",
    "Melihat daftar pengajuan surat",
    {
      tenantId: z.string(),
      status: z.enum(["DRAFT", "VERIFIKASI", "DITOLAK", "SELESAI", "ALL"]).optional(),
    },
    async (payload) => {
      try {
        const filterStatus = payload.status === "ALL" ? undefined : payload.status;
        const result = await service.listSubmissions(payload.tenantId, filterStatus);
        return {
          content: [{ 
            type: "text", 
            text: JSON.stringify({ success: true, data: result }) 
          }],
        };
      } catch (err: any) {
        return {
          content: [{ 
            type: "text", 
            text: JSON.stringify({ success: false, error: "INTERNAL_ERROR", message: err.message }) 
          }],
        };
      }
    }
  );
}
