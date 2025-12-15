import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { shipmentSchema } from "@/lib/validations/shipment";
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

    checkPermission(user.role, "shipment:read");

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const where: any = {};
    if (projectId) where.projectId = projectId;

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              projectCode: true,
              siteName: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { shipmentDate: "desc" },
      }),
      prisma.shipment.count({ where }),
    ]);

    return NextResponse.json({
      data: shipments,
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

    checkPermission(user.role, "shipment:write");

    const body = await req.json();
    const validated = shipmentSchema.parse(body);

    const shipment = await prisma.shipment.create({
      data: {
        ...validated,
        shipmentDate: new Date(validated.shipmentDate),
        createdBy: user.id,
      },
      include: {
        project: true,
      },
    });

    return NextResponse.json({ data: shipment }, { status: 201 });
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
