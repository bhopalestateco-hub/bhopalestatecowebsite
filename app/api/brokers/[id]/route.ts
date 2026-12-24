import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const broker = await prisma.broker.update({
      where: { id },
      data: {
        name: body.name !== undefined ? body.name : undefined,
        phone: body.phone !== undefined ? body.phone || null : undefined,
        email: body.email !== undefined ? body.email || null : undefined,
        company: body.company !== undefined ? body.company || null : undefined,
        specialization: body.specialization !== undefined ? body.specialization || null : undefined,
      },
    });
    return NextResponse.json({ broker });
  } catch (error) {
    console.error("PUT /api/brokers/[id] error:", error);
    return NextResponse.json({ error: "Failed to update broker" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.broker.delete({ where: { id } });
    return NextResponse.json({ message: "Broker deleted" });
  } catch (error) {
    console.error("DELETE /api/brokers/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete broker" }, { status: 500 });
  }
}
