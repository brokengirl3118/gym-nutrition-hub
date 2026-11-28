"use client";

import { useState } from "react";
import { Flame, Activity, Target } from "lucide-react";

type Gender = "male" | "female";
type Goal = "cut" | "maintain" | "bulk";

const ACTIVITY_LEVELS = [
  { label: "Sedentary (Desk job, little exercise)", factor: 1.2 },
  { label: "Lightly Active (Gym 1–3 days/week)", factor: 1.375 },
  { label: "Moderately Active (Gym 3–5 days/week)", factor: 1.55 },
  { label: "Very Active (Hard training 6–7 days/week)", factor: 1.725 },
  { label: "Athlete (2x/day training or physical job)", factor: 1.9 },
];

export default function CalculatorPage() {
  const [gender, setGender] = useState<Gender>("male");
  const [age, setAge] = useState<number>(22);
  const [weight, setWeight] = useState<number>(70); // kg
  const [height, setHeight] = useState<number>(175); // cm
  const [activity, setActivity] = useState<number>(1.55);
  const [goal, setGoal] = useState<Goal>("bulk");

  // Mifflin-St Jeor BMR formula
  const bmr = Math.round(
    10 * weight + 6.25 * height - 5 * age + (gender === "male" ? 5 : -161)
  );
  const tdee = Math.round(bmr * activity);

  const calorieAdjustment = goal === "cut" ? -400 : goal === "bulk" ? 300 : 0;
  const targetCalories = Math.max(1200, tdee + calorieAdjustment);

  // Protein multiplier (g per kg of body weight)
  const proteinPerKg = goal === "cut" ? 2.1 : goal === "bulk" ? 1.8 : 1.6;
  const proteinGrams = Math.round(weight * proteinPerKg);
  const fatGrams = Math.round((targetCalories * 0.25) / 9);
  const carbGrams = Math.max(
    0,
    Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4)
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-white md:text-3xl">
        Gym BMR, TDEE & Protein Calculator
      </h1>
      <p className="mt-1 text-sm text-zinc-400">
        Calculate your exact daily calories and macros based on your body stats and training frequency.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: User Inputs */}
        <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 lg:col-span-6">
          {/* Gender */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Gender
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["male", "female"] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={`rounded-xl py-2.5 text-sm font-semibold capitalize transition ${
                    gender === g
                      ? "bg-emerald-500 text-zinc-950"
                      : "bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Age, Weight, Height */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400">Age (yrs)</label>
              <input
                type="number"
                min={14}
                max={90}
                value={age}
                onChange={(e) => setAge(Math.max(14, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Weight (kg)</label>
              <input
                type="number"
                min={30}
                max={250}
                value={weight}
                onChange={(e) => setWeight(Math.max(30, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Height (cm)</label>
              <input
                type="number"
                min={120}
                max={240}
                value={height}
                onChange={(e) => setHeight(Math.max(120, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Activity Level
            </label>
            <select
              value={activity}
              onChange={(e) => setActivity(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              {ACTIVITY_LEVELS.map((lvl) => (
                <option key={lvl.factor} value={lvl.factor}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          {/* Goal */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Fitness Goal
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "cut", label: "Fat Loss" },
                  { id: "maintain", label: "Maintain" },
                  { id: "bulk", label: "Muscle Gain" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setGoal(item.id)}
                  className={`rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm ${
                    goal === item.id
                      ? "bg-emerald-500 text-zinc-950"
                      : "bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="space-y-4 lg:col-span-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Flame className="h-4 w-4 text-amber-400" /> BMR (Resting)
              </span>
              <p className="mt-2 text-2xl font-bold text-white">{bmr} kcal</p>
              <p className="mt-1 text-xs text-zinc-500">Calories burned at rest</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Activity className="h-4 w-4 text-emerald-400" /> TDEE (Maintenance)
              </span>
              <p className="mt-2 text-2xl font-bold text-white">{tdee} kcal</p>
              <p className="mt-1 text-xs text-zinc-500">Daily burn with activity</p>
            </div>
          </div>

          {/* Target Daily Intake */}
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Target className="h-4 w-4" /> Your Daily Goal Target
            </span>
            <p className="mt-2 text-4xl font-extrabold text-white">
              {targetCalories}{" "}
              <span className="text-base font-normal text-zinc-300">kcal / day</span>
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-zinc-950/90 p-3.5 text-center">
                <p className="text-xs text-zinc-400">Protein</p>
                <p className="mt-1 text-xl font-bold text-emerald-400">
                  {proteinGrams}g
                </p>
                <p className="text-[11px] text-zinc-500">{proteinPerKg}g / kg</p>
              </div>
              <div className="rounded-xl bg-zinc-950/90 p-3.5 text-center">
                <p className="text-xs text-zinc-400">Carbs</p>
                <p className="mt-1 text-xl font-bold text-white">{carbGrams}g</p>
                <p className="text-[11px] text-zinc-500">Workout fuel</p>
              </div>
              <div className="rounded-xl bg-zinc-950/90 p-3.5 text-center">
                <p className="text-xs text-zinc-400">Healthy Fats</p>
                <p className="mt-1 text-xl font-bold text-white">{fatGrams}g</p>
                <p className="text-[11px] text-zinc-500">25% calories</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}