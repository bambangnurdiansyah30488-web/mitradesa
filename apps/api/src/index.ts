import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { MCP_REGISTRY } from "./mcp-registry.js";
import { processPendudukImport } from "./services/penduduk_import_service.js";
import { SuratModuleController } from "./controllers/surat/surat_module.controller.js";
import { extractAuth } from "./middleware/auth.middleware.js";
import { getRegisteredTools } from "./lib/mcp-tool-registry.js";

const app = express();
const PORT = process.env.PORT || 3001;
const JSON_BODY_LIMIT = process.env.JSON_BODY_LIMIT || "10mb";

const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const PUBLIC_AUTH_TOOLS = new Set([
  "auth_login",
  "auth_register",
  "auth_refresh",
  "auth_forgot_password",
]);

function isAuthServerName(serverName: string): boolean {
  return serverName === "auth" || serverName === "mcp-auth";
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  try {
    const user = extractAuth(req.headers.authorization);
    (req as any).user = user;
    next();
  } catch (err: any) {
    res.status(401).json({
      error: err?.code || "AUTH_INVALID",
      message: err?.message || "Unauthorized",
    });
  }
}

function createIpRateLimiter(windowMs: number, maxRequests: number) {
  const visits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const current = visits.get(key);

    if (!current || now > current.resetAt) {
      visits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (current.count >= maxRequests) {
      const retryAfterSeconds = Math.ceil((current.resetAt - now) / 1000);
      res.setHeader("Retry-After", retryAfterSeconds.toString());
      res
        .status(429)
        .json({ error: "RATE_LIMITED", message: "Terlalu banyak request" });
      return;
    }

    current.count += 1;
    visits.set(key, current);
    next();
  };
}

// Middlewares
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(createIpRateLimiter(60_000, 120));
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(express.urlencoded({ limit: JSON_BODY_LIMIT, extended: true }));

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Document Download (Proxy/Direct) ─────────────────────────────────────────
app.get("/api/download", requireAuth, (req, res) => {
  try {
    const filePath = req.query.path as string;
    if (!filePath) return res.status(400).json({ error: "Path missing" });

    const STORAGE_PATH = process.env.STORAGE_PATH || "d:/mitra/storage";
    const storageRoot = path.resolve(STORAGE_PATH);
    const normalizedPath = filePath.replace(/\\/g, "/");

    if (path.isAbsolute(normalizedPath)) {
      return res
        .status(400)
        .json({ error: "INVALID_PATH", message: "Path tidak valid" });
    }

    const resolvedFilePath = path.resolve(storageRoot, normalizedPath);
    const relativePath = path.relative(storageRoot, resolvedFilePath);

    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      return res
        .status(403)
        .json({ error: "FORBIDDEN", message: "Akses file ditolak" });
    }

    if (!fs.existsSync(resolvedFilePath)) {
      return res
        .status(404)
        .json({ error: "FILE_NOT_FOUND", message: "Berkas tidak ditemukan" });
    }

    if (path.extname(resolvedFilePath).toLowerCase() !== ".pdf") {
      return res.status(400).json({
        error: "INVALID_FILE_TYPE",
        message: "Hanya file PDF yang diizinkan",
      });
    }

    const filename = path.basename(resolvedFilePath);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Type", "application/pdf");
    fs.createReadStream(resolvedFilePath).pipe(res);
  } catch (err) {
    console.error("[Download] Error:", err);
    res
      .status(500)
      .json({ error: "INTERNAL_ERROR", message: "Gagal mengunduh dokumen" });
  }
});

// ─── Penduduk Bulk Import (REST Extension) ────────────────────────────────────
app.post("/api/penduduk/import", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;

    const tenantId = user.tenantId;
    const importedBy = user.userId;
    const records = req.body.records || [];

    console.log(
      `[API] Bulk import: tenantId=${tenantId}, importedBy=${importedBy}, records=${records.length}`,
    );

    if (!records.length) {
      return res.status(400).json({
        success: false,
        message: "Tidak ada data records untuk diimpor",
      });
    }

    const result = await processPendudukImport(tenantId, importedBy, records);
    res.json({ success: true, data: result });
  } catch (err: any) {
    console.error("[REST Import] FULL ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  }
});

// ─── SURAT MODULE ────────────────────────────────────────────────────────────
const suratController = new SuratModuleController();
app.post("/surat/draft", requireAuth, (req, res) =>
  suratController.createDraft(req, res),
);
app.post("/surat/submit", requireAuth, (req, res) =>
  suratController.submit(req, res),
);
app.post("/surat/:id/verify", requireAuth, (req, res) =>
  suratController.verify(req, res),
);
app.post("/surat/:id/approve", requireAuth, (req, res) =>
  suratController.approve(req, res),
);
app.get("/verify/:id", (req, res) => suratController.verifyPublic(req, res));

