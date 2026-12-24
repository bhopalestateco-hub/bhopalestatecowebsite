import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [properties, buyers, deals, meetings] = await Promise.all([
      prisma.property.findMany({
        include: { broker: true },
        orderBy: { askingPrice: "desc" },
      }),
      prisma.buyer.findMany({ include: { requirements: true } }),
      prisma.deal.findMany({
        include: { property: true, buyer: true },
        orderBy: { value: "desc" },
      }),
      prisma.meeting.findMany({
        where: { status: "Scheduled" },
        orderBy: { date: "asc" },
        take: 5,
      }),
    ]);

    const totalPortfolioValue = properties.reduce((s, p) => s + (p.askingPrice || 0), 0);
    const activeDeals = deals.filter((d) => d.stage !== "Closed Won" && d.stage !== "Closed Lost");
    const pipelineValue = activeDeals.reduce((s, d) => s + (d.value || 0), 0);
    const totalCommission = deals
      .filter((d) => d.stage !== "Closed Lost")
      .reduce((s, d) => s + (d.expectedComm || 0), 0);

    const categoryBreakdown: Record<string, { count: number; value: number }> = {};
    for (const p of properties) {
      if (!categoryBreakdown[p.category]) {
        categoryBreakdown[p.category] = { count: 0, value: 0 };
      }
      categoryBreakdown[p.category].count += 1;
      categoryBreakdown[p.category].value += p.askingPrice || 0;
    }

    const slides = [
      {
        id: "cover",
        type: "cover",
        title: "Bhopal Estate Co",
        subtitle: "Commercial & Industrial Real Estate Portfolio Deck",
        metrics: {
          properties: properties.length,
          buyers: buyers.length,
          portfolioValue: totalPortfolioValue,
          pipelineValue,
        },
      },
      {
        id: "categories",
        type: "chart",
        title: "Portfolio Distribution by Asset Class",
        subtitle: `${properties.length} curated listings across Bhopal, Mandideep, Misrod & surrounding corridors`,
        data: Object.entries(categoryBreakdown).map(([category, stats]) => ({
          category,
          count: stats.count,
          value: stats.value,
        })),
      },
      ...properties.slice(0, 4).map((p) => ({
        id: `prop-${p.id}`,
        type: "property",
        title: p.title,
        subtitle: `${p.category} • ${p.locality || p.city || "Bhopal"}`,
        data: p,
      })),
      {
        id: "pipeline",
        type: "deals",
        title: "Active Deal Pipeline",
        subtitle: `${activeDeals.length} active negotiations worth ₹${(pipelineValue / 1e7).toFixed(2)} Cr`,
        commission: totalCommission,
        data: activeDeals.slice(0, 6),
      },
      {
        id: "demand",
        type: "buyers",
        title: "Qualified Institutional Buyer Demand",
        subtitle: `${buyers.length} active buyers seeking industrial, logistics & commercial assets`,
        data: buyers.slice(0, 6),
      },
      {
        id: "next-steps",
        type: "meetings",
        title: "Upcoming Site Visits & Next Steps",
        subtitle: "Scheduled client meetings and due diligence milestones",
        data: meetings,
      },
    ];

    return NextResponse.json({ slides });
  } catch (error) {
    console.error("GET /api/presentation error:", error);
    return NextResponse.json({ error: "Failed to build presentation" }, { status: 500 });
  }
}
