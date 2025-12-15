import { z } from "zod";

export const materialSchema = z.object({
  materialCode: z.string().min(1, "자재 코드를 입력해주세요"),
  materialName: z.string().min(1, "자재명을 입력해주세요"),
  specification: z.string().optional(),
  unit: z.string().min(1, "단위를 입력해주세요"),
  supplier: z.string().optional(),
  unitPrice: z.number().nonnegative("단가는 0 이상이어야 합니다").optional(),
  notes: z.string().optional(),
});

export const purchaseOrderSchema = z.object({
  projectId: z.string().uuid(),
  poNumber: z.string().min(1, "발주번호를 입력해주세요"),
  supplier: z.string().min(1, "공급업체를 입력해주세요"),
  orderDate: z.date(),
  deliveryDate: z.date(),
  totalAmount: z.number().positive("총 금액은 양수여야 합니다"),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
  managerId: z.string().uuid().optional(),
  notes: z.string().optional(),
});

export const purchaseOrderItemSchema = z.object({
  poId: z.string().uuid(),
  materialId: z.string().uuid(),
  quantity: z.number().positive("수량은 양수여야 합니다"),
  unitPrice: z.number().nonnegative("단가는 0 이상이어야 합니다"),
  totalPrice: z.number().nonnegative("총 가격은 0 이상이어야 합니다"),
});

export const materialInventorySchema = z.object({
  poId: z.string().uuid(),
  materialId: z.string().uuid(),
  receivedDate: z.date(),
  receivedQuantity: z.number().positive("입고 수량은 양수여야 합니다"),
  status: z.string().optional(),
  inspectionResult: z.string().optional(),
  notes: z.string().optional(),
});

export const materialReleaseSchema = z.object({
  projectId: z.string().uuid(),
  materialId: z.string().uuid(),
  releaseDate: z.date(),
  releaseQuantity: z.number().positive("불출 수량은 양수여야 합니다"),
  destinationProcess: z.string().optional(),
  notes: z.string().optional(),
});

export type MaterialInput = z.infer<typeof materialSchema>;
export type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;
export type PurchaseOrderItemInput = z.infer<typeof purchaseOrderItemSchema>;
export type MaterialInventoryInput = z.infer<typeof materialInventorySchema>;
export type MaterialReleaseInput = z.infer<typeof materialReleaseSchema>;
