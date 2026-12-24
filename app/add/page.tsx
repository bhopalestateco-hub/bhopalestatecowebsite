"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PropertyForm from "../components/PropertyForm";

function AddPropertyContent() {
  const searchParams = useSearchParams();
  const latStr = searchParams.get("lat");
  const lngStr = searchParams.get("lng");
  const initialLat = latStr ? parseFloat(latStr) : null;
  const initialLng = lngStr ? parseFloat(lngStr) : null;

  return (
    <PropertyForm
      initialLat={Number.isFinite(initialLat) ? initialLat : null}
      initialLng={Number.isFinite(initialLng) ? initialLng : null}
    />
  );
}

export default function AddPropertyPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Register New Property</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Add commercial, industrial, warehouse, office, retail, or agricultural listings to Bhopal inventory
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <Suspense fallback={<div className="py-8 text-center text-sm text-slate-500">Loading form...</div>}>
          <AddPropertyContent />
        </Suspense>
      </div>
    </div>
  );
}
