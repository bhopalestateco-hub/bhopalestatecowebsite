"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MapComponent from "@/components/MapComponent";
import PropertyForm from "@/app/components/PropertyForm";
import {
  CATEGORY_BADGE_CLASSES,
  PROPERTY_STATUSES,
  STATUS_COLORS,
  formatINR,
  formatINRCompact,
} from "@/lib/format";

interface PropertyDetail {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  description: string | null;
  status: string;
  ownershipType: string | null;
  source: string | null;
  state: string | null;
  district: string | null;
  city: string | null;
  locality: string | null;
  address: string | null;
  pinCode: string | null;
  lat: number | null;
  lng: number | null;
  askingPrice: number | null;
  expectedPrice: number | null;
  monthlyRent: number | null;
  rentalYield: number | null;
  negotiable: boolean;
  brokeragePct: number | null;
  totalLandArea: number | null;
  landAreaUnit: string | null;
  builtUpArea: number | null;
  roadWidth: number | null;
  powerAvailable: boolean;
  waterAvailable: boolean;
  isVerified: boolean;
  landUse: string | null;
  ownerName: string | null;
  ownerPhone: string | null;
  brokerId: string | null;
  broker: { id: string; name: string; company: string | null; phone: string | null } | null;
  deals: {
    id: string;
    stage: string;
    value: number | null;
    buyer: { id: string; name: string; company: string | null };
  }[];
}

interface MatchingBuyer {
  buyerId: string;
  name: string;
  company: string | null;
  priority: string;
  matchPercentage: number;
  score: number;
  categoryMatch: boolean;
  budgetMatch: boolean;
  areaMatch: boolean;
  locationMatch: boolean;
}

