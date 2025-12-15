import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ExcelProcessor } from "@/lib/excel-processor";
import { checkPermission } from "@/lib/permissions";
import { auth } from "@/lib/auth";
import { z } from "zod";

const projectExcelSchema = z.object({
  프로젝트코드: z.string(),
  원청명: z.string(),
  건설사: z.string().optional(),
  현장명: z.string(),
  주소: z.string().optional(),
  담당자: z.string().optional(),
  상태: z
    .enum(["ACTIVE", "INACTIVE", "PENDING", "COMPLETED", "CANCELLED"])
    .optional(),
  비고: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now();

  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    checkPermission(user.role, "project:write");

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const processor = new ExcelProcessor();

    const fileValidation = await processor.validateFile(file);
    if (!fileValidation.success) {
      return NextResponse.json(
        {
          success: false,
          validationErrors: fileValidation.errors,
        },
        { status: 400 }
      );
    }

    const parsed = await processor.parseExcel(file, {
      startRow: 1,
    });

    const validated = await processor.validateData(parsed, projectExcelSchema);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          validationErrors: validated.errors,
        },
        { status: 400 }
      );
    }

    const results = [];
    let created = 0;
    let failed = 0;

    for (const item of validated.data!) {
      try {
        const project = await prisma.project.create({
          data: {
            projectCode: item.프로젝트코드,
            clientName: item.원청명,
            constructionCompany: item.건설사,
            siteName: item.현장명,
            address: item.주소,
            status: item.상태 || "ACTIVE",
            notes: item.비고,
            createdBy: user.id,
          },
        });

        results.push({
          row: item._rowNumber,
          status: "success",
          data: project,
        });
        created++;
      } catch (error: any) {
        results.push({
          row: item._rowNumber,
          status: "error",
          error: error.message,
        });
        failed++;
      }
    }

    const processingTime = Date.now() - startTime;

    await prisma.uploadLog.create({
      data: {
        userId: user.id,
        module: "projects",
        fileName: file.name,
        fileSize: file.size,
        rowsProcessed: validated.data!.length,
        rowsSuccess: created,
        rowsFailed: failed,
        processingTime,
        status: failed > 0 ? "partial" : "success",
        errorLog:
          failed > 0 ? results.filter((r) => r.status === "error") : null,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        processed: validated.data!.length,
        created,
        failed,
        results,
        processingTime,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: error.message?.includes("permission") ? 403 : 500 }
    );
  }
}
