import { z } from "zod";

export const projectSchema = z.object({
  projectCode: z.string().min(1, "프로젝트 코드를 입력해주세요"),
  clientName: z.string().min(1, "원청명을 입력해주세요"),
  constructionCompany: z.string().optional(),
  siteName: z.string().min(1, "현장명을 입력해주세요"),
  address: z.string().optional(),
  managerId: z.string().uuid("유효한 관리자 ID를 선택해주세요").optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
  notes: z.string().optional(),
});

export const contractSchema = z.object({
  projectId: z.string().uuid("유효한 프로젝트 ID를 선택해주세요"),
  contractNumber: z.string().min(1, "계약번호를 입력해주세요"),
  contractName: z.string().min(1, "계약명을 입력해주세요"),
  contractAmount: z.number().positive("계약금액은 양수여야 합니다"),
  contractDate: z.date(),
  contractPeriodStart: z.date().optional(),
  contractPeriodEnd: z.date().optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
  notes: z.string().optional(),
});

export const contractTypeSchema = z.object({
  contractId: z.string().uuid(),
  typeName: z.string().min(1, "타입명을 입력해주세요"),
  typeAmount: z.number().positive("타입 금액은 양수여야 합니다"),
  typeQuantity: z.number().positive("타입 수량은 양수여야 합니다"),
});

export const productTypeSchema = z.object({
  projectId: z.string().uuid(),
  typeCode: z.string().min(1, "타입 코드를 입력해주세요"),
  bomId: z.string().uuid().optional(),
  setQuantity: z.number().positive("세트 수량은 양수여야 합니다"),
  optionalMaterials: z.record(z.string(), z.any()).optional(),
  frameColor: z.string().optional(),
  frameSize: z.string().optional(),
  glassType: z.string().optional(),
  glassThickness: z.string().optional(),
  glassColor: z.string().optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ContractInput = z.infer<typeof contractSchema>;
export type ContractTypeInput = z.infer<typeof contractTypeSchema>;
export type ProductTypeInput = z.infer<typeof productTypeSchema>;
