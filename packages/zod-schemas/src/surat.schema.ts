import { z } from "zod";

export const CreateDraftSchema = z.object({
  tenantId: z.string().uuid(),
  pendudukId: z.string().uuid(),
  templateId: z.string().uuid(),
  data: z.record(z.unknown()),
  createdBy: z.string().uuid(),
});

export const SubmitSuratSchema = z.object({
  tenantId: z.string().uuid(),
  submissionId: z.string().uuid(),
  submittedBy: z.string().uuid(),
});

export const VerifySuratSchema = z.object({
  tenantId: z.string().uuid(),
  submissionId: z.string().uuid(),
  verifiedBy: z.string().uuid(),
  action: z.enum(["APPROVE_VERIFY", "REJECT"]),
  catatan: z.string().optional(),
}).refine(
  (val) => val.action !== "REJECT" || (val.catatan && val.catatan.length > 0),
  { message: "Catatan wajib diisi jika action = REJECT", path: ["catatan"] }
);

export const ApproveSuratSchema = z.object({
  tenantId: z.string().uuid(),
  submissionId: z.string().uuid(),
  approvedBy: z.string().uuid(),
  // FIX: approvedByRole sebelumnya hilang dari schema
  approvedByRole: z.enum(["SUPER_ADMIN", "ADMIN", "OPERATOR"]),
});

export const ListSuratSchema = z.object({
  tenantId: z.string().uuid(),
  status: z
    .enum(["DRAFT", "VERIFIKASI", "SELESAI", "DITOLAK", "ALL"])
    .default("ALL"),
  pendudukId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateDraftInput = z.infer<typeof CreateDraftSchema>;
export type SubmitSuratInput = z.infer<typeof SubmitSuratSchema>;
export type VerifySuratInput = z.infer<typeof VerifySuratSchema>;
export type ApproveSuratInput = z.infer<typeof ApproveSuratSchema>;
export type ListSuratInput = z.infer<typeof ListSuratSchema>;
