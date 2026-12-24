import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const meeting = await prisma.meeting.update({
      where: { id },
      data: {
        title: body.title !== undefined ? body.title : undefined,
        date: body.date !== undefined ? new Date(body.date) : undefined,
        location: body.location !== undefined ? body.location || null : undefined,
        notes: body.notes !== undefined ? body.notes || null : undefined,
        status: body.status !== undefined ? body.status : undefined,
      },
    });
    return NextResponse.json({ meeting });
  } catch (error) {
    console.error("PUT /api/meetings/[id] error:", error);
    return NextResponse.json({ error: "Failed to update meeting" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.meeting.delete({ where: { id } });
    return NextResponse.json({ message: "Meeting deleted" });
  } catch (error) {
    console.error("DELETE /api/meetings/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete meeting" }, { status: 500 });
  }
}
