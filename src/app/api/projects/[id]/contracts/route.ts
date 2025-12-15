import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { contractSchema } from "@/lib/validations/project";
import { checkPermission } from "@/lib/permissions";
import { auth } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    checkPermission(user.role, "sales:contract:read");

    const contracts = await prisma.contract.findMany({
      where: { projectId: params.id },
      include: {
        contractTypes: true,
        contractFiles: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: contracts });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: error.message?.includes("permission") ? 403 : 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    checkPermission(user.role, "sales:contract:write");

    const body = await req.json();
    const validated = contractSchema.parse({
      ...body,
      projectId: params.id,
    });

    const contract = await prisma.contract.create({
      data: {
        ...validated,
        contractDate: new Date(validated.contractDate),
        contractPeriodStart: validated.contractPeriodStart
          ? new Date(validated.contractPeriodStart)
          : undefined,
        contractPeriodEnd: validated.contractPeriodEnd
          ? new Date(validated.contractPeriodEnd)
          : undefined,
        createdBy: user.id,
      },
      include: {
        contractTypes: true,
      },
    });

    return NextResponse.json({ data: contract }, { status: 201 });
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
