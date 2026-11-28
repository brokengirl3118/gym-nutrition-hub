"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UtensilsCrossed,
  Apple,
  Scale,
  ClipboardList,
  Calculator,
  Pill,
  Info,
  LogOut,
} from "lucide-react";
import { getLoggedFoods } from "@/lib/mealTracker";
import { useUser } from "./UserProvider";
import CatLogo from "./CatLogo";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const pathname = usePathname();
  const { user, signOut } = useUser();
  const [trackerCount, setTrackerCount] = useState(0);

  useEffect(() => {
    const updateCount = () => setTrackerCount(getLoggedFoods().length);
    updateCount();
    window.addEventListener("meal-tracker-updated", updateCount);
    return () => window.removeEventListener("meal-tracker-updated", updateCount);
  }, []);

  const navItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Daily Diet", href: "/daily-diet", icon: UtensilsCrossed },
    { name: "Foods", href: "/foods", icon: Apple },
    { name: "Compare", href: "/compare", icon: Scale },
    { name: "Tracker", href: "/tracker", icon: ClipboardList, showBadge: true },
    { name: "Calc", href: "/calculator", icon: Calculator },
    { name: "Vitamins", href: "/vitamins", icon: Pill },
    { name: "About", href: "/about", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-pink-100 bg-white/90 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <CatLogo size={40} />
          <span className="hidden bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-lg font-black tracking-tight text-transparent sm:inline">
            YUMMY TUMMY
          </span>
        </Link>

        {/* Scrollable Nav Links */}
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
                    ? "bg-pink-50 text-pink-600 ring-1 ring-pink-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden xl:inline">{item.name}</span>
                {item.showBadge && trackerCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
                    {trackerCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Fixed Right Controls (Outside overflow-x-auto so Bell Dropdown Opens Freely) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <NotificationBell />
          <button
            onClick={signOut}
            title={user ? "Sign Out" : "Exit Guest"}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}