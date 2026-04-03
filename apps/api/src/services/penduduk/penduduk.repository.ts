import { db } from "../../db/client";
import { penduduk } from "../../db/schema";
import { eq, and } from "drizzle-orm";

export class PendudukRepository {
  async findByNik(tenantId: string, nik: string) {
    const result = await db
      .select()
      .from(penduduk)
      .where(and(eq(penduduk.tenantId, tenantId), eq(penduduk.nik, nik)))
      .limit(1);
    return result[0];
  }

  async create(data: typeof penduduk.$inferInsert) {
    const result = await db.insert(penduduk).values(data).returning();
    return result[0];
  }

  async update(id: string, data: Partial<typeof penduduk.$inferInsert>) {
    const result = await db
      .update(penduduk)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(penduduk.id, id))
      .returning();
    return result[0];
  }
}
