import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  CATEGORY_BADGE_CLASSES,
  STAGE_COLORS,
  STATUS_COLORS,
  formatINRCompact,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [properties, buyersCount, deals, meetings, brokersCount] = await Promise.all([
    prisma.property.findMany({
      include: { broker: true },
      orderBy: { registrationDate: "desc" },
    }),
    prisma.buyer.count(),
    prisma.deal.findMany({
      include: {
        property: { select: { id: true, title: true } },
        buyer: { select: { id: true, name: true, company: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.meeting.findMany({
      where: { status: "Scheduled" },
      orderBy: { date: "asc" },
      take: 4,
    }),
    prisma.broker.count(),
  ]);

  const portfolioValue = properties.reduce((s, p) => s + (p.askingPrice || 0), 0);
  const activeDeals = deals.filter((d) => d.stage !== "Closed Won" && d.stage !== "Closed Lost");
  const pipelineValue = activeDeals.reduce((s, d) => s + (d.value || 0), 0);
  const availableCount = properties.filter((p) => p.status === "Available").length;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0b192c] via-[#0f3459] to-[#0b192c] p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-wider text-[#f3cf82]">
            Bhopal & MP Commercial Corridor
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Commercial Real Estate Intelligence
          </h1>
          <p className="text-sm text-slate-300">
            Track industrial plots, warehouses, offices, qualified buyers, smart matches, and active negotiations in one workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/add"
            className="px-4 py-2.5 rounded-lg bg-[#c9973e] hover:bg-[#b58531] text-[#0b192c] text-sm font-bold transition-colors"
          >
            + Add Property
          </Link>
          <Link
            href="/map"
            className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition-colors"
          >
            Open Map Explorer
          </Link>
          <Link
            href="/presentation"
            className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition-colors"
          >
            Present Deck
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/properties" className="card-elevated p-5 block">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Portfolio
          </div>
          <div className="text-2xl font-bold text-[#0f4c81] mt-2">
            {formatINRCompact(portfolioValue)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {properties.length} properties ({availableCount} available)
          </div>
        </Link>

        <Link href="/buyers" className="card-elevated p-5 block">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Qualified Buyers
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-2">{buyersCount}</div>
          <div className="text-xs text-slate-500 mt-1">
            {brokersCount} active partner brokers
          </div>
        </Link>

        <Link href="/deals" className="card-elevated p-5 block">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Active Pipeline
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2">
            {formatINRCompact(pipelineValue)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {activeDeals.length} active deals in progress
          </div>
        </Link>

        <Link href="/meetings" className="card-elevated p-5 block">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Upcoming Meetings
          </div>
          <div className="text-2xl font-bold text-purple-700 mt-2">{meetings.length}</div>
          <div className="text-xs text-slate-500 mt-1">Site visits & client calls</div>
        </Link>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Properties */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Featured Inventory</h2>
            <Link href="/properties" className="text-xs font-semibold text-[#0f4c81] hover:underline">
              View All ({properties.length}) →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {properties.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No properties yet.{" "}
                <Link href="/add" className="text-[#0f4c81] font-semibold hover:underline">
                  Add your first property
                </Link>
                .
              </div>
            ) : (
              properties.slice(0, 6).map((p) => (
                <Link
                  key={p.id}
                  href={`/properties/${p.id}`}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {p.title}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          CATEGORY_BADGE_CLASSES[p.category] ||
                          "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {p.category}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {p.locality || p.city || "Bhopal"}
                      {p.totalLandArea ? ` • ${p.totalLandArea} ${p.landAreaUnit || "acres"}` : ""}
                      {p.broker ? ` • Broker: ${p.broker.name}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        STATUS_COLORS[p.status] || "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {p.status}
                    </span>
                    <span className="text-sm font-bold text-[#0f4c81] min-w-[85px] text-right">
                      {formatINRCompact(p.askingPrice)}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Deals & Meetings */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Active Deals</h2>
              <Link href="/deals" className="text-xs font-semibold text-[#0f4c81] hover:underline">
                Pipeline →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {activeDeals.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No active deals</div>
              ) : (
                activeDeals.slice(0, 4).map((d) => (
                  <div key={d.id} className="px-5 py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {d.property.title}
                      </span>
                      <span className="text-xs font-bold text-[#0f4c81] shrink-0">
                        {formatINRCompact(d.value)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 truncate">
                        {d.buyer.name}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          STAGE_COLORS[d.stage] || "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {d.stage}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Upcoming Schedule</h2>
              <Link href="/meetings" className="text-xs font-semibold text-[#0f4c81] hover:underline">
                Calendar →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {meetings.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No scheduled meetings</div>
              ) : (
                meetings.map((m) => (
                  <div key={m.id} className="px-5 py-3">
                    <div className="text-xs font-semibold text-slate-900">{m.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(m.date).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {m.location ? ` • ${m.location}` : ""}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
