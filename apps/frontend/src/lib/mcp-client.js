import { saveTokens, getAccessToken, clearTokens, clearUser } from "./auth";
const BASE_URL = "/mcp";
const REQUEST_TIMEOUT_MS = 15000;
const REQUEST_RETRY_COUNT = 1;
/**
 * Resolves the tenant domain dynamically from the current window location.
 * Defaults to 'serunimumbul' during local development.
 */
export function getTenantDomain() {
    const hostname = window.location.hostname;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
        return "serunimumbul";
    }
    return hostname.split(".")[0];
}
// ─── Token management ─────────────────────────────────────────────────────────
// Promise-based lock prevents parallel refresh stampedes.
let refreshPromise = null;
function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function fetchWithTimeout(input, init, timeoutMs = REQUEST_TIMEOUT_MS) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(input, { ...init, signal: controller.signal });
    }
    finally {
        window.clearTimeout(timeoutId);
    }
}
function shouldRetryResponse(res) {
    return res.status >= 500 || res.status === 429;
}
function getNetworkErrorMessage(err) {
    if (err instanceof DOMException && err.name === "AbortError") {
        return "Permintaan melebihi batas waktu, silakan coba lagi.";
    }
    if (err instanceof Error)
        return err.message;
    return "Terjadi gangguan jaringan";
}
async function refreshAccessToken() {
    if (refreshPromise)
        return refreshPromise;
    refreshPromise = (async () => {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken)
            return null;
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
            if (!res.ok)
                return null;
            const json = await res.json();
            const content = json?.result?.content?.[0]?.text;
            if (!content)
                return null;
            const parsed = JSON.parse(content);
            if (!parsed.success)
                return null;
            const newToken = parsed.data.accessToken;
            saveTokens(newToken, refreshToken);
            return newToken;
        }
        catch {
            return null;
        }
        finally {
            refreshPromise = null;
        }
    })();
    return refreshPromise;
}
// ─── Core MCP caller ─────────────────────────────────────────────────────────
export async function mcpCall(server, tool, args, _retry = true) {
    const token = getAccessToken();
    // FIX: wrap the entire fetch in try-catch to handle network errors (offline,
    // DNS failure, CORS) as structured ApiError instead of unhandled rejections.
    console.log(`[MCP] Calling ${server}/${tool}...`, args);
    // --- EXTREME REFACTOR: Redirect Bulk Import to raw REST API ---
    if (tool === "penduduk_import_bulk") {
        try {
            const res = await fetchWithTimeout("/api/penduduk/import", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify(args),
            }, 30000);
            const json = await res.json();
            if (!res.ok)
                throw new Error(json.message || `HTTP ${res.status}`);
            return json;
        }
        catch (err) {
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
    let res = null;
    let lastError = null;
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
        }
        catch (networkErr) {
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
            return mcpCall(server, tool, args, false);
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
            if (errJson.message)
                message = errJson.message;
        }
        catch {
            // ignore — use default message
        }
        return { success: false, error: "INTERNAL_ERROR", message };
    }
    let json;
    try {
        json = await res.json();
    }
    catch {
        return {
            success: false,
            error: "INTERNAL_ERROR",
            message: "Response bukan JSON valid dari server",
        };
    }
    const content = json?.result?.content?.[0]?.text;
    if (!content) {
        return {
            success: false,
            error: "INTERNAL_ERROR",
            message: "Response tidak valid dari MCP server",
        };
    }
    try {
        return JSON.parse(content);
    }
    catch {
        return {
            success: false,
            error: "INTERNAL_ERROR",
            message: "Gagal parse response dari MCP server",
        };
    }
}
// ─── PROFIL DESA ──────────────────────────────────────────────────────────────
export const profilApi = {
    getTenantByDomain: (domain) => mcpCall("cms", "get_tenant_by_domain", { domain }),
    get: (tenantId) => mcpCall("cms", "get_profil_desa", { tenantId }),
    update: (data) => mcpCall("cms", "update_profil_desa", data),
};
// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
    login: (nik, password, tenantDomain) => mcpCall("auth", "auth_login", { nik, password, tenantDomain }),
    register: (data) => mcpCall("auth", "auth_register", data),
    refresh: (refreshToken) => mcpCall("auth", "auth_refresh", { refreshToken }),
    forgotPassword: (nik, newPassword, tenantDomain) => mcpCall("auth", "auth_forgot_password", { nik, newPassword, tenantDomain }),
};
// ─── PENDUDUK ─────────────────────────────────────────────────────────────────
export const pendudukApi = {
    list: (tenantId, search, page = 1, limit = 20, filters) => mcpCall("db", "penduduk_list", {
        tenantId,
        search,
        page,
        limit,
        ...filters,
    }),
    get: (tenantId, id, callerRole) => mcpCall("db", "penduduk_get", { tenantId, id, callerRole }),
    create: (data) => mcpCall("db", "penduduk_create", data),
    update: (data) => mcpCall("db", "penduduk_update", data),
    delete: (tenantId, id, deletedBy) => mcpCall("db", "penduduk_delete", { tenantId, id, deletedBy }),
    stats: (tenantId) => mcpCall("db", "penduduk_stats", { tenantId }),
    publicCheck: (tenantId, nik) => mcpCall("db", "penduduk_public_check", { tenantId, nik }),
    exportCsv: (tenantId) => mcpCall("db", "penduduk_export_csv", { tenantId }),
    importBulk: (tenantId, importedBy, records) => mcpCall("db", "penduduk_import_bulk", { tenantId, importedBy, records }),
    truncate: (tenantId, userId) => mcpCall("db", "penduduk_truncate", { tenantId, userId }),
    wilayahList: (tenantId) => mcpCall("db", "db_wilayah_list", { tenantId }),
    pekerjaanList: () => mcpCall("db", "db_pekerjaan_list", {}),
    apbdesRecap: (tenantId, tahun) => mcpCall("db", "db_apbdes_recap", { tenantId, tahun }),
};
// ─── SURAT ────────────────────────────────────────────────────────────────────
export const suratApi = {
    templateList: (tenantId) => mcpCall("document", "surat_template_list", { tenantId }),
    templateCreate: (data) => mcpCall("document", "surat_template_create", data),
    templateUpdate: (data) => mcpCall("document", "surat_template_update", data),
    templateDelete: (tenantId, id, deletedBy, permanent = false) => mcpCall("document", "surat_template_delete", {
        tenantId,
        id,
        deletedBy,
        permanent,
    }),
    templateExportCsv: (tenantId, requestedBy) => mcpCall("document", "surat_template_export_csv", { tenantId, requestedBy }),
    templateImportBulk: (tenantId, importedBy, records) => mcpCall("document", "surat_template_import_bulk", { tenantId, importedBy, records }),
    draftCreate: (data) => mcpCall("document", "surat_draft_create", data),
    update: (data) => mcpCall("document", "surat_update", data),
    delete: (tenantId, submissionId, deletedBy, deletedByRole) => mcpCall("document", "surat_delete", {
        tenantId,
        submissionId,
        deletedBy,
        deletedByRole,
    }),
    submit: (tenantId, submissionId, submittedBy) => mcpCall("document", "surat_submit", {
        tenantId,
        submissionId,
        submittedBy,
    }),
    verify: (data) => mcpCall("document", "surat_verify", data),
    approve: (data) => mcpCall("document", "surat_approve", data),
    list: (tenantId, status = "ALL", page = 1, limit = 20) => mcpCall("document", "surat_list", { tenantId, status, page, limit }),
    get: (tenantId, submissionId) => mcpCall("document", "surat_get", { tenantId, submissionId }),
    exportCsv: (tenantId, status, requestedBy) => mcpCall("document", "surat_export_csv", {
        tenantId,
        status,
        requestedBy,
    }),
    importBulk: (tenantId, importedBy, records) => mcpCall("document", "surat_import_bulk", { tenantId, importedBy, records }),
    publicVerify: (submissionId) => mcpCall("document", "surat_public_verify", { submissionId }),
};
// ─── ADMIN ────────────────────────────────────────────────────────────────────
export const adminApi = {
    userList: (tenantId, callerRole) => mcpCall("tenant", "admin_user_list", { tenantId, callerRole }),
    userCreate: (data) => mcpCall("tenant", "admin_user_create", data),
    updateRole: (data) => mcpCall("tenant", "admin_user_update_role", data),
    deactivate: (data) => mcpCall("tenant", "admin_user_deactivate", data),
};
// ─── AUDIT ────────────────────────────────────────────────────────────────────
export const auditApi = {
    list: (tenantId, callerRole, opts) => mcpCall("infra", "audit_log_list", { tenantId, callerRole, ...opts }),
    write: (data) => mcpCall("infra", "audit_log_write", data),
};
// ─── DOCUMENT ─────────────────────────────────────────────────────────────────
export const documentApi = {
    getUrl: (tenantId, submissionId, expiresIn = 3600) => mcpCall("media", "document_get_url", { tenantId, submissionId, expiresIn }),
    regenerate: (tenantId, submissionId, requestedBy, requestedByRole) => mcpCall("media", "document_regenerate", {
        tenantId,
        submissionId,
        requestedBy,
        requestedByRole,
    }),
};
// ─── NOTIFICATION ─────────────────────────────────────────────────────────────
export const notificationApi = {
    send: (data) => mcpCall("notify", "notification_send", data),
    sendBulk: (data) => mcpCall("notify", "notification_send_bulk", data),
    status: (tenantId, submissionId) => mcpCall("notify", "notification_status", { tenantId, submissionId }),
};
// ─── INFORMASI / EKOSISTEM ────────────────────────────────────────────────────
export const informasiApi = {
    newsList: (tenantId, limit = 10, offset = 0) => mcpCall("cms", "news_list", { tenantId, limit, offset }),
    newsGet: (tenantId, slug) => mcpCall("cms", "news_get", { tenantId, slug }),
    financeSummary: (tenantId, tahun) => mcpCall("cms", "finance_summary", { tenantId, tahun }),
    apparatusList: (tenantId) => mcpCall("cms", "apparatus_list", { tenantId }),
    galleryList: (tenantId, tipe = "GALLERY") => mcpCall("cms", "gallery_list", { tenantId, tipe }),
    laporanSubmit: (data) => mcpCall("cms", "cms_laporan_submit", data),
    laporanList: (tenantId) => mcpCall("cms", "cms_laporan_list", { tenantId }),
};
