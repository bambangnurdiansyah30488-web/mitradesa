import { db } from "../db/client";
import { auditLog } from "../db/schema";

interface AuditParams {
  tenantId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  payload?: any;
}

/**
 * Utilitas untuk merekam audit log setiap ada perubahan data sensitif.
 */
export async function recordAudit(params: AuditParams): Promise<void> {
  const { tenantId, userId, action, entityType, entityId, payload } = params;
  
  try {
    await db.insert(auditLog).values({
      tenantId,
      userId,
      action,
      entityType,
      entityId,
      payload: payload ?? null,
    });
  } catch (error) {
    console.error(`[AUDIT] Gagal menulis audit log: ${action}`, error);
    // Kita tidak menghentikan flow utama (insert/update data) jika audit log gagal,
    // namun dalam sistem perbankan/militer ini mungkin harus melempar error.
  }
}
