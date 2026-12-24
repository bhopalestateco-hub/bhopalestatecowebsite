import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOptionalFloat } from "@/lib/format";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const search = searchParams.get("search")?.trim() || "";
  const minBudget = parseOptionalFloat(searchParams.get("minBudget"));
  const maxBudget = parseOptionalFloat(searchParams.get("maxBudget"));
  const minArea = parseOptionalFloat(searchParams.get("minArea"));
  const maxArea = parseOptionalFloat(searchParams.get("maxArea"));
  const takeParam = parseInt(searchParams.get("take") || "100", 10);
  const take = Number.isFinite(takeParam) && takeParam > 0 ? Math.min(takeParam, 500) : 100;

  try {
    const where: Prisma.PropertyWhereInput = {};

    if (category) {
      where.category = category;
    }
    if (status && status !== "All") {
      where.status = status;
    }
    if (minBudget !== null || maxBudget !== null) {
      where.askingPrice = {};
      if (minBudget !== null) where.askingPrice.gte = minBudget;
      if (maxBudget !== null) where.askingPrice.lte = maxBudget;
    }
    if (minArea !== null || maxArea !== null) {
      where.totalLandArea = {};
      if (minArea !== null) where.totalLandArea.gte = minArea;
      if (maxArea !== null) where.totalLandArea.lte = maxArea;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { locality: { contains: search } },
        { city: { contains: search } },
        { address: { contains: search } },
        { subcategory: { contains: search } },
        { ownerName: { contains: search } },
      ];
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        broker: true,
        _count: { select: { deals: true, matches: true } },
      },
      orderBy: { registrationDate: "desc" },
      take,
    });

    return NextResponse.json({ properties });
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json({ error: "Property title is required" }, { status: 400 });
    }

    const property = await prisma.property.create({
      data: {
        title: body.title.trim(),
        category: body.category || "Industrial",
        subcategory: body.subcategory || null,
        description: body.description || null,
        status: body.status || "Available",
        ownershipType: body.ownershipType || null,
        source: body.source || "Direct Owner",
        registrationDate: new Date(),

        state: body.state || "Madhya Pradesh",
        district: body.district || "Bhopal",
        city: body.city || "Bhopal",
        locality: body.locality || null,
        village: body.village || null,
        address: body.address || null,
        pinCode: body.pinCode || null,
        lat: parseOptionalFloat(body.lat),
        lng: parseOptionalFloat(body.lng),
        googleMapsLink: body.googleMapsLink || null,

        askingPrice: parseOptionalFloat(body.askingPrice),
        expectedPrice: parseOptionalFloat(body.expectedPrice),
        pricePerAcre: parseOptionalFloat(body.pricePerAcre),
        pricePerSqFt: parseOptionalFloat(body.pricePerSqFt),
        monthlyRent: parseOptionalFloat(body.monthlyRent),
        rentalYield: parseOptionalFloat(body.rentalYield),
        negotiable: Boolean(body.negotiable),
        brokeragePct: parseOptionalFloat(body.brokeragePct),

        totalLandArea: parseOptionalFloat(body.totalLandArea),
        landAreaUnit: body.landAreaUnit || "acres",
        plotDimensions: body.plotDimensions || null,
        builtUpArea: parseOptionalFloat(body.builtUpArea),
        carpetArea: parseOptionalFloat(body.carpetArea),
        roadFrontage: parseOptionalFloat(body.roadFrontage),
        roadWidth: parseOptionalFloat(body.roadWidth),
        powerAvailable: Boolean(body.powerAvailable),
        waterAvailable: Boolean(body.waterAvailable),

        isVerified: Boolean(body.isVerified),
        landUse: body.landUse || null,
        isDiversified: Boolean(body.isDiversified),

        ownerName: body.ownerName || null,
        ownerPhone: body.ownerPhone || null,
        brokerId: body.brokerId || null,
      },
      include: { broker: true },
    });

    return NextResponse.json({ property }, { status: 201 });
  } catch (error) {
    console.error("POST /api/properties error:", error);
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
