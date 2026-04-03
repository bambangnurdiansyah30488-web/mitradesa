ALTER TABLE "penduduk" ALTER COLUMN "rt" SET DATA TYPE varchar(10);--> statement-breakpoint
ALTER TABLE "penduduk" ALTER COLUMN "rw" SET DATA TYPE varchar(10);--> statement-breakpoint
ALTER TABLE "penduduk" ALTER COLUMN "tanggal_lahir" SET DATA TYPE varchar(20);--> statement-breakpoint
ALTER TABLE "penduduk" ALTER COLUMN "pendapatan" SET DATA TYPE varchar(50);--> statement-breakpoint
ALTER TABLE "penduduk" ALTER COLUMN "kepemilikan_rumah" SET DATA TYPE varchar(100);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_nomor_kk_idx" ON "keluarga" ("tenant_id","nomor_kk");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_nik_hash_idx" ON "penduduk" ("tenant_id","nik_hash");