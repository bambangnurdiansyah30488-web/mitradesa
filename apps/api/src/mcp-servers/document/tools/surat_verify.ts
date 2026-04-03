import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratVerifyTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_verify",
    "Melakukan verifikasi surat (pilih Approve atau Reject)",
    {
      tenantId: z.string(),
      submissionId: z.string().uuid(),
      approved: z.boolean(),
      userId: z.string(),
    },
    async (payload) => {
      try {
        const result = await service.verify(payload.tenantId, payload.submissionId, payload.approved, payload.userId);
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
