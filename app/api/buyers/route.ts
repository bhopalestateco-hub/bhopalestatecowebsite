import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOptionalFloat } from "@/lib/format";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type")?.trim() || "";
  const priority = searchParams.get("priority")?.trim() || "";
  const search = searchParams.get("search")?.trim() || "";

  try {
    const where: Prisma.BuyerWhereInput = {};
    if (type) where.type = type;
    if (priority) where.priority = priority;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { company: { contains: search } },
        { industry: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const buyers = await prisma.buyer.findMany({
      where,
      include: {
        requirements: { orderBy: { createdAt: "desc" } },
        _count: { select: { deals: true, matches: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({ buyers });
  } catch (error) {
    console.error("GET /api/buyers error:", error);
    return NextResponse.json({ error: "Failed to fetch buyers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "Buyer name is required" }, { status: 400 });
    }

    const buyer = await prisma.$transaction(async (tx) => {
      const newBuyer = await tx.buyer.create({
        data: {
          name: body.name.trim(),
          company: body.company || null,
          phone: body.phone || null,
          email: body.email || null,
          industry: body.industry || null,
          type: body.type || "Individual",
          status: body.status || "Active",
          priority: body.priority || "Medium",
        },
      });

      if (Array.isArray(body.requirements)) {
        for (const req of body.requirements) {
          if (req && req.category && String(req.category).trim()) {
            await tx.requirement.create({
              data: {
                buyerId: newBuyer.id,
                category: String(req.category).trim(),
                minBudget: parseOptionalFloat(req.minBudget),
                maxBudget: parseOptionalFloat(req.maxBudget),
                minArea: parseOptionalFloat(req.minArea),
                maxArea: parseOptionalFloat(req.maxArea),
                locations: req.locations || null,
                status: "Active",
              },
            });
          }
        }
      }

      return tx.buyer.findUnique({
        where: { id: newBuyer.id },
        include: { requirements: true },
      });
    });

    return NextResponse.json({ buyer }, { status: 201 });
  } catch (error) {
    console.error("POST /api/buyers error:", error);
    return NextResponse.json({ error: "Failed to create buyer" }, { status: 500 });
  }
}
