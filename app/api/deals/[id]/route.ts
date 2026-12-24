import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOptionalFloat } from "@/lib/format";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: { property: true, buyer: true },
    });
    if (!deal) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }
    return NextResponse.json({ deal });
  } catch (error) {
    console.error("GET /api/deals/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch deal" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const deal = await prisma.deal.update({
      where: { id },
      data: {
        stage: body.stage !== undefined ? body.stage : undefined,
        value: body.value !== undefined ? parseOptionalFloat(body.value) : undefined,
        expectedComm: body.expectedComm !== undefined ? parseOptionalFloat(body.expectedComm) : undefined,
        actualComm: body.actualComm !== undefined ? parseOptionalFloat(body.actualComm) : undefined,
        closingDate:
          body.closingDate !== undefined
            ? body.closingDate
              ? new Date(body.closingDate)
              : null
            : undefined,
      },
      include: {
        property: { select: { id: true, title: true, category: true, locality: true, city: true, askingPrice: true } },
        buyer: { select: { id: true, name: true, company: true, priority: true } },
      },
    });

    return NextResponse.json({ deal });
  } catch (error) {
    console.error("PUT /api/deals/[id] error:", error);
    return NextResponse.json({ error: "Failed to update deal" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.deal.delete({ where: { id } });
    return NextResponse.json({ message: "Deal deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/deals/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete deal" }, { status: 500 });
  }
}
