"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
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
    { name: "World", href: "/world-foods", icon: Globe },
    { name: "Search", href: "/search", icon: Search },
    { name: "Compare", href: "/compare", icon: Scale },
    { name: "Tracker", href: "/tracker", icon: ClipboardList, showBadge: true },
    { name: "Calc", href: "/calculator", icon: Calculator },
    { name: "Vitamins", href: "/vitamins", icon: Pill },
    { name: "About", href: "/about", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-emerald-500/40 bg-black/80 shadow-[0_0_20px_rgba(16,185,129,0.18)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-3 sm:px-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-extrabold tracking-tight text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)] sm:text-lg"
        >
          <Dumbbell className="h-6 w-6" />
          <span className="hidden sm:inline">NutriWorld</span>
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
                className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "border border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.4)]"
                    : "border border-transparent text-zinc-300 hover:border-emerald-500/30 hover:bg-emerald-950/50 hover:text-emerald-300"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">{item.name}</span>
                {item.showBadge && trackerCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-extrabold text-black">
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