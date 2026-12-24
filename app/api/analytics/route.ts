import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEAL_STAGES } from "@/lib/format";

export async function GET() {
  try {
    const [properties, buyers, deals, brokers, meetings, requirements] = await Promise.all([
      prisma.property.findMany(),
      prisma.buyer.findMany(),
      prisma.deal.findMany({ include: { property: true, buyer: true } }),
      prisma.broker.findMany({ include: { _count: { select: { properties: true } } } }),
      prisma.meeting.findMany({ orderBy: { date: "asc" } }),
      prisma.requirement.findMany(),
    ]);

    const totalPortfolioValue = properties.reduce((acc, p) => acc + (p.askingPrice || 0), 0);
    const availableProperties = properties.filter((p) => p.status === "Available").length;
    const verifiedProperties = properties.filter((p) => p.isVerified).length;

    const totalAreaAcres = properties.reduce((acc, p) => {
      if (!p.totalLandArea) return acc;
      if (p.landAreaUnit === "sqft") return acc + p.totalLandArea / 43560;
      if (p.landAreaUnit === "sqm") return acc + p.totalLandArea / 4046.86;
      return acc + p.totalLandArea;
    }, 0);

    const activeDeals = deals.filter((d) => d.stage !== "Closed Won" && d.stage !== "Closed Lost");
    const wonDeals = deals.filter((d) => d.stage === "Closed Won");
    const pipelineValue = activeDeals.reduce((acc, d) => acc + (d.value || 0), 0);
    const closedValue = wonDeals.reduce((acc, d) => acc + (d.value || 0), 0);
    const expectedCommission = deals
      .filter((d) => d.stage !== "Closed Lost")
      .reduce((acc, d) => acc + (d.expectedComm || 0), 0);
    const earnedCommission = wonDeals.reduce((acc, d) => acc + (d.actualComm || d.expectedComm || 0), 0);
    const conversionRate = deals.length > 0 ? Math.round((wonDeals.length / deals.length) * 100) : 0;

    // Properties by category
    const categoryMap = new Map<string, { count: number; value: number; area: number }>();
    for (const p of properties) {
      const curr = categoryMap.get(p.category) || { count: 0, value: 0, area: 0 };
      curr.count += 1;
      curr.value += p.askingPrice || 0;
      curr.area += p.totalLandArea || 0;
      categoryMap.set(p.category, curr);
    }
    const byCategory = Array.from(categoryMap.entries())
      .map(([category, stats]) => ({ category, ...stats }))
      .sort((a, b) => b.value - a.value);

    // Deals by stage
    const byStage = DEAL_STAGES.map((stage) => {
      const stageDeals = deals.filter((d) => d.stage === stage);
      return {
        stage,
        count: stageDeals.length,
        value: stageDeals.reduce((acc, d) => acc + (d.value || 0), 0),
      };
    });

    // Properties by status
    const statusMap = new Map<string, number>();
    for (const p of properties) {
      statusMap.set(p.status, (statusMap.get(p.status) || 0) + 1);
    }
    const byStatus = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }));

    // Demand by category (from requirements)
    const demandMap = new Map<string, number>();
    for (const r of requirements) {
      demandMap.set(r.category, (demandMap.get(r.category) || 0) + 1);
    }
    const demandByCategory = Array.from(demandMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // Top localities
    const locMap = new Map<string, { count: number; value: number }>();
    for (const p of properties) {
      const loc = p.locality || p.city || "Unspecified";
      const curr = locMap.get(loc) || { count: 0, value: 0 };
      curr.count += 1;
      curr.value += p.askingPrice || 0;
      locMap.set(loc, curr);
    }
    const topLocalities = Array.from(locMap.entries())
      .map(([locality, stats]) => ({ locality, ...stats }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const upcomingMeetings = meetings.filter(
      (m) => m.status === "Scheduled" && new Date(m.date).getTime() >= Date.now() - 86400000
    ).length;

    return NextResponse.json({
      summary: {
        totalProperties: properties.length,
        availableProperties,
        verifiedProperties,
        totalBuyers: buyers.length,
        totalBrokers: brokers.length,
        totalDeals: deals.length,
        activeDealsCount: activeDeals.length,
        wonDealsCount: wonDeals.length,
        totalRequirements: requirements.length,
        upcomingMeetings,
        totalPortfolioValue,
        totalAreaAcres: Number(totalAreaAcres.toFixed(2)),
        pipelineValue,
        closedValue,
        expectedCommission,
        earnedCommission,
        conversionRate,
      },
      byCategory,
      byStage,
      byStatus,
      demandByCategory,
      topLocalities,
      topBrokers: brokers
        .map((b) => ({ id: b.id, name: b.name, company: b.company, listings: b._count.properties }))
        .sort((a, b) => b.listings - a.listings)
        .slice(0, 5),
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
