import type { ApiResponse } from "@mitradesa/shared-types";
import { saveTokens, getAccessToken, clearTokens, clearUser } from "./auth";

const BASE_URL = "/mcp";
const REQUEST_TIMEOUT_MS = 15000;
const REQUEST_RETRY_COUNT = 1;

/**
 * Resolves the tenant domain dynamically from the current window location.
 * Defaults to 'serunimumbul' during local development.
 */
export function getTenantDomain(): string {
  const hostname = window.location.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return "serunimumbul";
  }
  return hostname.split(".")[0];
}

// ─── Token management ─────────────────────────────────────────────────────────

// Promise-based lock prevents parallel refresh stampedes.
let refreshPromise: Promise<string | null> | null = null;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function shouldRetryResponse(res: Response) {
  return res.status >= 500 || res.status === 429;
}

function getNetworkErrorMessage(err: unknown) {
  if (err instanceof DOMException && err.name === "AbortError") {
    return "Permintaan melebihi batas waktu, silakan coba lagi.";
  }
  if (err instanceof Error) return err.message;
  return "Terjadi gangguan jaringan";
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return null;
    try {
      const res = await fetch(`${BASE_URL}/auth`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: Date.now(),
          method: "tools/call",
          params: { name: "auth_refresh", arguments: { refreshToken } },
        }),
      });
      if (!res.ok) return null;
      const json = await res.json();
      const content = json?.result?.content?.[0]?.text;
      if (!content) return null;
      const parsed = JSON.parse(content);
      if (!parsed.success) return null;
      const newToken: string = parsed.data.accessToken;
      saveTokens(newToken, refreshToken);
      return newToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ─── Core MCP caller ─────────────────────────────────────────────────────────

export async function mcpCall<T>(
  server: string,
  tool: string,
  args: Record<string, unknown>,
  _retry = true,
): Promise<ApiResponse<T>> {
  const token = getAccessToken();

  // FIX: wrap the entire fetch in try-catch to handle network errors (offline,
  // DNS failure, CORS) as structured ApiError instead of unhandled rejections.
  console.log(`[MCP] Calling ${server}/${tool}...`, args);

  // --- EXTREME REFACTOR: Redirect Bulk Import to raw REST API ---
  if (tool === "penduduk_import_bulk") {
    try {
      const res = await fetchWithTimeout(
        "/api/penduduk/import",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(args),
        },
        30000,
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
      return json;
    } catch (err: any) {
      return { success: false, error: "INTERNAL_ERROR", message: err.message };
    }
  }

  const endpoint = `${BASE_URL}/${server}`;
  const payload = JSON.stringify({
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: { name: tool, arguments: args },
  });

  let res: Response | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= REQUEST_RETRY_COUNT; attempt += 1) {
    try {
      res = await fetchWithTimeout(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: payload,
      });

      if (attempt < REQUEST_RETRY_COUNT && shouldRetryResponse(res)) {
        await wait(300 * (attempt + 1));
        continue;
      }

      break;
    } catch (networkErr) {
      lastError = networkErr;
      if (attempt < REQUEST_RETRY_COUNT) {
        await wait(300 * (attempt + 1));
        continue;
      }
    }
  }

  if (!res) {
    return {
      success: false,
      error: "INTERNAL_ERROR",
      message: `Tidak dapat terhubung ke server: ${getNetworkErrorMessage(lastError)}`,
    };
  }

  console.log(`[MCP] Response HTTP ${res.status} from ${server}/${tool}`);

  // Auto-refresh on 401 then retry once
  if (res.status === 401 && _retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return mcpCall<T>(server, tool, args, false);
    }
    // Refresh failed — clear session
    clearTokens();
    clearUser();
    // Removed window.location.href = "/login" to prevent hard redirects from public pages
    return {
      success: false,
      error: "AUTH_INVALID",
      message: "Sesi habis, silakan login kembali",
    };
  }

  if (!res.ok) {
    // FIX: attempt to read error body for richer messages (e.g. 413)
    let message = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson.message) message = errJson.message;
    } catch {
      // ignore — use default message
    }
    return { success: false, error: "INTERNAL_ERROR", message };
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    return {
      success: false,
      error: "INTERNAL_ERROR",
      message: "Response bukan JSON valid dari server",
    };
  }

  const content = (json as any)?.result?.content?.[0]?.text;
  if (!content) {
    return {
      success: false,
      error: "INTERNAL_ERROR",
      message: "Response tidak valid dari MCP server",
    };
  }

  try {
    return JSON.parse(content) as ApiResponse<T>;
  } catch {
    return {
      success: false,
      error: "INTERNAL_ERROR",
      message: "Gagal parse response dari MCP server",
    };
  }
}

