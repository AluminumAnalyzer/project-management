import { z } from "zod";

export const shipmentSchema = z.object({
  projectId: z.string().uuid(),
  shipmentNumber: z.string().min(1, "출하번호를 입력해주세요"),
  productCode: z.string().min(1, "제품 코드를 입력해주세요"),
  orderInfo: z.string().optional(),
  shipmentDate: z.date(),
  shipmentQuantity: z.number().positive("출하 수량은 양수여야 합니다"),
  verificationPhotoPath: z.string().optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
  notes: z.string().optional(),
});

export const additionalShipmentSchema = z.object({
  projectId: z.string().uuid(),
  shipmentNumber: z.string().min(1, "출하번호를 입력해주세요"),
  productCode: z.string().min(1, "제품 코드를 입력해주세요"),
  orderInfo: z.string().optional(),
  shipmentDate: z.date(),
  shipmentQuantity: z.number().positive("출하 수량은 양수여야 합니다"),
  reason: z.string().optional(),
  verificationPhotoPath: z.string().optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
});

export const asShipmentSchema = z.object({
  projectId: z.string().uuid(),
  shipmentNumber: z.string().min(1, "출하번호를 입력해주세요"),
  productCode: z.string().min(1, "제품 코드를 입력해주세요"),
  orderInfo: z.string().optional(),
  shipmentDate: z.date(),
  shipmentQuantity: z.number().positive("출하 수량은 양수여야 합니다"),
  asReason: z.string().optional(),
  verificationPhotoPath: z.string().optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
});

export type ShipmentInput = z.infer<typeof shipmentSchema>;
export type AdditionalShipmentInput = z.infer<typeof additionalShipmentSchema>;
export type AsShipmentInput = z.infer<typeof asShipmentSchema>;
