import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { profilTools } from "./tools/profil_tools";
import { informasiTools } from "./tools/informasi_tools";
import { laporanTools } from "./tools/laporan_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-cms
 * Domain: Berita, Profil Desa, Pengumuman, Banner, Agenda
 * Mengonsolidasi manajemen konten publik dan informasi desa.
 */
export function createCmsMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-cms",
    version: "6.0.2",
  });

  registerCmsTools(server);

  return server;
}

export function registerCmsTools(server: McpServer): void {
  profilTools(server);
  informasiTools(server);
  laporanTools(server);
}
