import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { pendudukListTool } from "./tools/penduduk_list";
import { pendudukGetTool } from "./tools/penduduk_get";
import { pendudukCreateTool } from "./tools/penduduk_create";
import { pendudukUpdateTool } from "./tools/penduduk_update";
import { pendudukDeleteTool } from "./tools/penduduk_delete";
import { pendudukStatsTool } from "./tools/penduduk_stats";
import { pendudukPublicCheckTool } from "./tools/penduduk_public_check";
import { pendudukExportCsvTool } from "./tools/penduduk_export_csv";
import { pendudukImportBulkTool } from "./tools/penduduk_import_bulk";
import { pendudukTruncateTool } from "./tools/penduduk_truncate";
import { lookupTools } from "./tools/lookup_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-db
 * Domain: PostgreSQL CRUD, Prisma, Redis Cache, Bulk Ops, Log Versioning
 * Mengonsolidasi data kependudukan dan administrasi basis data.
 */
export function createDbMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-db",
    version: "6.0.2",
  });

  registerDbTools(server);

  return server;
}

export function registerDbTools(server: McpServer): void {
  pendudukListTool(server);
  pendudukGetTool(server);
  pendudukCreateTool(server);
  pendudukUpdateTool(server);
  pendudukDeleteTool(server);
  pendudukStatsTool(server);
  pendudukPublicCheckTool(server);
  pendudukExportCsvTool(server);
  pendudukImportBulkTool(server);
  pendudukTruncateTool(server);
  lookupTools(server);
}
