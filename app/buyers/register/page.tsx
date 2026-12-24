"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import BuyerForm from "../../components/BuyerForm";

export default function RegisterBuyerPage() {
  const router = useRouter();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <Link href="/buyers" className="text-xs font-medium text-slate-500 hover:text-slate-800">
          ← Back to Buyers
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Register New Buyer</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Add buyer requirements to automatically score and surface matching Bhopal properties
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <BuyerForm onSuccess={(id) => router.push(`/buyers/${id}`)} />
      </div>
    </div>
  );
}
