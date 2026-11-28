"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UtensilsCrossed,
  Globe,
  Search,
  Scale,
  ClipboardList,
  Calculator,
  Pill,
  Info,
  Dumbbell,
} from "lucide-react";
import { getLoggedFoods } from "@/lib/mealTracker";

export default function Navbar() {
  const pathname = usePathname();
  const [trackerCount, setTrackerCount] = useState(0);

  useEffect(() => {
    const updateCount = () => setTrackerCount(getLoggedFoods().length);
    updateCount();
    window.addEventListener("meal-tracker-updated", updateCount);
    window.addEventListener("storage", updateCount);
    return () => {
      window.removeEventListener("meal-tracker-updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  const navItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Daily Diet", href: "/daily-diet", icon: UtensilsCrossed },
    { name: "World", href: "/world-foods", icon: Globe },
    { name: "Search", href: "/search", icon: Search },
    { name: "Compare", href: "/compare", icon: Scale },
    { name: "Tracker", href: "/tracker", icon: ClipboardList, showBadge: true },
    { name: "Calc", href: "/calculator", icon: Calculator },
    { name: "Vitamins", href: "/vitamins", icon: Pill },
    { name: "About", href: "/about", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-3 sm:px-5">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 text-white shadow-sm">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="hidden bg-gradient-to-r from-emerald-600 to-sky-600 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:inline">
            NutriWorld
          </span>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.name}
                className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:px-3 ${
                  active
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden xl:inline">{item.name}</span>
                {item.showBadge && trackerCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                    {trackerCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}