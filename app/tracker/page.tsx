"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, Plus, RotateCcw } from "lucide-react";
import {
  LoggedFood,
  getLoggedFoods,
  removeLoggedFood,
  clearLoggedFoods,
} from "@/lib/mealTracker";

const RDA = {
  male: {
    vitaminA: 900,
    vitaminC: 90,
    vitaminD: 15,
    vitaminB12: 2.4,
    calcium: 1000,
    iron: 8,
    zinc: 11,
    magnesium: 400,
  },
  female: {
    vitaminA: 700,
    vitaminC: 75,
    vitaminD: 15,
    vitaminB12: 2.4,
    calcium: 1000,
    iron: 18,
    zinc: 8,
    magnesium: 310,
  },
};

export default function TrackerPage() {
  const [items, setItems] = useState<LoggedFood[]>([]);
  const [gender, setGender] = useState<"male" | "female">("male");

  useEffect(() => {
    setItems(getLoggedFoods());
  }, []);

  const handleRemove = (logId: string) => {
    setItems(removeLoggedFood(logId));
  };

  const handleClear = () => {
    clearLoggedFoods();
    setItems([]);
  };

  // Sum all logged nutrients
  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.nutrients.calories,
      protein: acc.protein + item.nutrients.protein,
      carbs: acc.carbs + item.nutrients.carbs,
      fat: acc.fat + item.nutrients.fat,
      fiber: acc.fiber + item.nutrients.fiber,
      vitaminA: acc.vitaminA + item.nutrients.vitaminA,
      vitaminC: acc.vitaminC + item.nutrients.vitaminC,
      vitaminD: acc.vitaminD + item.nutrients.vitaminD,
      vitaminB12: acc.vitaminB12 + item.nutrients.vitaminB12,
      calcium: acc.calcium + item.nutrients.calcium,
      iron: acc.iron + item.nutrients.iron,
      zinc: acc.zinc + item.nutrients.zinc,
      magnesium: acc.magnesium + item.nutrients.magnesium,
    }),
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      vitaminA: 0,
      vitaminC: 0,
      vitaminD: 0,
      vitaminB12: 0,
      calcium: 0,
      iron: 0,
      zinc: 0,
      magnesium: 0,
    }
  );

  const targets = RDA[gender];
  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((val / target) * 100));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Daily Meal Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Saved locally on your device. Add foods from Search to track your daily totals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-1 text-xs">
            <button
              onClick={() => setGender("male")}
              className={`rounded-md px-3 py-1.5 font-medium ${
                gender === "male"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400"
              }`}
            >
              Male %DV
            </button>
            <button
              onClick={() => setGender("female")}
              className={`rounded-md px-3 py-1.5 font-medium ${
                gender === "female"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400"
              }`}
            >
              Female %DV
            </button>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            Add Food
          </Link>
        </div>
      </div>

      {/* Total Daily Macros */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Total Calories", val: totals.calories.toFixed(0), unit: "kcal" },
          { label: "Total Protein", val: totals.protein.toFixed(1), unit: "g" },
          { label: "Total Carbs", val: totals.carbs.toFixed(1), unit: "g" },
          { label: "Total Fat", val: totals.fat.toFixed(1), unit: "g" },
          { label: "Total Fiber", val: totals.fiber.toFixed(1), unit: "g" },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 text-center"
          >
            <p className="text-xs text-zinc-400">{m.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {m.val}
              <span className="ml-1 text-xs font-normal text-emerald-400">
                {m.unit}
              </span>
            </p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: Logged Foods List */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              Logged Foods ({items.length})
            </h2>
            {items.length > 0 && (
              <button
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 hover:text-red-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Day
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-400">
              No foods logged yet. Go to{" "}
              <Link href="/search" className="text-emerald-400 underline">
                Search
              </Link>{" "}
              to add your first meal.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div
                  key={item.logId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {item.grams}g • {item.addedAt}
                    </p>
                    <p className="mt-1 text-xs text-emerald-400">
                      {item.nutrients.calories.toFixed(0)} kcal •{" "}
                      {item.nutrients.protein.toFixed(1)}g protein
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemove(item.logId)}
                    aria-label="Remove food"
                    className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Total Daily Vitamins & Minerals */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-white">
            Daily Vitamins & Minerals
          </h2>
          <div className="mt-4 space-y-3.5">
            {[
              { name: "Vitamin A", val: totals.vitaminA, unit: "mcg", rda: targets.vitaminA },
              { name: "Vitamin C", val: totals.vitaminC, unit: "mg", rda: targets.vitaminC },
              { name: "Vitamin D", val: totals.vitaminD, unit: "mcg", rda: targets.vitaminD },
              { name: "Vitamin B12", val: totals.vitaminB12, unit: "mcg", rda: targets.vitaminB12 },
              { name: "Calcium", val: totals.calcium, unit: "mg", rda: targets.calcium },
              { name: "Iron", val: totals.iron, unit: "mg", rda: targets.iron },
              { name: "Zinc", val: totals.zinc, unit: "mg", rda: targets.zinc },
              { name: "Magnesium", val: totals.magnesium, unit: "mg", rda: targets.magnesium },
            ].map((v) => {
              const percent = pct(v.val, v.rda);
              return (
                <div key={v.name}>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-300">{v.name}</span>
                    <span className="text-zinc-400">
                      {v.val.toFixed(1)} / {v.rda} {v.unit} ({percent}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}