// ─── MCP Tool Dispatcher (Ultra Stable) ──────────────────────────────────────
// This manual dispatcher avoids the SDK transport's strict header negotiation and subfolder import issues.
app.post("/mcp/:server", async (req, res) => {
  const serverName = req.params.server;
  const matched = MCP_REGISTRY.find(
    (s) => s.path === `/mcp/${serverName}` || s.name === serverName,
  );

  if (!matched) {
    return res.status(404).json({
      error: "NOT_FOUND",
      message: `MCP server '${serverName}' not found`,
    });
  }

  // Set explicit Content-Type to prevent any automatic 406 generation
  res.setHeader("Content-Type", "application/json");

  const serverInstance = matched.factory();
  const { method, params, id } = req.body;
  const authServer =
    isAuthServerName(serverName) ||
    matched.path === "/mcp/auth" ||
    matched.name === "mcp-auth";

  try {
    console.log(
      `[API] MCP Request [${serverName}] - Method: ${method} [ID: ${id}]`,
    );

    const isPublicAuthRequest =
      authServer &&
      (method === "initialize" ||
        method === "tools/list" ||
        (method === "tools/call" && PUBLIC_AUTH_TOOLS.has(params?.name)));

    let user: { tenantId: string; userId: string; role: string } | null = null;
    if (!isPublicAuthRequest) {
      try {
        user = extractAuth(req.headers.authorization);
        (req as any).user = user;
      } catch (authErr: any) {
        return res.status(401).json({
          jsonrpc: "2.0",
          id,
          error: { code: -32001, message: authErr?.message || "Unauthorized" },
        });
      }
    }

    const tools = getRegisteredTools(serverInstance);

    if (tools.size === 0) {
      console.error(
        `[API] [${serverName}] No tools registered or failed to initialize registry`,
      );
      return res.status(500).json({
        jsonrpc: "2.0",
        id,
        error: {
          code: -32603,
          message: "Server MCP belum siap atau tool registry kosong",
        },
      });
    }

    // Helper to resolve tool handler by name
    const getTool = (name: string) => {
      return tools.get(name);
    };

    if (method === "tools/list") {
      const toolsMetadata = Array.from(tools.entries()).map(
        ([name, t]: any) => ({
          name,
          description: t.description,
          inputSchema: t.inputSchema,
        }),
      );
      return res.json({
        jsonrpc: "2.0",
        id,
        result: { tools: toolsMetadata },
      });
    }

    if (method === "tools/call") {
      if (!params?.name) {
        return res.status(400).json({
          jsonrpc: "2.0",
          id,
          error: {
            code: -32602,
            message: "Invalid params: tool name is required",
          },
        });
      }

      const toolName = params.name;
      const tool = getTool(toolName);

      if (!tool) {
        console.warn(`[API] [${serverName}] Tool not found: ${toolName}`);
        return res.status(404).json({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Tool not found: ${params.name}` },
        });
      }

      try {
        const actorArgs = user
          ? {
              tenantId: user.tenantId,
              createdBy: user.userId,
              updatedBy: user.userId,
              submittedBy: user.userId,
              verifiedBy: user.userId,
              approvedBy: user.userId,
              deactivatedBy: user.userId,
              callerRole: user.role,
              createdByRole: user.role,
              updatedByRole: user.role,
              verifiedByRole: user.role,
              approvedByRole: user.role,
              deactivatedByRole: user.role,
            }
          : {};

        const toolArguments = {
          ...(params.arguments || {}),
          ...actorArgs,
        };

        const toolResult = await tool.handler(toolArguments);
        return res.json({
          jsonrpc: "2.0",
          id,
          result: toolResult,
        });
      } catch (handlerErr: any) {
        console.error(
          `[API] [${serverName}] [${params.name}] Handler Error:`,
          handlerErr,
        );
        return res.status(500).json({
          jsonrpc: "2.0",
          id,
          error: {
            code: -32603,
            message:
              handlerErr.message || "Internal error during tool execution",
          },
        });
      }
    }

    // Default response for other protocol methods (initialize, ping, etc.)
    // We return a generic success to satisfy the client handshake if it happens.
    if (method === "initialize") {
      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: serverName, version: "1.0.0" },
        },
      });
    }

    res.json({
      jsonrpc: "2.0",
      id,
      error: {
        code: -32601,
        message: `Method '${method}' not implemented in custom dispatcher`,
      },
    });
  } catch (err: any) {
    console.error(`[MCP Dispatcher] Critical Error on ${serverName}:`, err);
    res.status(500).json({
      jsonrpc: "2.0",
      id,
      error: { code: -32603, message: err.message },
    });
  }
});

// Initialize and Listen
app.listen(PORT as number, "0.0.0.0", () => {
  console.log(
    `\n🚀 MITRA Professional Backend (Express) running on http://localhost:${PORT}`,
  );
  console.log(`   → health check: http://localhost:${PORT}/health`);
  console.log(`   → bulk import: http://localhost:${PORT}/api/penduduk/import`);
  console.log(`   → mcp serving : ${MCP_REGISTRY.length} servers attached\n`);
});

// Graceful Shutdown
process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
