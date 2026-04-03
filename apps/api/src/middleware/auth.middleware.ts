import { verifyToken } from "../lib/jwt";
import type { JwtPayload, Role } from "@mitradesa/shared-types";

export interface AuthContext {
  userId: string;
  tenantId: string;
  role: Role;
}

/**
 * Verifikasi Bearer token dari header Authorization.
 * Throws error dengan code FORBIDDEN jika tidak valid.
 */
export function extractAuth(authHeader: string | undefined): AuthContext {
  if (!authHeader?.startsWith("Bearer ")) {
    throw { code: "AUTH_INVALID", message: "Authorization header tidak ditemukan" };
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyToken(token) as JwtPayload;
    return {
      userId: payload.userId,
      tenantId: payload.tenantId,
      role: payload.role,
    };
  } catch {
    throw { code: "AUTH_INVALID", message: "Token tidak valid atau sudah expired" };
  }
}

/**
 * Guard: pastikan caller memiliki role yang diizinkan.
 */
export function requireRole(caller: AuthContext, allowed: Role[]): void {
  if (!allowed.includes(caller.role)) {
    throw {
      code: "FORBIDDEN",
      message: `Aksi ini membutuhkan role: ${allowed.join(" atau ")}`,
    };
  }
}

/**
 * Guard: pastikan tenantId dari caller cocok dengan tenantId resource.
 */
export function requireTenant(callerTenantId: string, resourceTenantId: string): void {
  if (callerTenantId !== resourceTenantId) {
    throw { code: "FORBIDDEN", message: "Akses lintas tenant tidak diizinkan" };
  }
}
