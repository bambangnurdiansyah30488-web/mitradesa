import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ─── ENUMS ───────────────────────────────────────────────────────────────────

export const roleEnum = pgEnum("role", ["SUPER_ADMIN", "ADMIN", "OPERATOR"]);
export const suratStatusEnum = pgEnum("surat_status", [
  "DRAFT",
  "VERIFIKASI",
  "SELESAI",
  "DITOLAK",
]);

// ─── TENANT ──────────────────────────────────────────────────────────────────

export const tenant = pgTable("tenant", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  domain: varchar("domain", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── ADMIN USER ───────────────────────────────────────────────────────────────

export const adminUser = pgTable("admin_user", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  nik: varchar("nik", { length: 16 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("OPERATOR"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  tenantNikIdx: uniqueIndex("admin_tenant_nik_idx").on(table.tenantId, table.nik),
}));

// ─── PENDUDUK ─────────────────────────────────────────────────────────────────

export const penduduk = pgTable("penduduk", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  
  // Identity & Address
  nomorKK: varchar("nomor_kk", { length: 32 }),
  nik: varchar("nik", { length: 16 }).notNull(),
  nama: varchar("nama", { length: 255 }).notNull(),
  jenisKelamin: varchar("jenis_kelamin", { length: 50 }),
  tempatLahir: varchar("tempat_lahir", { length: 255 }),
  tanggalLahir: varchar("tanggal_lahir", { length: 100 }),
  statusHubunganKeluarga: varchar("status_hubungan_keluarga", { length: 100 }), // STATUS_DALAM_KK
  statusPerkawinan: varchar("status_perkawinan", { length: 100 }),
  agama: varchar("agama", { length: 100 }),
  pendidikan: varchar("pendidikan", { length: 255 }),
  pekerjaan: varchar("pekerjaan", { length: 255 }),
  kewarganegaraan: varchar("kewarganegaraan", { length: 100 }).default("WNI"),
  
  // Location Detail
  rt: varchar("rt", { length: 50 }),
  rw: varchar("rw", { length: 50 }),
  dusun: varchar("dusun", { length: 255 }),
  desa: varchar("desa", { length: 255 }),
  kecamatan: varchar("kecamatan", { length: 255 }),
  kabupaten: varchar("kabupaten", { length: 255 }),
  provinsi: varchar("provinsi", { length: 255 }),

  // Socio-Economic & Housing
  pendapatanBulanan: varchar("pendapatan_bulanan", { length: 100 }),
  suku: varchar("suku", { length: 100 }),
  kepemilikanRumah: varchar("kepemilikan_rumah", { length: 100 }),
  luasRumah: varchar("luas_rumah", { length: 100 }),
  jumlahLantai: varchar("jumlah_lantai", { length: 50 }),
  jenisLantai: varchar("jenis_lantai", { length: 100 }),
  jenisDinding: varchar("jenis_dinding", { length: 100 }),
  jenisAtap: varchar("jenis_atap", { length: 100 }),
  kepemilikanTanah: varchar("kepemilikan_tanah", { length: 100 }),
  luasTanah: varchar("luas_tanah", { length: 100 }),
  penerangan: varchar("penerangan", { length: 100 }),
  energiMasak: varchar("energi_masak", { length: 100 }),
  mck: varchar("mck", { length: 100 }),
  sumberAir: varchar("sumber_air", { length: 100 }),

  // Welfare & Health
  bantuanSosial: varchar("bantuan_sosial", { length: 255 }),
  bantuanExtra: varchar("bantuan_extra", { length: 255 }),
  bpjsKesehatan: varchar("bpjs_kesehatan", { length: 100 }),
  bpjsKetenagakerjaan: varchar("bpjs_ketenagakerjaan", { length: 100 }),
  kepemilikanAset: text("kepemilikan_aset"),
  kondisiFisik: varchar("kondisi_fisik", { length: 255 }),
  namaIbu: varchar("nama_ibu", { length: 255 }),
  namaAyah: varchar("nama_ayah", { length: 255 }),
  golonganDarah: varchar("golongan_darah", { length: 50 }),
  phone: varchar("phone", { length: 20 }),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  deletedAt: timestamp("deleted_at"),
}, (table) => ({
  tenantNikIdx: uniqueIndex("tenant_nik_idx").on(table.tenantId, table.nik),
}));

// ─── SURAT TEMPLATE ───────────────────────────────────────────────────────────

export const suratTemplate = pgTable("surat_template", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }), 
  description: text("description"),
  dna: jsonb("dna").notNull().default([]), // Array of dynamic fields definitions {"name": "", "label": "", "type": "text"}
  htmlTemplate: text("html_template").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── SURAT SUBMISSION ─────────────────────────────────────────────────────────

export const suratSubmission = pgTable("surat_submission", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  pendudukId: uuid("penduduk_id")
    .notNull()
    .references(() => penduduk.id, { onDelete: "cascade" }),
  templateId: uuid("template_id")
    .notNull()
    .references(() => suratTemplate.id, { onDelete: "cascade" }),
  nomorUrut: integer("nomor_urut"), // Isolated unique sequence per letter
  nomorSurat: varchar("nomor_surat", { length: 150 }), // Auto-numbering from approve action
  data: jsonb("data").notNull().default({}),
  status: suratStatusEnum("status").notNull().default("DRAFT"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  suratUrutIdx: uniqueIndex("surat_urut_idx").on(table.tenantId, table.templateId, table.nomorUrut),
}));

