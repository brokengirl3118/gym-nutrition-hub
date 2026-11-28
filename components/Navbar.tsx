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
    <nav className="sticky top-0 z-50 border-b border-pink-100 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        {/* Logo */}
        <Link href="/" className="order-1 flex shrink-0 items-center gap-2">
          <CatLogo size={38} />
          <span className="bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-base font-black tracking-tight text-transparent sm:text-lg">
            YUMMY TUMMY
          </span>
        </Link>

        {/* Right Controls (Bell + Sign Out) */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 xl:order-3">
          <NotificationBell />
          <button
            onClick={signOut}
            title={user ? "Sign Out" : "Exit Guest"}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* Full-Name Wrapped Navigation Buttons (No Horizontal Scroll) */}
        <div className="order-3 flex w-full flex-wrap items-center justify-center gap-1.5 border-t border-pink-100 pt-2.5 xl:order-2 xl:w-auto xl:border-t-0 xl:pt-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition sm:py-2 ${
                  active
                    ? "bg-pink-50 text-pink-600 ring-1 ring-pink-200"
                    : "border border-slate-100 bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:text-slate-900 xl:border-transparent xl:bg-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>{item.name}</span>
                {item.showBadge && trackerCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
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