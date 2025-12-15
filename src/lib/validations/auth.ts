import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email("유효한 이메일 주소를 입력해주세요"),
  password: z
    .string()
    .min(8, "비밀번호는 최소 8자 이상이어야 합니다")
    .regex(/[A-Z]/, "비밀번호는 최소 1개의 대문자를 포함해야 합니다")
    .regex(/[a-z]/, "비밀번호는 최소 1개의 소문자를 포함해야 합니다")
    .regex(/[0-9]/, "비밀번호는 최소 1개의 숫자를 포함해야 합니다"),
  name: z.string().min(2, "이름은 최소 2자 이상이어야 합니다"),
  role: z
    .enum([
      "MASTER",
      "ADMIN",
      "SALES",
      "PRODUCTION",
      "DESIGN",
      "PURCHASING",
      "ACCOUNTING",
      "CONSTRUCTION",
      "SALES_SUPPORT",
    ])
    .optional(),
});

export const signInSchema = z.object({
  email: z.string().email("유효한 이메일 주소를 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "이름은 최소 2자 이상이어야 합니다").optional(),
  email: z.string().email("유효한 이메일 주소를 입력해주세요").optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "현재 비밀번호를 입력해주세요"),
    newPassword: z
      .string()
      .min(8, "비밀번호는 최소 8자 이상이어야 합니다")
      .regex(/[A-Z]/, "비밀번호는 최소 1개의 대문자를 포함해야 합니다")
      .regex(/[a-z]/, "비밀번호는 최소 1개의 소문자를 포함해야 합니다")
      .regex(/[0-9]/, "비밀번호는 최소 1개의 숫자를 포함해야 합니다"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "비밀번호가 일치하지 않습니다",
    path: ["confirmPassword"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