export default function PropertyDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [matchingBuyers, setMatchingBuyers] = useState<MatchingBuyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const loadProperty = useCallback(async () => {
    try {
      const res = await fetch(`/api/properties/${params.id}`);
      if (!res.ok) {
        setProperty(null);
        return;
      }
      const data = await res.json();
      setProperty(data.property);
      setMatchingBuyers(Array.isArray(data.matchingBuyers) ? data.matchingBuyers : []);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadProperty();
  }, [loadProperty]);

  const updateStatus = async (status: string) => {
    if (!property) return;
    const res = await fetch(`/api/properties/${property.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) setProperty({ ...property, status });
  };

  const deleteProperty = async () => {
    if (!property || !confirm("Permanently delete this property?")) return;
    const res = await fetch(`/api/properties/${property.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/properties");
      router.refresh();
    }
  };

  const createDealWithBuyer = async (buyerId: string) => {
    if (!property) return;
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId: property.id,
        buyerId,
        stage: "New Inquiry",
        value: property.askingPrice,
        expectedComm: property.askingPrice ? Math.round(property.askingPrice * 0.02) : null,
      }),
    });
    if (res.ok) {
      alert("Deal created in pipeline!");
      loadProperty();
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-500">Loading property...</div>;
  }

  if (!property) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
        <p className="text-slate-600">Property not found.</p>
        <Link href="/properties" className="text-sm font-semibold text-[#0f4c81] hover:underline">
          ← Back to Inventory
        </Link>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back to Property Details
        </button>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900 mb-6">Edit Property</h1>
          <PropertyForm
            propertyId={property.id}
            initialData={{
              title: property.title,
              category: property.category,
              subcategory: property.subcategory || "",
              description: property.description || "",
              status: property.status,
              ownershipType: property.ownershipType || "Freehold",
              source: property.source || "Direct Owner",
              state: property.state || "Madhya Pradesh",
              district: property.district || "Bhopal",
              city: property.city || "Bhopal",
              locality: property.locality || "",
              address: property.address || "",
              pinCode: property.pinCode || "",
              askingPrice: property.askingPrice !== null ? String(property.askingPrice) : "",
              expectedPrice: property.expectedPrice !== null ? String(property.expectedPrice) : "",
              monthlyRent: property.monthlyRent !== null ? String(property.monthlyRent) : "",
              brokeragePct: property.brokeragePct !== null ? String(property.brokeragePct) : "",
              negotiable: property.negotiable,
              totalLandArea: property.totalLandArea !== null ? String(property.totalLandArea) : "",
              landAreaUnit: property.landAreaUnit || "acres",
              builtUpArea: property.builtUpArea !== null ? String(property.builtUpArea) : "",
              roadWidth: property.roadWidth !== null ? String(property.roadWidth) : "",
              powerAvailable: property.powerAvailable,
              waterAvailable: property.waterAvailable,
              isVerified: property.isVerified,
              landUse: property.landUse || "",
              ownerName: property.ownerName || "",
              ownerPhone: property.ownerPhone || "",
              brokerId: property.brokerId || "",
              lat: property.lat,
              lng: property.lng,
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <Link href="/properties" className="text-xs font-medium text-slate-500 hover:text-slate-800">
            ← Back to Inventory
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                CATEGORY_BADGE_CLASSES[property.category] ||
                "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {property.category}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                STATUS_COLORS[property.status] || "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {property.status}
            </span>
            {property.isVerified && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                ✓ Title Verified
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{property.title}</h1>
          <p className="text-sm text-slate-600">
            {property.address || `${property.locality || ""}, ${property.city || "Bhopal"}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={property.status}
            onChange={(e) => updateStatus(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            {PROPERTY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={deleteProperty}
            className="px-4 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Price & Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 uppercase font-semibold">Asking Price</div>
          <div className="text-xl font-bold text-[#0f4c81] mt-1">
            {formatINRCompact(property.askingPrice)}
          </div>
          <div className="text-[11px] text-slate-500">{formatINR(property.askingPrice)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 uppercase font-semibold">Land Area</div>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {property.totalLandArea
              ? `${property.totalLandArea} ${property.landAreaUnit || "acres"}`
              : "N/A"}
          </div>
          {property.builtUpArea ? (
            <div className="text-[11px] text-slate-500">
              Built-up: {property.builtUpArea.toLocaleString("en-IN")} sq ft
            </div>
          ) : null}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 uppercase font-semibold">Ownership</div>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {property.ownershipType || "Freehold"}
          </div>
          <div className="text-[11px] text-slate-500">
            {property.negotiable ? "Negotiable" : "Firm price"}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 uppercase font-semibold">Infrastructure</div>
          <div className="text-sm font-semibold text-slate-900 mt-2 space-y-0.5">
            <div>{property.roadWidth ? `${property.roadWidth} ft road` : "Road access"}</div>
            <div className="text-xs text-slate-600">
              Power: {property.powerAvailable ? "Yes" : "No"} • Water:{" "}
              {property.waterAvailable ? "Yes" : "No"}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {property.description && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-base font-semibold text-slate-900 mb-2">Property Summary</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{property.description}</p>
            </div>
          )}

          {/* Location Map */}
          {property.lat !== null && property.lng !== null && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Location Map</h2>
                <span className="text-xs text-slate-500 font-mono">
                  {property.lat.toFixed(4)}, {property.lng.toFixed(4)}
                </span>
              </div>
              <MapComponent properties={[property]} heightClass="h-[320px]" />
            </div>
          )}

          {/* Matching Buyers */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              Smart Matching Buyers ({matchingBuyers.length})
            </h2>
            {matchingBuyers.length === 0 ? (
              <p className="text-sm text-slate-500">No active buyers match this property yet.</p>
            ) : (
              <div className="space-y-3">
                {matchingBuyers.map((mb) => (
                  <div
                    key={mb.buyerId}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <Link
                        href={`/buyers/${mb.buyerId}`}
                        className="text-sm font-bold text-slate-900 hover:text-[#0f4c81]"
                      >
                        {mb.name}
                      </Link>
                      {mb.company && <span className="text-xs text-slate-500 ml-2">{mb.company}</span>}
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {mb.categoryMatch && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-medium">
                            Category ✓
                          </span>
                        )}
                        {mb.budgetMatch && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-medium">
                            Budget ✓
                          </span>
                        )}
                        {mb.areaMatch && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                            Area ✓
                          </span>
                        )}
                        {mb.locationMatch && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-100 text-purple-700 font-medium">
                            Location ✓
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-emerald-700">
                        {mb.matchPercentage}% match
                      </span>
                      <button
                        type="button"
                        onClick={() => createDealWithBuyer(mb.buyerId)}
                        className="px-3 py-1.5 rounded-lg bg-[#0f4c81] hover:bg-[#0a365c] text-white text-xs font-semibold"
                      >
                        Create Deal
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Contacts & Deals */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Contacts</h2>
            <div className="space-y-2 text-sm">
              <div className="text-xs font-semibold uppercase text-slate-500">Property Owner</div>
              <div className="font-semibold text-slate-900">{property.ownerName || "Not listed"}</div>
              {property.ownerPhone && <div className="text-slate-600">{property.ownerPhone}</div>}
            </div>
            {property.broker && (
              <div className="pt-3 border-t border-slate-100 space-y-1 text-sm">
                <div className="text-xs font-semibold uppercase text-slate-500">Listing Broker</div>
                <div className="font-semibold text-slate-900">{property.broker.name}</div>
                {property.broker.company && (
                  <div className="text-xs text-slate-600">{property.broker.company}</div>
                )}
                {property.broker.phone && (
                  <div className="text-xs text-slate-600">{property.broker.phone}</div>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Linked Deals</h2>
              <Link href="/deals" className="text-xs font-semibold text-[#0f4c81] hover:underline">
                Pipeline →
              </Link>
            </div>
            {property.deals.length === 0 ? (
              <p className="text-xs text-slate-500">No deals created for this property yet.</p>
            ) : (
              property.deals.map((d) => (
                <div key={d.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-slate-900">
                    <span>{d.buyer.name}</span>
                    <span className="text-[#0f4c81]">{formatINRCompact(d.value)}</span>
                  </div>
                  <div className="text-slate-500">Stage: {d.stage}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