// ─── PROFIL DESA ──────────────────────────────────────────────────────────────
export const profilApi = {
  getTenantByDomain: (domain: string) =>
    mcpCall<{ id: string }>("cms", "get_tenant_by_domain", { domain }),
  get: (tenantId: string) => mcpCall("cms", "get_profil_desa", { tenantId }),
  update: (data: {
    tenantId: string;
    updatedBy: string;
    updatedByRole: string;
    name?: string;
    domain?: string;
  }) => mcpCall("cms", "update_profil_desa", data),
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (nik: string, password: string, tenantDomain: string) =>
    mcpCall("auth", "auth_login", { nik, password, tenantDomain }),
  register: (data: {
    nik: string;
    password: string;
    email?: string;
    phone: string;
    tenantDomain: string;
  }) => mcpCall("auth", "auth_register", data),
  refresh: (refreshToken: string) =>
    mcpCall("auth", "auth_refresh", { refreshToken }),
  forgotPassword: (nik: string, newPassword: string, tenantDomain: string) =>
    mcpCall("auth", "auth_forgot_password", { nik, newPassword, tenantDomain }),
};

// ─── PENDUDUK ─────────────────────────────────────────────────────────────────
export const pendudukApi = {
  list: (
    tenantId: string,
    search?: string,
    page = 1,
    limit = 20,
    filters?: {
      jenisKelamin?: string;
      dusun?: string;
      agama?: string;
      pendidikan?: string;
      statusPerkawinan?: string;
    },
  ) =>
    mcpCall("db", "penduduk_list", {
      tenantId,
      search,
      page,
      limit,
      ...filters,
    }),
  get: (tenantId: string, id: string, callerRole: string) =>
    mcpCall("db", "penduduk_get", { tenantId, id, callerRole }),
  create: (data: Record<string, unknown>) =>
    mcpCall("db", "penduduk_create", data),
  update: (data: Record<string, unknown>) =>
    mcpCall("db", "penduduk_update", data),
  delete: (tenantId: string, id: string, deletedBy: string) =>
    mcpCall("db", "penduduk_delete", { tenantId, id, deletedBy }),
  stats: (tenantId: string) =>
    mcpCall<{
      totalPenduduk: number;
      totalKeluarga: number;
      usia: { anak: number; dewasa: number; lansia: number };
    }>("db", "penduduk_stats", { tenantId }),
  publicCheck: (tenantId: string, nik: string) =>
    mcpCall<{
      id: string;
      nama: string;
      tanggalLahir: string;
      tempatLahir: string;
      jenisKelamin: string;
      pekerjaan: string;
      agama: string;
      kewarganegaraan: string;
      dusun: string;
      rt: string;
      rw?: string;
      desa: string;
      kecamatan: string;
      kabupaten: string;
      provinsi: string;
      alamatLengkap: string;
    }>("db", "penduduk_public_check", { tenantId, nik }),
  exportCsv: (tenantId: string) =>
    mcpCall<string>("db", "penduduk_export_csv", { tenantId }),
  importBulk: (tenantId: string, importedBy: string, records: any[]) =>
    mcpCall<{
      totalProcessed: number;
      inserted: number;
      updated: number;
      failed: number;
      errors: string[];
    }>("db", "penduduk_import_bulk", { tenantId, importedBy, records }),
  truncate: (tenantId: string, userId: string) =>
    mcpCall("db", "penduduk_truncate", { tenantId, userId }),
  wilayahList: (tenantId: string) =>
    mcpCall<any[]>("db", "db_wilayah_list", { tenantId }),
  pekerjaanList: () => mcpCall<any[]>("db", "db_pekerjaan_list", {}),
  apbdesRecap: (tenantId: string, tahun: number) =>
    mcpCall<any[]>("db", "db_apbdes_recap", { tenantId, tahun }),
};

// ─── SURAT ────────────────────────────────────────────────────────────────────
export const suratApi = {
  templateList: (tenantId: string) =>
    mcpCall("document", "surat_template_list", { tenantId }),
  templateCreate: (data: Record<string, unknown>) =>
    mcpCall("document", "surat_template_create", data),
  templateUpdate: (data: Record<string, unknown>) =>
    mcpCall("document", "surat_template_update", data),
  templateDelete: (
    tenantId: string,
    id: string,
    deletedBy: string,
    permanent = false,
  ) =>
    mcpCall("document", "surat_template_delete", {
      tenantId,
      id,
      deletedBy,
      permanent,
    }),
  templateExportCsv: (tenantId: string, requestedBy: string) =>
    mcpCall<{ url: string; filename: string }>(
      "document",
      "surat_template_export_csv",
      { tenantId, requestedBy },
    ),
  templateImportBulk: (tenantId: string, importedBy: string, records: any[]) =>
    mcpCall<{ inserted: number; updated: number }>(
      "document",
      "surat_template_import_bulk",
      { tenantId, importedBy, records },
    ),
  draftCreate: (data: Record<string, unknown>) =>
    mcpCall("document", "surat_draft_create", data),
  update: (data: Record<string, unknown>) =>
    mcpCall("document", "surat_update", data),
  delete: (
    tenantId: string,
    submissionId: string,
    deletedBy: string,
    deletedByRole: string,
  ) =>
    mcpCall("document", "surat_delete", {
      tenantId,
      submissionId,
      deletedBy,
      deletedByRole,
    }),
  submit: (tenantId: string, submissionId: string, submittedBy: string) =>
    mcpCall("document", "surat_submit", {
      tenantId,
      submissionId,
      submittedBy,
    }),
  verify: (data: Record<string, unknown>) =>
    mcpCall("document", "surat_verify", data),
  approve: (data: Record<string, unknown>) =>
    mcpCall("document", "surat_approve", data),
  list: (tenantId: string, status = "ALL", page = 1, limit = 20) =>
    mcpCall("document", "surat_list", { tenantId, status, page, limit }),
  get: (tenantId: string, submissionId: string) =>
    mcpCall("document", "surat_get", { tenantId, submissionId }),
  exportCsv: (tenantId: string, status: string, requestedBy: string) =>
    mcpCall<{ url: string; filename: string }>("document", "surat_export_csv", {
      tenantId,
      status,
      requestedBy,
    }),
  importBulk: (tenantId: string, importedBy: string, records: any[]) =>
    mcpCall<{ inserted: number; failed: number; errors: string[] }>(
      "document",
      "surat_import_bulk",
      { tenantId, importedBy, records },
    ),
  publicVerify: (submissionId: string) =>
    mcpCall<{
      nomorSurat: string;
      nama: string;
      tglApprove: string;
      tipe: string;
      penandatangan: string;
    }>("document", "surat_public_verify", { submissionId }),
};

