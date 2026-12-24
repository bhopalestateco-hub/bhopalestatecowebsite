import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findMatchesForBuyer } from "@/lib/matching";
import { parseOptionalFloat } from "@/lib/format";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const buyer = await prisma.buyer.findUnique({
      where: { id },
      include: {
        requirements: { orderBy: { createdAt: "desc" } },
        deals: {
          include: { property: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!buyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }

    const matches = await findMatchesForBuyer(id);

    return NextResponse.json({ buyer, matches });
  } catch (error) {
    console.error("GET /api/buyers/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch buyer" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const buyer = await prisma.$transaction(async (tx) => {
      await tx.buyer.update({
        where: { id },
        data: {
          name: body.name !== undefined ? body.name : undefined,
          company: body.company !== undefined ? body.company || null : undefined,
          phone: body.phone !== undefined ? body.phone || null : undefined,
          email: body.email !== undefined ? body.email || null : undefined,
          industry: body.industry !== undefined ? body.industry || null : undefined,
          type: body.type !== undefined ? body.type || "Individual" : undefined,
          status: body.status !== undefined ? body.status : undefined,
          priority: body.priority !== undefined ? body.priority : undefined,
        },
      });

      if (Array.isArray(body.requirements)) {
        await tx.requirement.deleteMany({ where: { buyerId: id } });
        for (const req of body.requirements) {
          if (req && req.category && String(req.category).trim()) {
            await tx.requirement.create({
              data: {
                buyerId: id,
                category: String(req.category).trim(),
                minBudget: parseOptionalFloat(req.minBudget),
                maxBudget: parseOptionalFloat(req.maxBudget),
                minArea: parseOptionalFloat(req.minArea),
                maxArea: parseOptionalFloat(req.maxArea),
                locations: req.locations || null,
                status: req.status || "Active",
              },
            });
          }
        }
      }

      return tx.buyer.findUnique({
        where: { id },
        include: { requirements: true },
      });
    });

    return NextResponse.json({ buyer });
  } catch (error) {
    console.error("PUT /api/buyers/[id] error:", error);
    return NextResponse.json({ error: "Failed to update buyer" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.buyer.delete({ where: { id } });
    return NextResponse.json({ message: "Buyer deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/buyers/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete buyer" }, { status: 500 });
  }
}
