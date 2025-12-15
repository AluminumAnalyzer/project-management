import * as XLSX from "xlsx";
import { z, ZodSchema } from "zod";

export interface ParseOptions {
  sheetName?: string;
  startRow?: number;
  headerRow?: number;
}

export interface ValidationResult {
  success: boolean;
  data?: any[];
  errors?: Array<{
    row: number;
    field: string;
    message: string;
  }>;
}

export interface ProcessResult {
  processed: number;
  created: number;
  updated: number;
  deleted: number;
  failed: number;
  results: Array<{
    row: number;
    status: "success" | "error";
    data?: any;
    error?: string;
  }>;
}

export class ExcelProcessor {
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024;
  private readonly ALLOWED_MIME_TYPES = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];

  async validateFile(file: File): Promise<ValidationResult> {
    if (file.size > this.MAX_FILE_SIZE) {
      return {
        success: false,
        errors: [
          {
            row: 0,
            field: "file",
            message: `파일 크기가 너무 큽니다. 최대 ${
              this.MAX_FILE_SIZE / 1024 / 1024
            }MB까지 업로드 가능합니다.`,
          },
        ],
      };
    }

    if (!this.ALLOWED_MIME_TYPES.includes(file.type)) {
      return {
        success: false,
        errors: [
          {
            row: 0,
            field: "file",
            message:
              "지원하지 않는 파일 형식입니다. .xlsx 또는 .xls 파일만 업로드 가능합니다.",
          },
        ],
      };
    }

    return { success: true };
  }

  async parseExcel(file: File, options: ParseOptions = {}): Promise<any[]> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });

    const sheetName = options.sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(`시트를 찾을 수 없습니다: ${sheetName}`);
    }

    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: null,
    }) as any[][];

    const headerRow = options.headerRow || 0;
    const startRow = options.startRow || headerRow + 1;

    const headers = jsonData[headerRow] as string[];
    const rows = jsonData.slice(startRow);

    return rows
      .map((row, index) => {
        const obj: any = { _rowNumber: startRow + index + 1 };
        headers.forEach((header, colIndex) => {
          if (header) {
            obj[header] = row[colIndex];
          }
        });
        return obj;
      })
      .filter((row) => {
        const values = Object.values(row).filter(
          (v) => v !== null && v !== undefined && v !== ""
        );
        return values.length > 1;
      });
  }

  async validateData(
    data: any[],
    schema: ZodSchema
  ): Promise<ValidationResult> {
    const errors: Array<{ row: number; field: string; message: string }> = [];
    const validatedData: any[] = [];

    for (const item of data) {
      try {
        const validated = schema.parse(item);
        validatedData.push(validated);
      } catch (error) {
        if (error instanceof z.ZodError) {
          for (const issue of error.issues) {
            errors.push({
              row: item._rowNumber,
              field: issue.path.join("."),
              message: issue.message,
            });
          }
        }
      }
    }

    if (errors.length > 0) {
      return {
        success: false,
        errors,
      };
    }

    return {
      success: true,
      data: validatedData,
    };
  }

  async processInBatches<T>(
    data: T[],
    batchSize: number,
    processor: (batch: T[]) => Promise<void>
  ): Promise<void> {
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      await processor(batch);
    }
  }

  generateErrorReport(errors: ValidationResult["errors"]): string {
    if (!errors || errors.length === 0) return "";

    const lines = ["업로드 실패 항목:\n"];
    for (const error of errors) {
      lines.push(`행 ${error.row}: ${error.field} - ${error.message}`);
    }
    return lines.join("\n");
  }

  async exportToExcel(data: any[], fileName: string): Promise<Buffer> {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  }
}