// ─── GENERATED DOCUMENT ───────────────────────────────────────────────────────

export const generatedDocument = pgTable("generated_document", {
  id: uuid("id").primaryKey().defaultRandom(),
  submissionId: uuid("submission_id")
    .notNull()
    .unique()
    .references(() => suratSubmission.id, { onDelete: "cascade" }),
  filePath: text("file_path").notNull(),
  qrPath: text("qr_path"),
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
});

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entity_type", { length: 100 }).notNull(),
  entityId: uuid("entity_id").notNull(),
  payload: jsonb("payload"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
// ─── BERITA / KABAR DESA ──────────────────────────────────────────────────────
export const berita = pgTable("berita", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  judul: varchar("judul", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull(),
  konten: text("konten").notNull(),
  gambar: text("gambar"),
  kategori: varchar("kategori", { length: 100 }),
  penulis: varchar("penulis", { length: 100 }),
  status: varchar("status", { length: 20 }).notNull().default("PUBLISHED"), // DRAFT, PUBLISHED
  publishedAt: timestamp("published_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  tenantSlugIdx: uniqueIndex("tenant_slug_idx").on(table.tenantId, table.slug),
}));

// ─── KEUANGAN DESA (TRANSPARANSI) ─────────────────────────────────────────────
export const keuangan = pgTable("keuangan", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  jenis: varchar("jenis", { length: 20 }).notNull(), // PENDAPATAN, BELANJA
  kategori: varchar("kategori", { length: 255 }).notNull(),
  nominal: text("nominal").notNull(), // Raw string version or bigInt
  realisasi: text("realisasi").default("0"), // Nominal realisasi
  tahun: integer("tahun").notNull(),
  keterangan: text("keterangan"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── LOOKUP WILAYAH ───────────────────────────────────────────────────────────
export const publicWilayah = pgTable("public_wilayah", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  dusun: varchar("dusun", { length: 255 }).notNull(),
  rw: varchar("rw", { length: 10 }),
  rt: varchar("rt", { length: 10 }),
  keterangan: text("keterangan"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── LOOKUP PEKERJAAN ─────────────────────────────────────────────────────────
export const publicPekerjaan = pgTable("public_pekerjaan", {
  id: uuid("id").primaryKey().defaultRandom(),
  nama: varchar("nama", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── LAPORAN WARGA ────────────────────────────────────────────────────────────
export const laporanWarga = pgTable("laporan_warga", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  nama: varchar("nama", { length: 255 }).notNull(),
  kontak: varchar("kontak", { length: 100 }),
  isiLaporan: text("isi_laporan").notNull(),
  status: varchar("status", { length: 50 }).default("PENDING"), // PENDING, PROSES, SELESAI
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── PERANGKAT DESA ───────────────────────────────────────────────────────────
export const perangkatDesa = pgTable("perangkat_desa", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  nama: varchar("nama", { length: 255 }).notNull(),
  jabatan: varchar("jabatan", { length: 255 }).notNull(),
  foto: text("foto"),
  visi: text("visi"),
  misi: text("misi"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── GALERI / SLIDES ──────────────────────────────────────────────────────────
export const galeri = pgTable("galeri", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenant.id, { onDelete: "cascade" }),
  judul: varchar("judul", { length: 255 }),
  gambar: text("gambar").notNull(),
  deskripsi: text("deskripsi"),
  tipe: varchar("tipe", { length: 50 }).default("GALLERY"), // HERO, GALLERY
  order: integer("order").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
// ─── VILLAGE PROFILE ─────────────────────────────────────────────────────────
export const villageProfile = pgTable("village_profile", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .unique()
    .references(() => tenant.id, { onDelete: "cascade" }),
  
  namaDesa: varchar("nama_desa", { length: 255 }),
  alamat: text("alamat"),
  kontak: varchar("kontak", { length: 255 }),
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 255 }),
  visi: text("visi"),
  misi: text("misi"),
  sejarah: text("sejarah"),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
