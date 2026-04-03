import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratApproveTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_approve",
    "Menyetujui surat yang sudah diverifikasi (SELESAI)",
    {
      tenantId: z.string(),
      submissionId: z.string().uuid(),
      userId: z.string(),
    },
    async (payload) => {
      try {
        const result = await service.approve(payload.tenantId, payload.submissionId, payload.userId);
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
