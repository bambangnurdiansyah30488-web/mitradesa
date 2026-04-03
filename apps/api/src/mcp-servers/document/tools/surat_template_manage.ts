import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client";
import { suratTemplate } from "../../../db/schema";
import { eq, and, like, not } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit";
import { randomUUID } from "node:crypto";


async function getUniqueCode(tenantId: string, baseCode: string, excludeId?: string): Promise<string> {
  if (!baseCode) return "";
  
  const existing = await db
    .select({ code: suratTemplate.code })
    .from(suratTemplate)
    .where(and(
      eq(suratTemplate.tenantId, tenantId),
      like(suratTemplate.code, `${baseCode}%`),
      ...(excludeId ? [not(eq(suratTemplate.id, excludeId))] : [])
    ));

  const codes = existing.map(e => e.code).filter(c => c !== null) as string[];
  if (!codes.includes(baseCode)) return baseCode;

  let i = 1;
  while (codes.includes(`${baseCode}.${i}`)) {
    i++;
  }
  return `${baseCode}.${i}`;
}

export function suratTemplateManageTool(server: McpServer) {
  server.tool(
    "surat_template_create",
    "Buat jenis surat (template) baru",
    {
      tenantId: z.string().uuid(),
      name: z.string().min(1),
      code: z.string().optional(),
      description: z.string().optional(),
      dna: z.array(z.any()).default([]),
      htmlTemplate: z.string().default("<p>Template default</p>"),
      createdBy: z.string().uuid(),
    },
    async ({ tenantId, name, code, description, dna, htmlTemplate, createdBy }) => {
      const finalCode = code ? await getUniqueCode(tenantId, code) : undefined;
      const [newTemplate] = await db
        .insert(suratTemplate)
        .values({
          tenantId,
          name,
          code: finalCode,
          description,
          dna,
          htmlTemplate,
          isActive: true,
        })
        .returning();

      await recordAudit({
        tenantId,
        userId: createdBy,
        action: "CREATE_TEMPLATE",
        entityType: "surat_template",
        entityId: newTemplate.id,
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: newTemplate }) }],
      };
    }
  );

  server.tool(
    "surat_template_update",
    "Update data jenis surat (template)",
    {
      tenantId: z.string().uuid(),
      id: z.string().uuid(),
      name: z.string().optional(),
      code: z.string().optional(),
      description: z.string().optional(),
      dna: z.array(z.any()).optional(),
      htmlTemplate: z.string().optional(),
      isActive: z.boolean().optional(),
      updatedBy: z.string().uuid(),
    },
    async ({ tenantId, id, name, code, description, dna, htmlTemplate, isActive, updatedBy }) => {
      const finalCode = code ? await getUniqueCode(tenantId, code, id) : undefined;
      const [updatedTemplate] = await db
        .update(suratTemplate)
        .set({
          ...(name && { name }),
          ...(code !== undefined && { code: finalCode }),
          ...(description !== undefined && { description }),
          ...(dna !== undefined && { dna }),
          ...(htmlTemplate && { htmlTemplate }),
          ...(isActive !== undefined && { isActive }),
        })
        .where(and(eq(suratTemplate.id, id), eq(suratTemplate.tenantId, tenantId)))
        .returning();

      if (!updatedTemplate) {
        return {
          content: [{ type: "text", text: JSON.stringify({ success: false, message: "Template tidak ditemukan" }) }],
        };
      }

      await recordAudit({
        tenantId,
        userId: updatedBy,
        action: "UPDATE_TEMPLATE",
        entityType: "surat_template",
        entityId: id,
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: updatedTemplate }) }],
      };
    }
  );

  server.tool(
    "surat_template_delete",
    "Hapus atau nonaktifkan jenis surat (template)",
    {
      tenantId: z.string().uuid(),
      id: z.string().uuid(),
      deletedBy: z.string().uuid(),
      permanent: z.boolean().default(false),
    },
    async ({ tenantId, id, deletedBy, permanent }) => {
      if (permanent) {
        await db
          .delete(suratTemplate)
          .where(and(eq(suratTemplate.id, id), eq(suratTemplate.tenantId, tenantId)));
      } else {
        await db
          .update(suratTemplate)
          .set({ isActive: false })
          .where(and(eq(suratTemplate.id, id), eq(suratTemplate.tenantId, tenantId)));
      }

      await recordAudit({
        tenantId,
        userId: deletedBy,
        action: permanent ? "DELETE_TEMPLATE_PERMANENT" : "DEACTIVATE_TEMPLATE",
        entityType: "surat_template",
        entityId: id,
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, message: "Template berhasil diproses" }) }],
      };
    }
  );

  server.tool(
    "surat_template_export_csv",
    "Export seluruh daftar jenis surat ke format CSV",
    {
      tenantId: z.string().uuid(),
      requestedBy: z.string().uuid(),
    },
    async ({ tenantId, requestedBy }) => {
      const rows = await db
        .select()
        .from(suratTemplate)
        .where(eq(suratTemplate.tenantId, tenantId));

      if (rows.length === 0) {
        return { content: [{ type: "text", text: JSON.stringify({ success: false, message: "Tidak ada data untuk diekspor" }) }] };
      }

      const header = ["NAMA", "KODE", "DESKRIPSI", "DNA_JSON", "IS_ACTIVE"];
      const csvRows = rows.map((r) => [
        `"${r.name}"`,
        `"${r.code || ""}"`,
        `"${(r.description || "").replace(/"/g, '""')}"`,
        `"${JSON.stringify(r.dna || []).replace(/"/g, '""')}"`,
        `"${r.isActive}"`
      ]);

      const csvContent = [header.join(","), ...csvRows.map(r => r.join(","))].join("\n");
      const encodedUrl = `data:text/csv;charset=utf-8;base64,${Buffer.from(csvContent).toString("base64")}`;

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, url: encodedUrl, filename: "Master_Jenis_Surat.csv" }) }],
      };
    }
  );

  server.tool(
    "surat_template_import_bulk",
    "Import massal jenis surat dari daftar record",
    {
      tenantId: z.string().uuid(),
      importedBy: z.string().uuid(),
      records: z.array(z.object({
        name: z.string().optional(),
        nama: z.string().optional(), // From CSV
        code: z.string().optional(),
        kode: z.string().optional(), // From CSV
        description: z.string().optional(),
        deskripsi: z.string().optional(), // From CSV
        dna: z.array(z.any()).optional(),
        dna_json: z.string().optional(), // From raw CSV if not parsed
        isActive: z.boolean().optional(),
        is_active: z.union([z.boolean(), z.string()]).optional(), // From CSV
      })),
    },
    async ({ tenantId, importedBy, records }) => {
      console.log(`[IMPORT] Starting bulk import for tenant ${tenantId}, records: ${records.length}`);
      let inserted = 0;
      let updated = 0;

      for (const rec of records) {
        const name = rec.name || rec.nama;
        if (!name) continue;

        const code = rec.code || rec.kode || null;
        const description = rec.description || rec.deskripsi || null;
        let dna = rec.dna;
        if (!dna && rec.dna_json) {
          try { dna = JSON.parse(rec.dna_json); } catch (e) { dna = []; }
        }
        
        let isActive = rec.isActive;
        if (isActive === undefined && rec.is_active !== undefined) {
          isActive = rec.is_active === true || rec.is_active === "true";
        }
        if (isActive === undefined) isActive = true;

        // Upsert by name + tenantId
        const existing = await db
          .select()
          .from(suratTemplate)
          .where(and(eq(suratTemplate.tenantId, tenantId), eq(suratTemplate.name, name)))
          .limit(1);

        if (existing.length > 0) {
          await db
            .update(suratTemplate)
            .set({
              code: code ?? existing[0].code,
              description: description ?? existing[0].description,
              dna: dna ?? existing[0].dna,
              isActive: isActive,
            })
            .where(eq(suratTemplate.id, existing[0].id));
          updated++;
        } else {
          await db.insert(suratTemplate).values({
            id: randomUUID(),
            tenantId,
            name: name,
            code: code,
            description: description,
            dna: dna || [],
            isActive: isActive,
            htmlTemplate: "<p>Template terimpor otomatis.</p>"
          });
          inserted++;
        }
      }
      
      console.log(`[IMPORT] Finished: ${inserted} inserted, ${updated} updated`);

      await recordAudit({
        tenantId,
        userId: importedBy,
        action: "IMPORT_TEMPLATES",
        entityType: "surat_template",
        entityId: tenantId,
        payload: { inserted, updated, total: records.length }
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ success: true, data: { inserted, updated } }) }]
      };
    }
  );
}
