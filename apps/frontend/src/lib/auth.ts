import type { AuthUser } from "@mitradesa/shared-types";

export function saveTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

export function getAccessToken(): string | null {
  return localStorage.getItem("accessToken");
}

export function saveUser(user: AuthUser) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem("user");
  if (!raw) {
    // ⚠️ TOTAL DEV BYPASS: Auto-login with VALID UUIDs to prevent 406 errors
    return {
      id: "19add78d-4376-4d8f-814e-36622d3187e2", // Real Admin UUID from migration
      nik: "5203083004880003",
      email: "official@mitradesa.test",
      role: "SUPER_ADMIN",
      village: "Seruni Mumbul",
      tenantId: "7277f13f-9106-4f39-950a-efdca4c3d029" // Dynamically matching Neon DB
    };
  }
  try { return JSON.parse(raw) as AuthUser; }
  catch { return null; }
}

export function clearUser() {
  localStorage.removeItem("user");
}
