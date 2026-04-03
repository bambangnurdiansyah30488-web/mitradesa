/**
 * mcp-registry.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Registry pusat MCP — mengagregasikan SEMUA tool dari seluruh modul server.
 * Mendukung multi-tenancy murni: setiap tool wajib menyertakan `tenantId`.
 * Prinsip: Nol-Hardcode — tidak ada data identitas desa di sini.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createInstrumentedMcpServer } from "./lib/mcp-tool-registry";

// ─── Import builder dari setiap modul (Arsitektur v6.0) ───────────────────────
import {
  createCoreMcpServer,
  registerCoreTools,
} from "./mcp-servers/core/index";
import {
  createAuthMcpServer,
  registerAuthTools,
} from "./mcp-servers/auth/index";
import {
  createTenantMcpServer,
  registerTenantTools,
} from "./mcp-servers/tenant/index";
import { createDbMcpServer, registerDbTools } from "./mcp-servers/db/index";
import {
  createPipelineMcpServer,
  registerPipelineTools,
} from "./mcp-servers/pipeline/index";
import {
  createQueueMcpServer,
  registerQueueTools,
} from "./mcp-servers/queue/index";
import {
  createDocumentMcpServer,
  registerDocumentTools,
} from "./mcp-servers/document/index";
import {
  createNotifyMcpServer,
  registerNotifyTools,
} from "./mcp-servers/notify/index";
import {
  createInfraMcpServer,
  registerInfraTools,
} from "./mcp-servers/infra/index";
import {
  createMarketMcpServer,
  registerMarketTools,
} from "./mcp-servers/market/index";
import { createCmsMcpServer, registerCmsTools } from "./mcp-servers/cms/index";

// ─── Registry metadata ───────────────────────────────────────────────────────

export type McpServerFactory = () => McpServer;

export interface McpRegistryEntry {
  name: string;
  path: string;
  factory: McpServerFactory;
  port: number;
}

/**
 * Daftar MCP domains aktif.
 * Ref: D:\mitra\mcp\generate-mcp-v6.js
 */
export const MCP_REGISTRY: McpRegistryEntry[] = [
  {
    name: "mcp-core",
    path: "/mcp/core",
    port: 4000,
    factory: createCoreMcpServer,
  },
  {
    name: "mcp-auth",
    path: "/mcp/auth",
    port: 4001,
    factory: createAuthMcpServer,
  },
  {
    name: "mcp-tenant",
    path: "/mcp/tenant",
    port: 4002,
    factory: createTenantMcpServer,
  },
  { name: "mcp-db", path: "/mcp/db", port: 4003, factory: createDbMcpServer },
  {
    name: "mcp-pipeline",
    path: "/mcp/pipeline",
    port: 4004,
    factory: createPipelineMcpServer,
  },
  {
    name: "mcp-queue",
    path: "/mcp/queue",
    port: 4005,
    factory: createQueueMcpServer,
  },
  {
    name: "mcp-document",
    path: "/mcp/document",
    port: 4006,
    factory: createDocumentMcpServer,
  },
  {
    name: "mcp-notify",
    path: "/mcp/notify",
    port: 4009,
    factory: createNotifyMcpServer,
  },
  {
    name: "mcp-infra",
    path: "/mcp/infra",
    port: 4011,
    factory: createInfraMcpServer,
  },
  {
    name: "mcp-market",
    path: "/mcp/market",
    port: 4013,
    factory: createMarketMcpServer,
  },
  {
    name: "mcp-cms",
    path: "/mcp/cms",
    port: 4014,
    factory: createCmsMcpServer,
  },
];

/**
 * createUnifiedMcpServer
 * ─────────────────────────────────────────────────────────────────────────────
 * Membuat satu McpServer yang mengagregasikan tool dari semua domain aktif.
 * Menstabilkan connection pooling via unified entry point.
 */
export function createUnifiedMcpServer(): McpServer {
  const unified = createInstrumentedMcpServer({
    name: "mitra-unified-mcp-v6",
    version: "6.0.0",
  });

  const registrars: Array<{
    name: string;
    register: (server: McpServer) => void;
  }> = [
    { name: "mcp-core", register: registerCoreTools },
    { name: "mcp-auth", register: registerAuthTools },
    { name: "mcp-tenant", register: registerTenantTools },
    { name: "mcp-db", register: registerDbTools },
    { name: "mcp-pipeline", register: registerPipelineTools },
    { name: "mcp-queue", register: registerQueueTools },
    { name: "mcp-document", register: registerDocumentTools },
    { name: "mcp-notify", register: registerNotifyTools },
    { name: "mcp-infra", register: registerInfraTools },
    { name: "mcp-market", register: registerMarketTools },
    { name: "mcp-cms", register: registerCmsTools },
  ];

  for (const entry of registrars) {
    try {
      entry.register(unified);
    } catch (err) {
      console.error(`[MCP] Gagal memuat modul ${entry.name}:`, err);
    }
  }

  return unified;
}
