import { db } from "../db/client";
import { penduduk, tenant } from "../db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { recordAudit } from "../lib/audit";

// =====================================
// ENTERPRISE-GRADE CONFIG (SAFE)
// =====================================
const CHUNK_SIZE = 100;           // safe batch size for cloud DB (Neon)

// =====================
// HELPERS
// =====================

function normalizeNik(nik: any): string {
  if (!nik) return "";
  return nik.toString().replace(/\D/g, "").trim();
}

function normalizeString(val: any): string {
  if (!val) return "";
  return val.toString().trim();
}

// ===============================
// MAIN IMPORT SERVICE (UPSERT)
// ===============================

export async function processPendudukImport(tenantId: string, importedBy: string, records: any[]) {
    let inserted = 0;
    let updated = 0;
    let failed = 0;
    const errors: string[] = [];

    console.log(`[Import] Starting import: tenantId=${tenantId}, records=${records.length}`);
    
    // ── VALIDATE TENANT ──────────────────────────────────────────────────
    // Check that tenantId is a valid UUID format
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!UUID_REGEX.test(tenantId)) {
      console.error(`[Import] FATAL: tenantId '${tenantId}' is not a valid UUID.`);
      throw new Error(`tenantId '${tenantId}' bukan UUID valid. Pastikan Anda sudah login dengan benar.`);
    }

    // Verify tenant exists in DB
    try {
      const tenantCheck = await db.select({ id: tenant.id }).from(tenant).where(eq(tenant.id, tenantId)).limit(1);
      if (tenantCheck.length === 0) {
        throw new Error(`Tenant dengan ID '${tenantId}' tidak ditemukan di database.`);
      }
    } catch (err: any) {
      if (err.message.includes("Tenant dengan ID")) throw err;
      console.error("[Import] Error checking tenant:", err.message);
      throw new Error(`Gagal memverifikasi tenant: ${err.message}`);
    }

    console.log(`[Import] Tenant verified. Processing ${records.length} records in chunks of ${CHUNK_SIZE}...`);

    // 1. Fetch existing NIK map for fast lookups
    let existingNikMap: Map<string, { id: string; nik: string; nama: string }>;
    try {
      const existingRecords = await db
        .select()
        .from(penduduk)
        .where(and(eq(penduduk.tenantId, tenantId), isNull(penduduk.deletedAt)));
      
      existingNikMap = new Map();
      existingRecords.forEach(r => existingNikMap.set(r.nik, r as any));
      console.log(`[Import] Found ${existingRecords.length} existing records for this tenant.`);
    } catch (err: any) {
      console.error("[Import] Failed to fetch existing records:", err.message);
      throw new Error(`Gagal mengambil data existing: ${err.message}`);
    }

    // 2. Prepare chunks
    const chunks: any[][] = [];
    for (let i = 0; i < records.length; i += CHUNK_SIZE) {
      chunks.push(records.slice(i, i + CHUNK_SIZE));
    }

    // 3. Process chunks SEQUENTIALLY (safe for cloud DBs)
    for (let chunkIdx = 0; chunkIdx < chunks.length; chunkIdx++) {
      const chunk = chunks[chunkIdx];
      const startIndex = chunkIdx * CHUNK_SIZE;
      
      for (let i = 0; i < chunk.length; i++) {
        const raw = chunk[i];
        const globalIdx = startIndex + i;
        
        try {
          const getField = (regexes: RegExp[]) => {
            for (const key of Object.keys(raw)) {
              for (const rx of regexes) {
                if (rx.test(key)) return normalizeString(raw[key]);
              }
            }
            return "";
          };

          const rawNik = getField([/^nik$/i, /nomor.*induk/i, /no.*ktp/i]);
          const nik = normalizeNik(rawNik);
          const nama = getField([/^nama/i, /lengkap/i]);

          if (!nik || nik.length !== 16 || !nama) {
             failed++;
             if (errors.length < 100) {
               errors.push(`Baris ${globalIdx + 1}: NIK tidak valid (${nik.length} digit, butuh 16) atau Nama kosong`);
             }
             continue;
          }

          const nomorKK = normalizeNik(getField([/^kk$/i, /no.*kk/i, /kartu.*keluarga/i, /nomor.*kk/i]));
          let jenisKelamin = getField([/kelamin/i, /gender/i, /^jk$/i]);
          if (/^l/i.test(jenisKelamin) || /pria/i.test(jenisKelamin)) jenisKelamin = "Laki-Laki";
          else if (/^p/i.test(jenisKelamin) || /wanita/i.test(jenisKelamin)) jenisKelamin = "Perempuan";

          const payload: any = {
              nama,
              nomorKK: nomorKK || null,
              jenisKelamin: jenisKelamin || null,
              tempatLahir: getField([/tempat.*lahir/i, /^tempat$/i]) || null,
              tanggalLahir: getField([/tanggal.*lahir/i, /^tgl.*lahir/i, /^tgl/i]) || null,
              pendidikan: getField([/pendidikan/i]) || null,
              pekerjaan: getField([/pekerjaan/i, /profesi/i]) || null,
              agama: getField([/agama/i, /kepercayaan/i]) || null,
              statusHubunganKeluarga: getField([/status.*keluarga/i, /hub.*keluarga/i, /^shdk/i, /status.*dalam.*kk/i]) || null,
              statusPerkawinan: getField([/status.*kawin/i, /^status$/i, /perkawinan/i]) || null,
              kewarganegaraan: getField([/kewarganegaraan/i, /wni/i]) || "WNI",
              
              // Location
              rt: getField([/^rt$/i]) || null,
              rw: getField([/^rw$/i]) || null,
              dusun: getField([/^dusun/i, /lingkungan/i]) || null,
              desa: getField([/^desa/i, /kelurahan/i]) || null,
              kecamatan: getField([/^kecamatan/i]) || null,
              kabupaten: getField([/^kabupaten/i, /kota/i]) || null,
              provinsi: getField([/^provinsi/i]) || null,

              // Socio-Economic
              pendapatanBulanan: getField([/pendapatan/i, /penghasilan/i]) || null,
              suku: getField([/suku/i, /ras/i]) || null,
              kepemilikanRumah: getField([/milik.*rumah/i, /status.*rumah/i]) || null,
              luasRumah: getField([/luas.*rumah/i]) || null,
              jumlahLantai: getField([/jumlah.*lantai/i]) || null,
              jenisLantai: getField([/jenis.*lantai/i]) || null,
              jenisDinding: getField([/jenis.*dinding/i]) || null,
              jenisAtap: getField([/jenis.*atap/i]) || null,
              kepemilikanTanah: getField([/milik.*tanah/i, /status.*tanah/i]) || null,
              luasTanah: getField([/luas.*tanah/i]) || null,
              penerangan: getField([/penerangan/i, /listrik/i]) || null,
              energiMasak: getField([/energi.*masak/i, /kompor/i, /bahan.*bakar/i]) || null,
              mck: getField([/mck/i, /sanitasi/i, /jamban/i]) || null,
              sumberAir: getField([/sumber.*air/i, /air.*minum/i]) || null,

              // Welfare & Health
              bantuanSosial: getField([/bantuan.*sosial/i, /bansos/i]) || null,
              bantuanExtra: getField([/bantuan.*extra/i, /stimulan/i]) || null,
              bpjsKesehatan: getField([/bpjs.*kes/i, /kis/i, /askes/i]) || null,
              bpjsKetenagakerjaan: getField([/bpjs.*ket/i, /jamsostek/i]) || null,
              kepemilikanAset: getField([/aset/i, /kekayaan/i]) || null,
              kondisiFisik: getField([/kondisi.*fisik/i, /disabilitas/i, /cacat/i]) || null,
              namaIbu: getField([/ibu/i]) || null,
              namaAyah: getField([/ayah/i, /bapak/i]) || null,
              golonganDarah: getField([/darah/i, /goldar/i]) || null,

              updatedAt: new Date(),
          };

          // --- CHECK IF EXISTS & MERGE ---
          const existing = existingNikMap.get(nik);
          let finalPayload = { ...payload };

          if (existing) {
            // SMART MERGE: If new data is incomplete, take old data
            Object.keys(payload).forEach(key => {
              const newVal = payload[key];
              const oldVal = (existing as any)[key];
              
              // If new value is empty/null and old value exists, preserve old value
              if ((newVal === null || newVal === "" || newVal === undefined) && (oldVal !== null && oldVal !== undefined && oldVal !== "")) {
                finalPayload[key] = oldVal;
              }
            });

            // UPDATE existing record
            await db.update(penduduk).set(finalPayload).where(eq(penduduk.id, existing.id));
            updated++;
          } else {
            // INSERT new record — with duplicate handling
            try {
              const [newRecord] = await db.insert(penduduk).values({ 
                  ...finalPayload, 
                  tenantId, 
                  nik, 
                  createdAt: new Date() 
              } as any).returning();
              
              inserted++;
              existingNikMap.set(newRecord.nik, newRecord as any);
            } catch (insertErr: any) {
              // Handle unique constraint violation (duplicate NIK)
              if (insertErr.message?.includes("unique") || insertErr.message?.includes("duplicate") || insertErr.code === "23505") {
                // NIK already exists (race condition or data inconsistency) — try update instead
                try {
                  await db.update(penduduk)
                    .set(payload)
                    .where(and(eq(penduduk.nik, nik), eq(penduduk.tenantId, tenantId)));
                  updated++;
                } catch (updateErr: any) {
                  failed++;
                  if (errors.length < 100) {
                    errors.push(`Baris ${globalIdx + 1}: Gagal update duplikat NIK ${nik}: ${updateErr.message}`);
                  }
                }
              } else {
                throw insertErr; // Re-throw non-duplicate errors
              }
            }
          }
        } catch (err: any) {
          failed++;
          console.error(`[Import] Row ${globalIdx + 1} error:`, err.message);
          if (errors.length < 100) {
            errors.push(`Baris ${globalIdx + 1}: ${err.message}`);
          }
        }
      }
      console.log(`[Import] Chunk ${chunkIdx + 1}/${chunks.length} completed. (inserted=${inserted}, updated=${updated}, failed=${failed})`);
    }

    // 4. Final Audit (only if we actually changed data AND importedBy is a valid UUID)
    if ((inserted > 0 || updated > 0) && UUID_REGEX.test(importedBy)) {
      try {
        await recordAudit({ 
          tenantId, 
          userId: importedBy, 
          action: "IMPORT_PENDUDUK_SAFE", 
          entityType: "penduduk", 
          entityId: tenantId, 
          payload: { summary: "ENTERPRISE_BATCH_IMPORT", inserted, updated, failed },
        });
      } catch (auditErr: any) {
        console.warn("[Import] Audit log failed (non-fatal):", auditErr.message);
      }
    }

    console.log(`[Import] DONE: total=${records.length}, inserted=${inserted}, updated=${updated}, failed=${failed}`);
    return { totalProcessed: records.length, inserted, updated, failed, errors };
}
