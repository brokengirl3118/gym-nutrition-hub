"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Search,
  ClipboardList,
  Calculator,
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
    { name: "Search", href: "/search", icon: Search },
    { name: "Tracker", href: "/tracker", icon: ClipboardList, showBadge: true },
    { name: "Calculator", href: "/calculator", icon: Calculator },
    { name: "About", href: "/about", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-emerald-400"
        >
          <Dumbbell className="h-6 w-6" />
          <span className="hidden xs:inline sm:inline">NutriWorld Gym</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition sm:px-3 ${
                  active
                    ? "bg-emerald-500 text-zinc-950"
                    : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{item.name}</span>
                {item.showBadge && trackerCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      active
                        ? "bg-zinc-950 text-emerald-400"
                        : "bg-emerald-500 text-zinc-950"
                    }`}
                  >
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