import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOptionalFloat } from "@/lib/format";
import { findMatchingBuyersForProperty } from "@/lib/matching";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        broker: true,
        deals: {
          include: { buyer: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const matchingBuyers = await findMatchingBuyersForProperty(id);
    return NextResponse.json({ property, matchingBuyers });
  } catch (error) {
    console.error("GET /api/properties/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch property" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const property = await prisma.property.update({
      where: { id },
      data: {
        title: body.title !== undefined ? body.title : undefined,
        category: body.category !== undefined ? body.category : undefined,
        subcategory: body.subcategory !== undefined ? body.subcategory || null : undefined,
        description: body.description !== undefined ? body.description || null : undefined,
        status: body.status !== undefined ? body.status : undefined,
        ownershipType: body.ownershipType !== undefined ? body.ownershipType || null : undefined,
        source: body.source !== undefined ? body.source || null : undefined,
        state: body.state !== undefined ? body.state || null : undefined,
        district: body.district !== undefined ? body.district || null : undefined,
        city: body.city !== undefined ? body.city || null : undefined,
        locality: body.locality !== undefined ? body.locality || null : undefined,
        address: body.address !== undefined ? body.address || null : undefined,
        pinCode: body.pinCode !== undefined ? body.pinCode || null : undefined,
        lat: body.lat !== undefined ? parseOptionalFloat(body.lat) : undefined,
        lng: body.lng !== undefined ? parseOptionalFloat(body.lng) : undefined,
        askingPrice: body.askingPrice !== undefined ? parseOptionalFloat(body.askingPrice) : undefined,
        expectedPrice: body.expectedPrice !== undefined ? parseOptionalFloat(body.expectedPrice) : undefined,
        monthlyRent: body.monthlyRent !== undefined ? parseOptionalFloat(body.monthlyRent) : undefined,
        rentalYield: body.rentalYield !== undefined ? parseOptionalFloat(body.rentalYield) : undefined,
        negotiable: body.negotiable !== undefined ? Boolean(body.negotiable) : undefined,
        totalLandArea: body.totalLandArea !== undefined ? parseOptionalFloat(body.totalLandArea) : undefined,
        landAreaUnit: body.landAreaUnit !== undefined ? body.landAreaUnit || null : undefined,
        builtUpArea: body.builtUpArea !== undefined ? parseOptionalFloat(body.builtUpArea) : undefined,
        roadWidth: body.roadWidth !== undefined ? parseOptionalFloat(body.roadWidth) : undefined,
        powerAvailable: body.powerAvailable !== undefined ? Boolean(body.powerAvailable) : undefined,
        waterAvailable: body.waterAvailable !== undefined ? Boolean(body.waterAvailable) : undefined,
        isVerified: body.isVerified !== undefined ? Boolean(body.isVerified) : undefined,
        landUse: body.landUse !== undefined ? body.landUse || null : undefined,
        ownerName: body.ownerName !== undefined ? body.ownerName || null : undefined,
        ownerPhone: body.ownerPhone !== undefined ? body.ownerPhone || null : undefined,
        brokerId: body.brokerId !== undefined ? body.brokerId || null : undefined,
      },
      include: { broker: true },
    });

    return NextResponse.json({ property });
  } catch (error) {
    console.error("PUT /api/properties/[id] error:", error);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.property.delete({ where: { id } });
    return NextResponse.json({ message: "Property deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/properties/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}
