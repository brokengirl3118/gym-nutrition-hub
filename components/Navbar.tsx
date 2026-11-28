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
    <nav className="sticky top-0 z-50 border-b border-cyan-500/25 bg-[#05070a]/85 backdrop-blur-xl">
      {/* Top 2px Multi-Color Accent Strip */}
      <div className="h-[2px] w-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-500" />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-3 sm:px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center border border-cyan-400/50 bg-gradient-to-br from-emerald-500/20 to-violet-500/20 text-cyan-300">
            <Dumbbell className="h-4 w-4" />
          </div>
          <span className="hidden bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-lg font-black uppercase tracking-wider text-transparent sm:inline">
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
                className={`relative flex items-center gap-1.5 border px-2.5 py-2 text-xs font-bold uppercase tracking-wider transition sm:px-3 ${
                  active
                    ? "border-cyan-400/80 bg-gradient-to-r from-emerald-500/15 via-cyan-500/15 to-violet-500/15 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                    : "border-transparent text-zinc-400 hover:border-zinc-700 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">{item.name}</span>
                {item.showBadge && trackerCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center bg-gradient-to-r from-emerald-400 to-cyan-400 px-1 text-[10px] font-black text-black">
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