#!/usr/bin/env npx tsx
import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createUnifiedMcpServer } from "./mcp-registry.js";

/**
 * mcp-stdio.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Entry point untuk menjalankan "mitra-unified" MCP server melalui STDIO.
 * Digunakan untuk integrasi langsung dengan AI clients (Claude Desktop, Cursor, dll).
 */

async function main() {
  try {
    const server = createUnifiedMcpServer();
    const transport = new StdioServerTransport();

    console.error("[MCP] Starting mitra-unified server on stdio...");
    await server.connect(transport);
    console.error("[MCP] Server initialized and listening.");
  } catch (err: any) {
    console.error("[MCP] CRITICAL ERROR:", err.message);
    process.exit(1);
  }
}

main();
