import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOptionalFloat } from "@/lib/format";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";

  try {
    const requirements = await prisma.requirement.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(status ? { status } : {}),
      },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            company: true,
            priority: true,
            phone: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ requirements });
  } catch (error) {
    console.error("GET /api/requirements error:", error);
    return NextResponse.json({ error: "Failed to fetch requirements" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.buyerId || !body.category) {
      return NextResponse.json({ error: "Buyer and category are required" }, { status: 400 });
    }

    const requirement = await prisma.requirement.create({
      data: {
        buyerId: body.buyerId,
        category: String(body.category).trim(),
        minBudget: parseOptionalFloat(body.minBudget),
        maxBudget: parseOptionalFloat(body.maxBudget),
        minArea: parseOptionalFloat(body.minArea),
        maxArea: parseOptionalFloat(body.maxArea),
        locations: body.locations || null,
        status: body.status || "Active",
      },
      include: {
        buyer: { select: { id: true, name: true, company: true, priority: true } },
      },
    });

    return NextResponse.json({ requirement }, { status: 201 });
  } catch (error) {
    console.error("POST /api/requirements error:", error);
    return NextResponse.json({ error: "Failed to create requirement" }, { status: 500 });
  }
}
