import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const meetings = await prisma.meeting.findMany({
      orderBy: { date: "asc" },
    });

    return NextResponse.json({ meetings });
  } catch (error) {
    console.error("GET /api/meetings error:", error);
    return NextResponse.json({ error: "Failed to fetch meetings" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.title || !body.date) {
      return NextResponse.json({ error: "Title and date are required" }, { status: 400 });
    }

    const meeting = await prisma.meeting.create({
      data: {
        title: String(body.title).trim(),
        date: new Date(body.date),
        location: body.location || null,
        notes: body.notes || null,
        status: body.status || "Scheduled",
      },
    });

    return NextResponse.json({ meeting }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings error:", error);
    return NextResponse.json({ error: "Failed to create meeting" }, { status: 500 });
  }
}
