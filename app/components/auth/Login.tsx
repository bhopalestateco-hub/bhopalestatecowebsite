"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("admin@bhopalestateco.in");
  const [password, setPassword] = useState("bhopal2026");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!email.trim() || !password.trim()) {
        setError("Please enter both email and password.");
        return;
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "bec_user",
          JSON.stringify({
            name: email.split("@")[0].replace(/[._]/g, " "),
            email: email.trim(),
            role: "Managing Director",
            loggedInAt: new Date().toISOString(),
          })
        );
      }
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b192c] via-[#0f2947] to-[#0b192c] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-[#0b192c] px-8 py-6 text-center border-b border-[#c9973e]/40">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#c9973e] text-[#0b192c] flex items-center justify-center font-bold text-lg shadow mb-3">
            BE
          </div>
          <h1 className="text-xl font-bold text-white tracking-wide">BHOPAL ESTATE CO</h1>
          <p className="text-xs text-slate-300 mt-1">Commercial Real Estate Intelligence</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Sign in to Workspace</h2>
            <p className="text-xs text-slate-500 mt-0.5">Access inventory, buyers, maps & pipeline</p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Enter Platform"}
          </button>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Demo credentials pre-filled</span>
            <Link href="/" className="text-[#0f4c81] font-medium hover:underline">
              Skip to Dashboard →
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
