import { createHash } from "crypto";

/**
 * Hash NIK dengan SHA256 + tenantId sebagai salt.
 * NIK TIDAK PERNAH disimpan plain text di database.
 */
export function hashNik(nik: string, tenantId: string): string {
  return createHash("sha256")
    .update(`${nik}:${tenantId}`)
    .digest("hex");
}

/**
 * Mask NIK untuk display: ****-****-****-XXXX
 * Menerima nikHash (hex string), ambil 4 karakter terakhir sebagai penanda unik.
 */
export function maskNik(nikHash: string): string {
  // Gunakan 4 karakter terakhir dari hash sebagai identifikasi unik (bukan 4 digit NIK asli)
  const last4 = nikHash.slice(-4).toUpperCase();
  return `****-****-****-${last4}`;
}
