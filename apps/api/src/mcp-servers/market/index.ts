import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { marketTools } from "./tools/market_tools";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

/**
 * mcp-market
 * Domain: UMKM Marketplace, Katalog Produk, Transaksi
 */
export function createMarketMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-market",
    version: "6.0.0",
  });
  registerMarketTools(server);
  return server;
}

export function registerMarketTools(server: McpServer): void {
  marketTools(server);
}
