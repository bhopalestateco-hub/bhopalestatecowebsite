import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const requirement = await prisma.requirement.update({
      where: { id },
      data: { status: body.status },
    });
    return NextResponse.json({ requirement });
  } catch (error) {
    console.error("PUT /api/requirements/[id] error:", error);
    return NextResponse.json({ error: "Failed to update requirement" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.requirement.delete({ where: { id } });
    return NextResponse.json({ message: "Requirement deleted" });
  } catch (error) {
    console.error("DELETE /api/requirements/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete requirement" }, { status: 500 });
  }
}
