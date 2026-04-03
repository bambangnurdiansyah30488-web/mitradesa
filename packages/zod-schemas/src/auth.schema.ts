import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  // FIX: tenantDomain wajib untuk mencegah cross-tenant email collision
  tenantDomain: z.string().min(1, "Domain tenant wajib diisi"),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const CreateAdminUserSchema = z.object({
  tenantId: z.string().uuid(),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["ADMIN", "OPERATOR"]),
  createdBy: z.string().uuid(),
  // FIX: createdByRole sebelumnya ada di server tapi tidak di schema
  createdByRole: z.enum(["SUPER_ADMIN", "ADMIN", "OPERATOR"]),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateAdminUserInput = z.infer<typeof CreateAdminUserSchema>;
