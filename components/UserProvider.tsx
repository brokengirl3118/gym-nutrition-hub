"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { syncMealTrackerUser } from "@/lib/mealTracker";
import { pushNotification } from "@/lib/notifications";
import CatLogo from "./CatLogo";
import { Loader2, LogIn, UserRound } from "lucide-react";

export interface UserProfile {
  gender: "male" | "female";
  age: number;
  height?: number;
  weight?: number;
}

interface UserContextType {
  user: any;
  isGuest: boolean;
  profile: UserProfile | null;
  signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextType>({
  user: null,
  isGuest: false,
  profile: null,
  signOut: async () => {},
});

export const useUser = () => useContext(UserContext);

export default function UserProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<"loading" | "login" | "onboarding" | "ready">("loading");
  const [user, setUser] = useState<any>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Onboarding form states
  const [gender, setGender] = useState<"male" | "female">("female");
  const [age, setAge] = useState<string>("18");
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      if (!supabase) {
        setStep("login");
        return;
      }

      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user || null;

      if (sessionUser) {
        setUser(sessionUser);
        setIsGuest(false);
        await syncMealTrackerUser(sessionUser.id);

        // Reload saved profile from Supabase
        const { data: savedProfile } = await supabase
          .from("user_profiles")
          .select("*")
          .eq("user_id", sessionUser.id)
          .single();

        if (savedProfile) {
          setProfile({
            gender: savedProfile.gender,
            age: savedProfile.age,
            height: savedProfile.height || undefined,
            weight: savedProfile.weight || undefined,
          });
          pushNotification(
            "Signed In",
            `Welcome back! Your cloud progress is synced.`,
            "profile"
          );
          setStep("ready");
        } else {
          setStep("onboarding");
        }
      } else {
        setStep("login");
      }
    };

    initAuth();
  }, []);

  const handleGoogleLogin = async () => {
    if (!supabase) {
      alert("Supabase environment variables are not configured yet.");
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  };

  const handleGuestContinue = async () => {
    setUser(null);
    setIsGuest(true);
    await syncMealTrackerUser(null);
    setStep("onboarding");
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = Math.max(10, Number(age) || 18);
    const newProfile: UserProfile = {
      gender,
      age: parsedAge,
      height: height ? Number(height) : undefined,
      weight: weight ? Number(weight) : undefined,
    };

    setSaving(true);
    if (user && !isGuest && supabase) {
      await supabase.from("user_profiles").upsert({
        user_id: user.id,
        gender: newProfile.gender,
        age: newProfile.age,
        height: newProfile.height ?? null,
        weight: newProfile.weight ?? null,
      });
    }
    setProfile(newProfile);
    setSaving(false);

    pushNotification(
      "Profile Saved",
      `${newProfile.gender.toUpperCase()}, Age ${newProfile.age}${
        isGuest ? " (Guest session)" : " — synced with Google"
      }`,
      "profile"
    );

    setStep("ready");
  };

  const signOut = async () => {
    if (supabase && user) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsGuest(false);
    setProfile(null);
    await syncMealTrackerUser(null);
    setStep("login");
  };

  // 1. Page Load Spinner
  if (step === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-rose-50/40">
        <CatLogo size={68} />
        <p className="text-lg font-extrabold text-pink-600">YUMMY TUMMY</p>
        <Loader2 className="h-5 w-5 animate-spin text-pink-500" />
      </div>
    );
  }

  // 2. Login Screen
  if (step === "login") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-pink-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex justify-center">
            <CatLogo size={84} />
          </div>
          <h1 className="mt-4 bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-3xl font-black tracking-tight text-transparent">
            YUMMY TUMMY
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Track calories, proteins & vitamins across all world foods.
          </p>

          <div className="mt-8 space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
            >
              <LogIn className="h-4 w-4" />
              Login with Google (Save Progress)
            </button>

            <button
              onClick={handleGuestContinue}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <UserRound className="h-4 w-4" />
              Continue Without Login (Guest)
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Google login syncs your profile & meals to the cloud. Guest mode does not save progress.
          </p>
        </div>
      </div>
    );
  }

  // 3. Profile Onboarding Screen
  if (step === "onboarding") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <form
          onSubmit={handleOnboardingSubmit}
          className="w-full max-w-md rounded-3xl border border-pink-200 bg-white p-8 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <CatLogo size={52} />
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Tell us about you
              </h2>
              <p className="text-xs text-slate-500">
                {isGuest ? "Guest Mode (not saved)" : "Saved to your Google account"}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Gender *
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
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

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Age (years) *
              </label>
              <input
                type="number"
                required
                min={10}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-pink-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Height (cm) <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={250}
                  placeholder="Optional"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-pink-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Weight (kg) <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={250}
                  placeholder="Optional"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-pink-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
          >
            {saving ? "Saving..." : "Continue to YUMMY TUMMY →"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <UserContext.Provider value={{ user, isGuest, profile, signOut }}>
      {children}
    </UserContext.Provider>
  );
}