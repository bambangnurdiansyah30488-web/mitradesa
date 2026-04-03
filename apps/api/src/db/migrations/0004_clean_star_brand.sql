CREATE TABLE IF NOT EXISTS "laporan_warga" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"nama" varchar(255) NOT NULL,
	"kontak" varchar(100),
	"isi_laporan" text NOT NULL,
	"status" varchar(50) DEFAULT 'PENDING',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "public_pekerjaan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "public_pekerjaan_nama_unique" UNIQUE("nama")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "public_wilayah" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"dusun" varchar(255) NOT NULL,
	"rw" varchar(10),
	"rt" varchar(10),
	"keterangan" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "village_profile" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"nama_desa" varchar(255),
	"alamat" text,
	"kontak" varchar(255),
	"email" varchar(255),
	"website" varchar(255),
	"visi" text,
	"misi" text,
	"sejarah" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "village_profile_tenant_id_unique" UNIQUE("tenant_id")
);
--> statement-breakpoint
DROP TABLE "keluarga";--> statement-breakpoint
ALTER TABLE "admin_user" DROP CONSTRAINT "admin_user_tenant_id_tenant_id_fk";
--> statement-breakpoint
ALTER TABLE "audit_log" DROP CONSTRAINT "audit_log_tenant_id_tenant_id_fk";
--> statement-breakpoint
ALTER TABLE "generated_document" DROP CONSTRAINT "generated_document_submission_id_surat_submission_id_fk";
--> statement-breakpoint
ALTER TABLE "penduduk" DROP CONSTRAINT "penduduk_keluarga_id_keluarga_id_fk";
--> statement-breakpoint
ALTER TABLE "penduduk" DROP CONSTRAINT "penduduk_tenant_id_tenant_id_fk";
--> statement-breakpoint
ALTER TABLE "surat_submission" DROP CONSTRAINT "surat_submission_tenant_id_tenant_id_fk";
--> statement-breakpoint
ALTER TABLE "surat_template" DROP CONSTRAINT "surat_template_tenant_id_tenant_id_fk";
--> statement-breakpoint
DROP INDEX IF EXISTS "tenant_nik_hash_idx";--> statement-breakpoint
ALTER TABLE "penduduk" ALTER COLUMN "tanggal_lahir" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "keuangan" ADD COLUMN "realisasi" text DEFAULT '0';--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "nomor_kk" varchar(32);--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "nik" varchar(16) NOT NULL;--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "kewarganegaraan" varchar(100) DEFAULT 'WNI';--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "desa" varchar(255);--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "kecamatan" varchar(255);--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "kabupaten" varchar(255);--> statement-breakpoint
ALTER TABLE "penduduk" ADD COLUMN "provinsi" varchar(255);--> statement-breakpoint
ALTER TABLE "surat_submission" ADD COLUMN "nomor_urut" integer;--> statement-breakpoint
ALTER TABLE "surat_template" ADD COLUMN "dna" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "laporan_warga" ADD CONSTRAINT "laporan_warga_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "public_wilayah" ADD CONSTRAINT "public_wilayah_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "village_profile" ADD CONSTRAINT "village_profile_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "admin_user" ADD CONSTRAINT "admin_user_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "generated_document" ADD CONSTRAINT "generated_document_submission_id_surat_submission_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."surat_submission"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "penduduk" ADD CONSTRAINT "penduduk_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "surat_submission" ADD CONSTRAINT "surat_submission_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "surat_template" ADD CONSTRAINT "surat_template_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_nik_idx" ON "penduduk" ("tenant_id","nik");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "surat_urut_idx" ON "surat_submission" ("tenant_id","template_id","nomor_urut");--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "keluarga_id";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "nik_hash";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "nik_encrypted";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "rw";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "usia";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "pendapatan";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "kepemilikan_rumah";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "bantuan_sosial";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "bpjs_kesehatan";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "bpjs_ketenagakerjaan";--> statement-breakpoint
ALTER TABLE "penduduk" DROP COLUMN IF EXISTS "kondisi_fisik";