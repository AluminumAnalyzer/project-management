import { z } from "zod";

export const bomSchema = z.object({
  bomCode: z.string().min(1, "BOM 코드를 입력해주세요"),
  itemCode: z.string().min(1, "품목 코드를 입력해주세요"),
  itemName: z.string().min(1, "품목명을 입력해주세요"),
  specification: z.string().optional(),
  unit: z.string().min(1, "단위를 입력해주세요"),
  quantity: z.number().positive("수량은 양수여야 합니다"),
  unitPrice: z.number().nonnegative("단가는 0 이상이어야 합니다").optional(),
  drawingNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const workOrderSchema = z.object({
  projectId: z.string().uuid(),
  workOrderNumber: z.string().min(1, "작지번호를 입력해주세요"),
  bomId: z.string().uuid().optional(),
  workName: z.string().min(1, "작업명을 입력해주세요"),
  quantity: z.number().positive("수량은 양수여야 합니다"),
  startDate: z.date(),
  endDate: z.date().optional(),
  managerId: z.string().uuid().optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
});

export const productionRecordSchema = z.object({
  projectId: z.string().uuid(),
  workOrderId: z.string().uuid().optional(),
  productCode: z.string().min(1, "제품 코드를 입력해주세요"),
  productionDate: z.date(),
  productionQuantity: z.number().positive("생산 수량은 양수여야 합니다"),
  processName: z.string().min(1, "공정명을 입력해주세요"),
  managerId: z.string().uuid().optional(),
  workerCount: z
    .number()
    .int()
    .positive("투입 인원은 양의 정수여야 합니다")
    .optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
  notes: z.string().optional(),
});

export const productionPackingSchema = z.object({
  projectId: z.string().uuid(),
  productCode: z.string().min(1, "제품 코드를 입력해주세요"),
  orderInfo: z.string().optional(),
  packingDate: z.date(),
  packingQuantity: z.number().positive("패킹 수량은 양수여야 합니다"),
  verificationPhotoPath: z.string().optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
});

export type BomInput = z.infer<typeof bomSchema>;
export type WorkOrderInput = z.infer<typeof workOrderSchema>;
export type ProductionRecordInput = z.infer<typeof productionRecordSchema>;
export type ProductionPackingInput = z.infer<typeof productionPackingSchema>;
