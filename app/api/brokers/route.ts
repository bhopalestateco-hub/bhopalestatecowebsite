import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const brokers = await prisma.broker.findMany({
      include: {
        properties: {
          select: {
            id: true,
            title: true,
            category: true,
            status: true,
            askingPrice: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ brokers });
  } catch (error) {
    console.error("GET /api/brokers error:", error);
    return NextResponse.json({ error: "Failed to fetch brokers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "Broker name is required" }, { status: 400 });
    }

    const broker = await prisma.broker.create({
      data: {
        name: body.name.trim(),
        phone: body.phone || null,
        email: body.email || null,
        company: body.company || null,
        specialization: body.specialization || null,
      },
      include: { properties: true },
    });

    return NextResponse.json({ broker }, { status: 201 });
  } catch (error) {
    console.error("POST /api/brokers error:", error);
    return NextResponse.json({ error: "Failed to create broker" }, { status: 500 });
  }
}
