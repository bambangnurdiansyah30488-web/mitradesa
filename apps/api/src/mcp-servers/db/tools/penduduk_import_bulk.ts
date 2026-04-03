import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { processPendudukImport } from "../../../services/penduduk_import_service";

/**
 * pendudukImportBulkTool
 * ---------------------
 * MCP Tool for bulk importing residents via JSON-RPC.
 * Now uses the centralized processPendudukImport service.
 */
export function pendudukImportBulkTool(server: McpServer) {
  server.tool(
    "penduduk_import_bulk",
    "Import data penduduk massal dengan Smart Fuzzy Normalisasi.",
    {
      tenantId: z.string().uuid(),
      importedBy: z.string().uuid(),
      records: z.array(z.record(z.string(), z.any())),
    },
    async ({ tenantId, importedBy, records }) => {
      try {
        const result = await processPendudukImport(tenantId, importedBy, records);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: true,
                data: result,
              }),
            },
          ],
        };
      } catch (err: any) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: false,
                message: err.message,
              }),
            },
          ],
          isError: true,
        };
      }
    }
  );
}
