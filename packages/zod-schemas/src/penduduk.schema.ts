import { z } from "zod";

export const CreatePendudukSchema = z.object({
  tenantId: z.string().uuid(),
  nomorKK: z.string().optional().nullable(),
  nik: z
    .string()
    .length(16, "NIK harus 16 digit")
    .regex(/^[0-9]{16}$/, "NIK hanya boleh angka"),
  nama: z.string().min(3, "Nama minimal 3 karakter"),
  jenisKelamin: z.string().optional().nullable(),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  statusHubunganKeluarga: z.string().optional().nullable(),
  statusPerkawinan: z.string().optional().nullable(),
  agama: z.string().optional().nullable(),
  pendidikan: z.string().optional().nullable(),
  pekerjaan: z.string().optional().nullable(),
  kewarganegaraan: z.string().optional().nullable().default("WNI"),
  
  // Location
  rt: z.string().optional().nullable(),
  rw: z.string().optional().nullable(),
  dusun: z.string().optional().nullable(),
  desa: z.string().optional().nullable(),
  kecamatan: z.string().optional().nullable(),
  kabupaten: z.string().optional().nullable(),
  provinsi: z.string().optional().nullable(),

  // socio-economic
  pendapatanBulanan: z.string().optional().nullable(),
  suku: z.string().optional().nullable(),
  kepemilikanRumah: z.string().optional().nullable(),
  luasRumah: z.string().optional().nullable(),
  jumlahLantai: z.string().optional().nullable(),
  jenisLantai: z.string().optional().nullable(),
  jenisDinding: z.string().optional().nullable(),
  jenisAtap: z.string().optional().nullable(),
  kepemilikanTanah: z.string().optional().nullable(),
  luasTanah: z.string().optional().nullable(),
  penerangan: z.string().optional().nullable(),
  energiMasak: z.string().optional().nullable(),
  mck: z.string().optional().nullable(),
  sumberAir: z.string().optional().nullable(),

  // Welfare
  bantuanSosial: z.string().optional().nullable(),
  bantuanExtra: z.string().optional().nullable(),
  bpjsKesehatan: z.string().optional().nullable(),
  bpjsKetenagakerjaan: z.string().optional().nullable(),
  kepemilikanAset: z.string().optional().nullable(),
  kondisiFisik: z.string().optional().nullable(),
  namaIbu: z.string().optional().nullable(),
  namaAyah: z.string().optional().nullable(),
  golonganDarah: z.string().optional().nullable(),

  createdBy: z.string().uuid(),
});

export const UpdatePendudukSchema = CreatePendudukSchema.partial().extend({
  id: z.string().uuid(),
  updatedBy: z.string().uuid(),
});

export const ListPendudukSchema = z.object({
  tenantId: z.string().uuid(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreatePendudukInput = z.infer<typeof CreatePendudukSchema>;
export type UpdatePendudukInput = z.infer<typeof UpdatePendudukSchema>;
export type ListPendudukInput = z.infer<typeof ListPendudukSchema>;
