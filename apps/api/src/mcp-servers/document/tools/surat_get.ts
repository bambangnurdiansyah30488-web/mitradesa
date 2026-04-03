import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratGetTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_get",
    "Dapatkan detail surat berdasarkan ID",
    {
      tenantId: z.string(),
      submissionId: z.string().uuid(),
    },
    async (payload) => {
      try {
        const result = await service.getById(payload.submissionId, payload.tenantId);
        if (!result) {
          return {
            content: [{ type: "text", text: JSON.stringify({ success: false, error: "NOT_FOUND", message: "Surat tidak ditemukan" }) }],
          };
        }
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
