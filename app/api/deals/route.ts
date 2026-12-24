import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOptionalFloat } from "@/lib/format";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const buyerId = searchParams.get("buyerId");
  const propertyId = searchParams.get("propertyId");
  const stage = searchParams.get("stage");

  try {
    const where: Prisma.DealWhereInput = {};
    if (buyerId) where.buyerId = buyerId;
    if (propertyId) where.propertyId = propertyId;
    if (stage) where.stage = stage;

    const deals = await prisma.deal.findMany({
      where,
      include: {
        property: {
          select: {
            id: true,
            title: true,
            category: true,
            locality: true,
            city: true,
            askingPrice: true,
            totalLandArea: true,
            landAreaUnit: true,
          },
        },
        buyer: {
          select: {
            id: true,
            name: true,
            company: true,
            priority: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({ deals });
  } catch (error) {
    console.error("GET /api/deals error:", error);
    return NextResponse.json({ error: "Failed to fetch deals" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.propertyId || !body.buyerId) {
      return NextResponse.json(
        { error: "Both propertyId and buyerId are required" },
        { status: 400 }
      );
    }

    const deal = await prisma.deal.create({
      data: {
        propertyId: body.propertyId,
        buyerId: body.buyerId,
        stage: body.stage || "New Inquiry",
        value: parseOptionalFloat(body.value),
        expectedComm: parseOptionalFloat(body.expectedComm),
        actualComm: parseOptionalFloat(body.actualComm),
        closingDate: body.closingDate ? new Date(body.closingDate) : null,
      },
      include: {
        property: { select: { id: true, title: true, category: true, locality: true, city: true, askingPrice: true } },
        buyer: { select: { id: true, name: true, company: true, priority: true } },
      },
    });

    if (body.matchId) {
      await prisma.match
        .update({
          where: { id: body.matchId },
          data: { status: "Completed" },
        })
        .catch(() => null);
    }

    return NextResponse.json({ deal }, { status: 201 });
  } catch (error) {
    console.error("POST /api/deals error:", error);
    return NextResponse.json({ error: "Failed to create deal" }, { status: 500 });
  }
}
