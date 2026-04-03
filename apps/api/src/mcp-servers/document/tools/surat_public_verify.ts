import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratPublicVerifyTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_public_verify",
    "Verifikasi publik untuk keabsahan surat digital",
    {
      submissionId: z.string(),
    },
    async (payload) => {
      try {
        // Public verify tidak butuh tenantId dari input (diambil dari data submission)
        const result = await service.publicVerify(payload.submissionId);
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
            text: JSON.stringify({ success: false, error: "VERIFY_FAILED", message: err.message }) 
          }],
        };
      }
    }
  );
}
