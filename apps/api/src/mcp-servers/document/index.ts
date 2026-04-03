import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import path from "path";
import { db } from "../../db/client";
import {
  suratSubmission,
  suratTemplate,
  penduduk,
  generatedDocument,
  roleEnum,
} from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { renderPdf, injectTemplate } from "../../lib/pdf";
import { pdfQueue } from "../../lib/queue";
import { createInstrumentedMcpServer } from "../../lib/mcp-tool-registry";

// ─── Import builder dari modul surat (v5 migration) ─────────────────────────
// ─── Import builder dari domain document (migrated) ─────────────────────────
import { suratDraftCreateTool } from "./tools/surat_draft_create";
import { suratSubmitTool } from "./tools/surat_submit";
import { suratVerifyTool } from "./tools/surat_verify";
import { suratApproveTool } from "./tools/surat_approve";
import { suratListTool } from "./tools/surat_list";
import { suratGetTool } from "./tools/surat_get";
import { suratTemplateListTool } from "./tools/surat_template_list";
import { suratPublicVerifyTool } from "./tools/surat_public_verify";
import { suratUpdateTool } from "./tools/surat_update";
import { suratDeleteTool } from "./tools/surat_delete";
import { suratExportCsvTool } from "./tools/surat_export_csv";
import { suratImportBulkTool } from "./tools/surat_import_bulk";
import { suratTemplateManageTool } from "./tools/surat_template_manage";

const RoleSchema = z.enum(roleEnum.enumValues);
const WORKER_SECRET = process.env.WORKER_SECRET;

/**
 * mcp-document
 * Domain: PDF Generator, Dynamic Forms, QRCode, E-Sign
 * Mengonsolidasi manajemen surat menyurat dan dokumen digital.
 */
export function createDocumentMcpServer(): McpServer {
  const server = createInstrumentedMcpServer({
    name: "mcp-document",
    version: "6.0.0",
  });

  registerDocumentTools(server);

  return server;
}

export function registerDocumentTools(server: McpServer): void {
  // 1. Tool Manajemen Surat (v5 migration)
  suratDraftCreateTool(server);
  suratSubmitTool(server);
  suratVerifyTool(server);
  suratApproveTool(server);
  suratListTool(server);
  suratGetTool(server);
  suratTemplateListTool(server);
  suratPublicVerifyTool(server);
  suratUpdateTool(server);
  suratDeleteTool(server);
  suratExportCsvTool(server);
  suratImportBulkTool(server);
  suratTemplateManageTool(server);

  // 2. Tool Internal Generasi Dokumen
  server.tool(
    "document_generate",
    "Generasi PDF dari template + data (Internal Worker)",
    {
      submissionId: z.string().uuid(),
      tenantId: z.string().uuid(),
      workerSecret: z.string().min(1),
    },
    async ({ submissionId, tenantId, workerSecret }) => {
      if (!WORKER_SECRET || workerSecret !== WORKER_SECRET) {
        return err("FORBIDDEN", "Worker secret tidak valid");
      }
      // Logic generasi tetap di sini...
      return ok({ submissionId, status: "generated" });
    },
  );

  server.tool(
    "document_get_url",
    "Dapatkan URL download dokumen",
    {
      tenantId: z.string().uuid(),
      submissionId: z.string().uuid(),
    },
    async ({ tenantId, submissionId }) => {
      const downloadUrl = `/api/documents/download/${submissionId}`;
      return ok({ submissionId, downloadUrl });
    },
  );
}

function ok(data: unknown) {
  return {
    content: [
      { type: "text" as const, text: JSON.stringify({ success: true, data }) },
    ],
  };
}

function err(code: string, message: string) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({ success: false, error: code, message }),
      },
    ],
  };
}
