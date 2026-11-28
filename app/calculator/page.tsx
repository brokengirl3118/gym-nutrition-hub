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
  const [gender, setGender] = useState<Gender>("female");
  const [age, setAge] = useState<number>(18);
  const [weight, setWeight] = useState<number>(54);
  const [height, setHeight] = useState<number>(0);
  const [activity, setActivity] = useState<number>(1.55);
  const [goal, setGoal] = useState<Goal>("maintain");

  // Mifflin-St Jeor BMR formula
  const bmr = Math.max(
    0,
    Math.round(
      10 * weight + 6.25 * height - 5 * age + (gender === "male" ? 5 : -161)
    )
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
      <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
        BMR, TDEE & Protein Calculator
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Calculate your daily calories and macros based on your body stats and training frequency.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: User Inputs */}
        <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
          {/* Gender */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Gender
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["female", "male"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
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

          {/* Age, Weight, Height */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Age (yrs)
              </label>
              <input
                type="number"
                min={10}
                max={90}
                value={age}
                onChange={(e) => setAge(Math.max(10, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Weight (kg)
              </label>
              <input
                type="number"
                min={20}
                max={250}
                value={weight}
                onChange={(e) => setWeight(Math.max(0, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Height (cm)
              </label>
              <input
                type="number"
                min={0}
                max={240}
                value={height}
                onChange={(e) => setHeight(Math.max(0, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Activity Level
            </label>
            <select
              value={activity}
              onChange={(e) => setActivity(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-medium text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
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
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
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
                  type="button"
                  onClick={() => setGoal(item.id)}
                  className={`rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                    goal === item.id
                      ? "bg-pink-500 text-white shadow-sm"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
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
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Flame className="h-4 w-4 text-amber-500" /> BMR (Resting)
              </span>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {bmr} kcal
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Calories burned at rest
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Activity className="h-4 w-4 text-emerald-500" /> TDEE (Maintenance)
              </span>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {tdee} kcal
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Daily burn with activity
              </p>
            </div>
          </div>

          {/* Target Daily Intake */}
          <div className="rounded-3xl border border-pink-200 bg-gradient-to-br from-pink-50 to-rose-50 p-6 shadow-sm">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-pink-600">
              <Target className="h-4 w-4" /> Your Daily Goal Target
            </span>
            <p className="mt-2 text-4xl font-black text-slate-900">
              {targetCalories}{" "}
              <span className="text-base font-medium text-slate-600">
                kcal / day
              </span>
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-pink-100 bg-white p-3.5 text-center shadow-sm">
                <p className="text-xs font-medium text-slate-500">Protein</p>
                <p className="mt-1 text-xl font-extrabold text-pink-600">
                  {proteinGrams}g
                </p>
                <p className="text-[11px] text-slate-400">
                  {proteinPerKg}g / kg
                </p>
              </div>
              <div className="rounded-2xl border border-pink-100 bg-white p-3.5 text-center shadow-sm">
                <p className="text-xs font-medium text-slate-500">Carbs</p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {carbGrams}g
                </p>
                <p className="text-[11px] text-slate-400">Workout fuel</p>
              </div>
              <div className="rounded-2xl border border-pink-100 bg-white p-3.5 text-center shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Healthy Fats
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {fatGrams}g
                </p>
                <p className="text-[11px] text-slate-400">25% calories</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}