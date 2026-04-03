import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratSubmitTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_submit",
    "Ajukan surat yang telah dibuat (DRAFT -> VERIFIKASI)",
    {
      tenantId: z.string(),
      submissionId: z.string().uuid(),
    },
    async (payload) => {
      try {
        const result = await service.submit(payload.tenantId, payload.submissionId);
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
