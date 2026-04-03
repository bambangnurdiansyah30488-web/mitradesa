/**
 * db/seed.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Script seeding database menggunakan Drizzle ORM.
 *
 * Yang dibuat:
 *   1. Default Tenant  : "Desa Seruni Mumbul" (hanya untuk testing awal)
 *   2. SUPER_ADMIN     : admin@serunimumbul.desa.id / Admin@1234
 *   3. Sample Penduduk : 3 data contoh untuk pengujian frontend (Flat Schema)
 *   4. Surat Templates : 2 template surat umum (Domisili & SKCK)
 */

import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import * as schema from "./schema";
import { eq, and, isNull } from "drizzle-orm";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 5_000,
});

const db = drizzle(pool, { schema });

function log(msg: string) { process.stdout.write(`  ${msg}\n`); }
function logSection(title: string) { process.stdout.write(`\n▶ ${title}\n`); }

async function seed() {
  process.stdout.write("\n🌱 Memulai database seeding...\n");

  try {
    // ── 1. TENANT ─────────────────────────────────────────────────────────────
    logSection("Membuat tenant default...");
    let tenantId: string;
    const existingTenant = await db.select({ id: schema.tenant.id }).from(schema.tenant).where(eq(schema.tenant.domain, "serunimumbul")).limit(1);
    if (existingTenant.length > 0) {
      tenantId = existingTenant[0].id; log(`✓ Tenant sudah ada: ${tenantId}`);
    } else {
      const [newTenant] = await db.insert(schema.tenant).values({ name: "Desa Seruni Mumbul", domain: "serunimumbul" }).returning({ id: schema.tenant.id, name: schema.tenant.name });
      tenantId = newTenant.id; log(`✓ Tenant dibuat: ${newTenant.name} (${tenantId})`);
    }

    // ── 2. SUPER_ADMIN ────────────────────────────────────────────────────────
    logSection("Membuat akun SUPER_ADMIN...");
    const adminEmail = "admin@serunimumbul.desa.id";
    const existingAdmin = await db.select({ id: schema.adminUser.id }).from(schema.adminUser).where(and(eq(schema.adminUser.tenantId, tenantId), eq(schema.adminUser.email, adminEmail))).limit(1);
    if (existingAdmin.length > 0) {
      log(`✓ Admin sudah ada: ${adminEmail}`);
    } else {
      const passwordHash = await bcrypt.hash("Admin@1234", 12);
      const [newAdmin] = await db.insert(schema.adminUser).values({ tenantId, nik: "5201010101000000", email: adminEmail, passwordHash, role: "SUPER_ADMIN", isActive: true }).returning({ id: schema.adminUser.id, email: schema.adminUser.email });
      log(`✓ Admin dibuat: ${newAdmin.email}`);
    }

    // ── 3. PENDUDUK SAMPLE (FLAT SCHEMA) ─────────────────────────────────────────
    logSection("Membuat data penduduk contoh...");
    const dummyPenduduk = [
      {
        nomorKK: "5201010101000001",
        nik: "5201010101800001",
        nama: "Budi Santoso",
        jenisKelamin: "Laki-Laki",
        tempatLahir: "Lombok Tengah",
        tanggalLahir: "1980-01-01",
        pendidikan: "S1",
        pekerjaan: "Wiraswasta",
        agama: "Islam",
        statusHubunganKeluarga: "Kepala Keluarga",
        statusPerkawinan: "Kawin",
        kewarganegaraan: "WNI",
        provinsi: "NTB", kabupaten: "Lombok Tengah", kecamatan: "Kopang", desa: "Seruni Mumbul", dusun: "Timur", rw: "01", rt: "01",
        namaIbu: "Siti Aminah",
        namaAyah: "Supardi",
        golonganDarah: "O",
        pendapatanBulanan: "5.000.000",
      },
      {
        nomorKK: "5201010101000001",
        nik: "5201010101820001",
        nama: "Siti Rahayu",
        jenisKelamin: "Perempuan",
        tempatLahir: "Mataram",
        tanggalLahir: "1982-05-15",
        pendidikan: "SMA",
        pekerjaan: "Mengurus Rumah Tangga",
        agama: "Islam",
        statusHubunganKeluarga: "Istri",
        statusPerkawinan: "Kawin",
        kewarganegaraan: "WNI",
        provinsi: "NTB", kabupaten: "Lombok Tengah", kecamatan: "Kopang", desa: "Seruni Mumbul", dusun: "Timur", rw: "01", rt: "01",
        namaIbu: "Fatimah",
        namaAyah: "Haji Sulaiman",
        golonganDarah: "A",
      },
      {
        nomorKK: "5201010101000002",
        nik: "5201010101750001",
        nama: "Ahmad Fauzi",
        jenisKelamin: "Laki-Laki",
        tempatLahir: "Kopang",
        tanggalLahir: "1975-03-20",
        pendidikan: "SMA",
        pekerjaan: "Petani/Pekebun",
        agama: "Islam",
        statusHubunganKeluarga: "Kepala Keluarga",
        statusPerkawinan: "Kawin",
        kewarganegaraan: "WNI",
        provinsi: "NTB", kabupaten: "Lombok Tengah", kecamatan: "Kopang", desa: "Seruni Mumbul", dusun: "Barat", rw: "02", rt: "01",
        namaIbu: "Nurul",
        namaAyah: "Mamat",
        golonganDarah: "B",
      },
    ];

    for (const p of dummyPenduduk) {
      const existingP = await db.select({ id: schema.penduduk.id }).from(schema.penduduk).where(and(eq(schema.penduduk.tenantId, tenantId), eq(schema.penduduk.nik, p.nik), isNull(schema.penduduk.deletedAt))).limit(1);
      if (existingP.length > 0) {
        log(`  ✓ Penduduk sudah ada: ${p.nama}`);
      } else {
        await db.insert(schema.penduduk).values({ tenantId, ...p });
        log(`  ✓ Penduduk dibuat: ${p.nama}`);
      }
    }

    // ── 4. SURAT TEMPLATES ────────────────────────────────────────────────────
    logSection("Membuat template surat...");
    const templates = [
      { name: "Surat Keterangan Domisili", htmlTemplate: "<h1>Surat Keterangan Domisili</h1>" },
      { name: "Surat Pengantar SKCK", htmlTemplate: "<h1>Surat Pengantar SKCK</h1>" }
    ];

    for (const tmpl of templates) {
      const existing = await db.select({ id: schema.suratTemplate.id }).from(schema.suratTemplate).where(and(eq(schema.suratTemplate.tenantId, tenantId), eq(schema.suratTemplate.name, tmpl.name))).limit(1);
      if (existing.length === 0) {
        await db.insert(schema.suratTemplate).values({ tenantId, name: tmpl.name, htmlTemplate: tmpl.htmlTemplate, isActive: true });
        log(`✓ Template dibuat: ${tmpl.name}`);
      }
    }

    // ── 5. VILLAGE PROFILE ───────────────────────────────────────────────────
    logSection("Membuat profil desa...");
    const existingProfile = await db.select().from(schema.villageProfile).where(eq(schema.villageProfile.tenantId, tenantId)).limit(1);
    if (existingProfile.length === 0) {
      await db.insert(schema.villageProfile).values({
        tenantId,
        namaDesa: "Desa Seruni Mumbul",
        alamat: "Jl. Raya Seruni Mumbul No. 1",
        visi: "Mewujudkan Desa Seruni Mumbul yang Mandiri, Sejahtera, dan Berbudaya.",
        misi: "1. Meningkatkan kualitas SDM; 2. Optimalisasi potensi desa; 3. Tata kelola transparan.",
        kontak: "08123456789",
        email: "desa@serunimumbul.id",
        website: "https://serunimumbul.id",
        sejarah: "Desa Seruni Mumbul didirikan pada tahun...",
      });
      log("✓ Profil desa dibuat.");
    } else {
      log("✓ Profil desa sudah ada.");
    }

    // ── 6. PUBLIC WILAYAH & PEKERJAAN ─────────────────────────────────────────
    logSection("Membuat data wilayah & pekerjaan...");
    const wilCount = await db.select().from(schema.publicWilayah).where(eq(schema.publicWilayah.tenantId, tenantId)).limit(1);
    if (wilCount.length === 0) {
      await db.insert(schema.publicWilayah).values([
        { tenantId, dusun: "Timur", rw: "01", rt: "01", keterangan: "Wilayah Timur" },
        { tenantId, dusun: "Barat", rw: "02", rt: "01", keterangan: "Wilayah Barat" }
      ]);
      log("✓ Data wilayah awal dibuat.");
    }

    const pekCount = await db.select().from(schema.publicPekerjaan).limit(1);
    if (pekCount.length === 0) {
      await db.insert(schema.publicPekerjaan).values([
        { nama: "Petani/Pekebun" },
        { nama: "Wiraswasta" },
        { nama: "PNS" },
        { nama: "Karyawan Swasta" },
        { nama: "Mengurus Rumah Tangga" }
      ]);
      log("✓ Data pekerjaan awal dibuat.");
    }

    process.stdout.write("\n✅ Seeding selesai!\n");
  } catch (err) {
    console.error("\n❌ Seeding gagal:", err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
