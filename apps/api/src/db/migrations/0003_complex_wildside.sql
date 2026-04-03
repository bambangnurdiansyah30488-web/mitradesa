CREATE TABLE IF NOT EXISTS "berita" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"judul" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"konten" text NOT NULL,
	"gambar" text,
	"kategori" varchar(100),
	"penulis" varchar(100),
	"status" varchar(20) DEFAULT 'PUBLISHED' NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "galeri" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"judul" varchar(255),
	"gambar" text NOT NULL,
	"deskripsi" text,
	"tipe" varchar(50) DEFAULT 'GALLERY',
	"order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "keuangan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"jenis" varchar(20) NOT NULL,
	"kategori" varchar(255) NOT NULL,
	"nominal" text NOT NULL,
	"tahun" integer NOT NULL,
	"keterangan" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "perangkat_desa" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"nama" varchar(255) NOT NULL,
	"jabatan" varchar(255) NOT NULL,
	"foto" text,
	"visi" text,
	"misi" text,
	"order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "admin_user" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "admin_user" ADD COLUMN "nik" varchar(16) NOT NULL;--> statement-breakpoint
ALTER TABLE "admin_user" ADD COLUMN "phone" varchar(20);--> statement-breakpoint
ALTER TABLE "surat_submission" ADD COLUMN "nomor_surat" varchar(150);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "berita" ADD CONSTRAINT "berita_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "galeri" ADD CONSTRAINT "galeri_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "keuangan" ADD CONSTRAINT "keuangan_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "perangkat_desa" ADD CONSTRAINT "perangkat_desa_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_slug_idx" ON "berita" ("tenant_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "admin_tenant_nik_idx" ON "admin_user" ("tenant_id","nik");