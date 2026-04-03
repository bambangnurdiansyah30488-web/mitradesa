import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SuratModuleService } from "../../../services/surat/surat_module.service";

export function suratDraftCreateTool(server: McpServer) {
  const service = new SuratModuleService();

  server.tool(
    "surat_draft_create",
    "Buat draf surat baru",
    {
      tenantId: z.string(),
      pendudukId: z.string().uuid(),
      templateId: z.string().uuid(),
      data: z.record(z.any()),
    },
    async (payload) => {
      try {
        const draft = await service.createDraft(payload.tenantId, {
          pendudukId: payload.pendudukId,
          templateId: payload.templateId,
          data: payload.data,
        });

        return {
          content: [{ 
            type: "text", 
            text: JSON.stringify({ success: true, data: draft }) 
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
