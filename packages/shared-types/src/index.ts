// ─── ENUMS ───────────────────────────────────────────────────────────────────

export type Role = "SUPER_ADMIN" | "ADMIN" | "OPERATOR";

export type SuratStatus = "DRAFT" | "VERIFIKASI" | "SELESAI" | "DITOLAK";

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  tenantId: string;
  role: Role;
  nik: string;
  iat: number;
  exp: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  nik: string;
  email?: string;
  role: Role;
  village?: string;
  tenantId: string;
}

// ─── TENANT ──────────────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  createdAt: string;
}

// ─── PENDUDUK ─────────────────────────────────────────────────────────────────

export interface Penduduk {
  id: string;
  tenantId: string;
  nama: string;
  nikMasked: string; // ****-****-****-XXXX (NIK tidak pernah plain text)
  tanggalLahir: string; // ISO date
  alamat: string;
  keluargaId?: string;
  createdAt: string;
  deletedAt?: string;
}

export interface PendudukListResponse {
  data: Penduduk[];
  total: number;
  page: number;
  limit: number;
}

// ─── SURAT ────────────────────────────────────────────────────────────────────

export interface SuratTemplate {
  id: string;
  tenantId: string;
  name: string;
  htmlTemplate: string;
  isActive: boolean;
  createdAt: string;
}

export interface SuratSubmission {
  id: string;
  tenantId: string;
  pendudukId: string;
  templateId: string;
  data: Record<string, unknown>;
  status: SuratStatus;
  createdAt: string;
  updatedAt: string;
  // Joined fields (optional)
  penduduk?: Penduduk;
  template?: Pick<SuratTemplate, "id" | "name">;
  generatedDocument?: GeneratedDocument;
}

export interface GeneratedDocument {
  // FIX: `submissionId` was previously marked required but was never returned
  // by the API (only `id` and `downloadUrl` are exposed to clients).
  // Made optional to match the actual API contract.
  id: string;
  submissionId?: string;
  downloadUrl: string; // /api/documents/download/:submissionId
  generatedAt: string;
}

export interface SuratListResponse {
  data: SuratSubmission[];
  total: number;
  page: number;
  limit: number;
}

// ─── ADMIN ────────────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string;
  tenantId: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

// ─── AUDIT ────────────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  tenantId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  payload?: Record<string, unknown>;
  createdAt: string;
}

// ─── API RESPONSE WRAPPER ────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: ErrorCode;
  message: string;
  details?: { field: string; message: string }[];
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export type ErrorCode =
  | "AUTH_INVALID"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT"
  | "INTERNAL_ERROR"
  | "PAYLOAD_TOO_LARGE";
