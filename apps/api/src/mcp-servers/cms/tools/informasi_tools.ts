import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { db } from "../../../db/client.js";
import { berita, galeri, keuangan, perangkatDesa, laporanWarga } from "../../../db/schema.js";
import { eq, and, desc, sql } from "drizzle-orm";
import { recordAudit } from "../../../lib/audit.js";

export function informasiTools(server: McpServer) {
  // ─── NEWS / BERITA ─────────────────────────────────────────────────────────
  server.tool(
    "news_list",
    "Ambil daftar berita/kabar desa",
    { 
      tenantId: z.string().uuid(), 
      limit: z.number().default(10),
      offset: z.number().default(0)
    },
    async ({ tenantId, limit, offset }) => {
      const rows = await db
        .select()
        .from(berita)
        .where(and(eq(berita.tenantId, tenantId), eq(berita.status, "PUBLISHED")))
        .orderBy(desc(berita.publishedAt))
        .limit(limit)
        .offset(offset);
      
      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }] };
    }
  );

  server.tool(
    "news_get",
    "Ambil detail berita berdasarkan slug",
    { tenantId: z.string().uuid(), slug: z.string() },
    async ({ tenantId, slug }) => {
      const [row] = await db
        .select()
        .from(berita)
        .where(and(eq(berita.tenantId, tenantId), eq(berita.slug, slug)))
        .limit(1);
      
      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: row || null }) }] };
    }
  );

  // ─── GALLERY ───────────────────────────────────────────────────────────────
  server.tool(
    "gallery_list",
    "Ambil daftar galeri desa",
    { 
      tenantId: z.string().uuid(), 
      tipe: z.enum(["HERO", "GALLERY"]).default("GALLERY") 
    },
    async ({ tenantId, tipe }) => {
      const rows = await db
        .select()
        .from(galeri)
        .where(and(eq(galeri.tenantId, tenantId), eq(galeri.tipe, tipe)))
        .orderBy(desc(galeri.createdAt));
      
      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }] };
    }
  );

  // ─── FINANCE / APBDES ──────────────────────────────────────────────────────
  server.tool(
    "finance_summary",
    "Ambil ringkasan APBDes per tahun",
    { tenantId: z.string().uuid(), tahun: z.number() },
    async ({ tenantId, tahun }) => {
      const rows = await db
        .select()
        .from(keuangan)
        .where(and(eq(keuangan.tenantId, tenantId), eq(keuangan.tahun, tahun)));
      
      // Calculate summary
      const summary = {
        pendapatan: 0,
        belanja: 0,
        realisasiPendapatan: 0,
        realisasiBelanja: 0,
        items: rows,
        details: rows
      };

      rows.forEach(item => {
        const nominal = parseFloat(item.nominal) || 0;
        const realisasi = parseFloat(item.realisasi || "0") || 0;
        if (item.jenis === "PENDAPATAN") {
          summary.pendapatan += nominal;
          summary.realisasiPendapatan += realisasi;
        } else if (item.jenis === "BELANJA") {
          summary.belanja += nominal;
          summary.realisasiBelanja += realisasi;
        }
      });

      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: summary }) }] };
    }
  );

  // ─── APPARATUS / PERANGKAT ─────────────────────────────────────────────────
  server.tool(
    "apparatus_list",
    "Ambil daftar perangkat desa",
    { tenantId: z.string().uuid() },
    async ({ tenantId }) => {
      const rows = await db
        .select()
        .from(perangkatDesa)
        .where(and(eq(perangkatDesa.tenantId, tenantId), eq(perangkatDesa.isActive, true)))
        .orderBy(perangkatDesa.order);
      
      return { content: [{ type: "text", text: JSON.stringify({ success: true, data: rows }) }] };
    }
  );
}


