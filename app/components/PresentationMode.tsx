"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORY_COLORS, formatINRCompact } from "@/lib/format";

interface Slide {
  id: string;
  type: "cover" | "chart" | "property" | "deals" | "buyers" | "meetings";
  title: string;
  subtitle?: string;
  metrics?: {
    properties: number;
    buyers: number;
    portfolioValue: number;
    pipelineValue: number;
  };
  commission?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}

export default function PresentationMode() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/presentation")
      .then((res) => res.json())
      .then((json) => setSlides(Array.isArray(json.slides) ? json.slides : []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        setCurrentSlide((prev) => Math.min(prev + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentSlide((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b192c] text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#c9973e] border-t-transparent animate-spin" />
          <p className="text-sm text-slate-300">Building Live Presentation Deck...</p>
        </div>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="min-h-screen bg-[#0b192c] text-white flex flex-col items-center justify-center gap-4">
        <p className="text-lg">No presentation slides available yet.</p>
        <Link href="/" className="px-4 py-2 rounded-lg bg-[#c9973e] text-[#0b192c] font-semibold">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const slide = slides[currentSlide];

  return (
    <div className="min-h-screen bg-[#0b192c] text-white flex flex-col">
      {/* Top Bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#c9973e] text-[#0b192c] flex items-center justify-center font-bold text-xs">
            BE
          </div>
          <span className="text-sm font-semibold tracking-wide">
            BHOPAL ESTATE CO — EXECUTIVE DECK
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-300">
            Slide {currentSlide + 1} / {slides.length}
          </span>
          <Link
            href="/"
            className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors"
          >
            Exit Presentation
          </Link>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-1 bg-white/10">
        <div
          className="h-full bg-[#c9973e] transition-all duration-300"
          style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
        />
      </div>

      {/* Main Slide Canvas */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div
          key={slide.id}
          className="animate-slide-in w-full max-w-5xl bg-white text-slate-900 rounded-2xl shadow-2xl p-8 sm:p-12 min-h-[460px] flex flex-col justify-center"
        >
          {slide.type === "cover" && slide.metrics && (
            <div className="text-center space-y-6">
              <span className="inline-block px-4 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold uppercase tracking-widest">
                Portfolio Presentation
              </span>
              <h1 className="text-4xl sm:text-5xl font-bold text-[#0b192c]">{slide.title}</h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">{slide.subtitle}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-2xl font-bold text-[#0f4c81]">{slide.metrics.properties}</div>
                  <div className="text-xs text-slate-500 mt-1">Active Listings</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-2xl font-bold text-[#0f4c81]">
                    {formatINRCompact(slide.metrics.portfolioValue)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Portfolio Value</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-2xl font-bold text-amber-700">
                    {formatINRCompact(slide.metrics.pipelineValue)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Deal Pipeline</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-2xl font-bold text-emerald-700">{slide.metrics.buyers}</div>
                  <div className="text-xs text-slate-500 mt-1">Qualified Buyers</div>
                </div>
              </div>
            </div>
          )}

          {slide.type === "chart" && Array.isArray(slide.data) && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#0b192c]">{slide.title}</h2>
                <p className="text-slate-600 mt-1">{slide.subtitle}</p>
              </div>
              <div className="space-y-4">
                {(() => {
                  const maxVal = Math.max(1, ...slide.data.map((d: { value: number }) => d.value));
                  return slide.data.map((item: { category: string; count: number; value: number }) => (
                    <div key={item.category}>
                      <div className="flex justify-between text-sm font-medium mb-1">
                        <span>
                          {item.category} ({item.count})
                        </span>
                        <span className="text-[#0f4c81] font-bold">
                          {formatINRCompact(item.value)}
                        </span>
                      </div>
                      <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(5, Math.round((item.value / maxVal) * 100))}%`,
                            backgroundColor: CATEGORY_COLORS[item.category] || "#0f4c81",
                          }}
                        />
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}

          {slide.type === "property" && slide.data && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#0f4c81] border border-blue-200 text-xs font-bold uppercase mb-2">
                    Featured {slide.data.category}
                  </span>
                  <h2 className="text-3xl font-bold text-[#0b192c]">{slide.title}</h2>
                  <p className="text-slate-600 mt-1">{slide.data.address || slide.subtitle}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs uppercase font-semibold text-slate-500">Asking Price</div>
                  <div className="text-3xl font-bold text-[#0f4c81]">
                    {formatINRCompact(slide.data.askingPrice)}
                  </div>
                </div>
              </div>
              <p className="text-slate-700 text-base leading-relaxed">
                {slide.data.description || "Prime commercial opportunity in Bhopal region."}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Total Area</div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {slide.data.totalLandArea
                      ? `${slide.data.totalLandArea} ${slide.data.landAreaUnit || "acres"}`
                      : "N/A"}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Ownership</div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {slide.data.ownershipType || "Freehold"}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Road Width</div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {slide.data.roadWidth ? `${slide.data.roadWidth} ft` : "Standard"}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Status</div>
                  <div className="text-lg font-bold text-emerald-700 mt-1">
                    {slide.data.status}
                  </div>
                </div>
              </div>
            </div>
          )}

          {slide.type === "deals" && Array.isArray(slide.data) && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-[#0b192c]">{slide.title}</h2>
                  <p className="text-slate-600 mt-1">{slide.subtitle}</p>
                </div>
                {slide.commission !== undefined && (
                  <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                    Est. Brokerage: {formatINRCompact(slide.commission)}
                  </div>
                )}
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {slide.data.map(
                  (d: {
                    id: string;
                    stage: string;
                    value: number | null;
                    property: { title: string };
                    buyer: { name: string; company?: string };
                  }) => (
                    <div key={d.id} className="px-5 py-3.5 flex items-center justify-between bg-white">
                      <div>
                        <div className="font-semibold text-slate-900">{d.property.title}</div>
                        <div className="text-xs text-slate-500">
                          {d.buyer.name} {d.buyer.company ? `• ${d.buyer.company}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          {d.stage}
                        </span>
                        <span className="font-bold text-[#0f4c81] min-w-[90px] text-right">
                          {formatINRCompact(d.value)}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {slide.type === "buyers" && Array.isArray(slide.data) && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#0b192c]">{slide.title}</h2>
                <p className="text-slate-600 mt-1">{slide.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {slide.data.map(
                  (b: {
                    id: string;
                    name: string;
                    company?: string;
                    industry?: string;
                    priority: string;
                    requirements: { category: string }[];
                  }) => (
                    <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{b.name}</span>
                        <span className="text-xs font-semibold text-amber-700">{b.priority}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {b.company || b.industry || "Institutional Investor"}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {b.requirements.map((r, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2 py-0.5 rounded bg-blue-100 text-[#0f4c81] font-medium"
                          >
                            {r.category}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {slide.type === "meetings" && Array.isArray(slide.data) && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#0b192c]">{slide.title}</h2>
                <p className="text-slate-600 mt-1">{slide.subtitle}</p>
              </div>
              <div className="space-y-3">
                {slide.data.length === 0 ? (
                  <p className="text-slate-500">No upcoming meetings scheduled.</p>
                ) : (
                  slide.data.map(
                    (m: { id: string; title: string; date: string; location?: string }) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{m.title}</div>
                          <div className="text-xs text-slate-500">{m.location || "Bhopal HQ"}</div>
                        </div>
                        <div className="text-sm font-semibold text-[#0f4c81]">
                          {new Date(m.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </div>
                      </div>
                    )
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Controls */}
      <footer className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentSlide((p) => Math.max(0, p - 1))}
          disabled={currentSlide === 0}
          className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold disabled:opacity-30 transition-colors"
        >
          ← Previous
        </button>

        <div className="hidden sm:flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all ${
                i === currentSlide ? "w-6 bg-[#c9973e]" : "w-2 bg-white/30 hover:bg-white/60"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCurrentSlide((p) => Math.min(slides.length - 1, p + 1))}
          disabled={currentSlide === slides.length - 1}
          className="px-5 py-2 rounded-lg bg-[#c9973e] hover:bg-[#b58531] text-[#0b192c] text-sm font-bold disabled:opacity-30 transition-colors"
        >
          Next →
        </button>
      </footer>
    </div>
  );
}
