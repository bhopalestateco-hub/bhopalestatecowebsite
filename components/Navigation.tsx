"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/properties", label: "Inventory" },
  { href: "/map", label: "Map" },
  { href: "/buyers", label: "Buyers" },
  { href: "/requirements", label: "Requirements" },
  { href: "/brokers", label: "Brokers" },
  { href: "/deals", label: "Deals" },
  { href: "/meetings", label: "Meetings" },
  { href: "/analytics", label: "Analytics" },
  { href: "/add", label: "Add Property" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 p-4 bg-white border-b border-slate-200 shadow-xs">
      {navItems.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              active
                ? "bg-blue-100 text-blue-800"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