// ─── ADMIN ────────────────────────────────────────────────────────────────────
export const adminApi = {
  userList: (tenantId: string, callerRole: string) =>
    mcpCall("tenant", "admin_user_list", { tenantId, callerRole }),
  userCreate: (data: Record<string, unknown>) =>
    mcpCall("tenant", "admin_user_create", data),
  updateRole: (data: {
    tenantId: string;
    userId: string;
    newRole: "ADMIN" | "OPERATOR";
    updatedBy: string;
    updatedByRole: string;
  }) => mcpCall("tenant", "admin_user_update_role", data),
  deactivate: (data: {
    tenantId: string;
    userId: string;
    deactivatedBy: string;
    deactivatedByRole: string;
  }) => mcpCall("tenant", "admin_user_deactivate", data),
};

// ─── AUDIT ────────────────────────────────────────────────────────────────────
export const auditApi = {
  list: (
    tenantId: string,
    callerRole: string,
    opts?: {
      userId?: string;
      entityType?: string;
      action?: string;
      dateFrom?: string;
      dateTo?: string;
      page?: number;
      limit?: number;
    },
  ) => mcpCall("infra", "audit_log_list", { tenantId, callerRole, ...opts }),
  write: (data: {
    tenantId: string;
    userId: string;
    action: string;
    entityType: string;
    entityId: string;
    payload?: Record<string, unknown>;
  }) => mcpCall("infra", "audit_log_write", data),
};

// ─── DOCUMENT ─────────────────────────────────────────────────────────────────
export const documentApi = {
  getUrl: (tenantId: string, submissionId: string, expiresIn = 3600) =>
    mcpCall("media", "document_get_url", { tenantId, submissionId, expiresIn }),
  regenerate: (
    tenantId: string,
    submissionId: string,
    requestedBy: string,
    requestedByRole: string,
  ) =>
    mcpCall("media", "document_regenerate", {
      tenantId,
      submissionId,
      requestedBy,
      requestedByRole,
    }),
};

// ─── NOTIFICATION ─────────────────────────────────────────────────────────────
export const notificationApi = {
  send: (data: {
    tenantId: string;
    callerRole: string;
    phone: string;
    message: string;
    submissionId?: string;
  }) => mcpCall("notify", "notification_send", data),
  sendBulk: (data: {
    tenantId: string;
    callerRole: string;
    targets: Array<{ phone: string; message: string }>;
  }) => mcpCall("notify", "notification_send_bulk", data),
  status: (tenantId: string, submissionId: string) =>
    mcpCall("notify", "notification_status", { tenantId, submissionId }),
};
// ─── INFORMASI / EKOSISTEM ────────────────────────────────────────────────────
export const informasiApi = {
  newsList: (tenantId: string, limit = 10, offset = 0) =>
    mcpCall<any[]>("cms", "news_list", { tenantId, limit, offset }),
  newsGet: (tenantId: string, slug: string) =>
    mcpCall<any>("cms", "news_get", { tenantId, slug }),
  financeSummary: (tenantId: string, tahun: number) =>
    mcpCall<any>("cms", "finance_summary", { tenantId, tahun }),
  apparatusList: (tenantId: string) =>
    mcpCall<any[]>("cms", "apparatus_list", { tenantId }),
  galleryList: (tenantId: string, tipe: "HERO" | "GALLERY" = "GALLERY") =>
    mcpCall<any[]>("cms", "gallery_list", { tenantId, tipe }),
  laporanSubmit: (data: {
    tenantId: string;
    nama: string;
    kontak?: string;
    isiLaporan: string;
  }) => mcpCall<any>("cms", "cms_laporan_submit", data),
  laporanList: (tenantId: string) =>
    mcpCall<any[]>("cms", "cms_laporan_list", { tenantId }),
};
