import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { productionRecordSchema } from "@/lib/validations/production";
import { checkPermission } from "@/lib/permissions";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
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

    checkPermission(user.role, "production:record:read");

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const where: any = {};
    if (projectId) where.projectId = projectId;

    const [records, total] = await Promise.all([
      prisma.productionRecord.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              projectCode: true,
              siteName: true,
            },
          },
          workOrder: {
            select: {
              id: true,
              workOrderNumber: true,
              workName: true,
            },
          },
          manager: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          materials: {
            include: {
              material: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { productionDate: "desc" },
      }),
      prisma.productionRecord.count({ where }),
    ]);

    return NextResponse.json({
      data: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: error.message?.includes("permission") ? 403 : 500 }
    );
  }
}

export async function POST(req: NextRequest) {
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

    checkPermission(user.role, "production:record:write");

    const body = await req.json();
    const { materials, ...recordData } = body;
    const validated = productionRecordSchema.parse(recordData);

    const record = await prisma.productionRecord.create({
      data: {
        ...validated,
        productionDate: new Date(validated.productionDate),
        createdBy: user.id,
        materials: materials
          ? {
              create: materials.map((m: any) => ({
                materialId: m.materialId,
                usedQuantity: m.usedQuantity,
              })),
            }
          : undefined,
      },
      include: {
        project: true,
        materials: {
          include: {
            material: true,
          },
        },
      },
    });

    return NextResponse.json({ data: record }, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: error.message?.includes("permission") ? 403 : 500 }
    );
  }
}
