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
  Settings,
  X,
  Check,
  LogOut,
} from "lucide-react";
import { getLoggedFoods } from "@/lib/mealTracker";
import { useUser } from "./UserProvider";
import CatLogo from "./CatLogo";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isGuest, profile, updateProfile, signOut } = useUser();
  const [trackerCount, setTrackerCount] = useState(0);

  // Settings Modal States
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gender, setGender] = useState<"male" | "female">("female");
  const [age, setAge] = useState<string>("18");
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    const updateCount = () => setTrackerCount(getLoggedFoods().length);
    updateCount();
    window.addEventListener("meal-tracker-updated", updateCount);
    return () => window.removeEventListener("meal-tracker-updated", updateCount);
  }, []);

  const openSettings = () => {
    setGender(profile?.gender || "female");
    setAge(String(profile?.age || 18));
    setHeight(profile?.height ? String(profile.height) : "");
    setWeight(profile?.weight ? String(profile.weight) : "");
    setSavedMsg(false);
    setSettingsOpen(true);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      gender,
      age: Math.max(10, Number(age) || 18),
      height: height ? Number(height) : undefined,
      weight: weight ? Number(weight) : undefined,
    });
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 1800);
  };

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
    <>
      <nav className="sticky top-0 z-50 border-b border-pink-200/70 bg-pink-100/85 shadow-[0_10px_30px_-6px_rgba(236,72,153,0.3)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Logo */}
          <Link href="/" className="order-1 flex shrink-0 items-center gap-2">
            <CatLogo size={38} />
            <span className="bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-base font-black tracking-tight text-transparent sm:text-lg">
              YUMMY TUMMY
            </span>
          </Link>

          {/* Right Controls (Notification Bell + Settings Gear) */}
          <div className="order-2 flex shrink-0 items-center gap-1.5 xl:order-3">
            <div className="rounded-xl bg-white/80">
              <NotificationBell />
            </div>
            <button
              type="button"
              onClick={openSettings}
              title="Settings"
              className="flex items-center justify-center rounded-xl border border-pink-200 bg-white/80 p-2 text-pink-700 shadow-sm transition hover:bg-pink-50 hover:text-pink-800"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>

          {/* Full-Name Wrapped Navigation Buttons */}
          <div className="order-3 flex w-full flex-wrap items-center justify-center gap-1.5 border-t border-pink-200/70 pt-2.5 xl:order-2 xl:w-auto xl:border-t-0 xl:pt-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition sm:py-2 ${
                    active
                      ? "bg-white text-pink-600 shadow-sm ring-1 ring-pink-300"
                      : "border border-pink-200/70 bg-white/50 text-slate-700 hover:bg-white/90 hover:text-pink-700 xl:border-transparent xl:bg-transparent"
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

        {/* Soft Blurred Bottom Border Accent */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-1 h-1.5 bg-gradient-to-r from-pink-300/60 via-rose-400/70 to-pink-300/60 blur-[3px]" />
      </nav>

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-pink-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <Settings className="h-5 w-5 text-pink-500" />
                  Settings
                </h2>
                <p className="text-xs text-slate-500">
                  {user?.email
                    ? `Signed in as ${user.email}`
                    : isGuest
                    ? "Guest Mode (not saved)"
                    : "Profile Settings"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Gender
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["female", "male"] as const).map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setGender(g)}
                      className={`rounded-xl py-2.5 text-sm font-bold capitalize transition ${
                        gender === g
                          ? "bg-pink-500 text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Age (yrs)</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Height (cm)</label>
                  <input
                    type="number"
                    min={0}
                    max={250}
                    placeholder="Optional"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Weight (kg)</label>
                  <input
                    type="number"
                    min={0}
                    max={250}
                    placeholder="Optional"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
              >
                {savedMsg ? (
                  <>
                    <Check className="h-4 w-4" /> Saved Successfully!
                  </>
                ) : saving ? (
                  "Saving..."
                ) : (
                  "Save Changes"
                )}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={async () => {
                  setSettingsOpen(false);
                  await signOut();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                {user ? "Sign Out" : "Exit Guest Mode"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}