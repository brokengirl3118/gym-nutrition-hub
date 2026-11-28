"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Loader2, Utensils, Plus, Check } from "lucide-react";
import { addLoggedFood } from "@/lib/mealTracker";

interface FoodItem {
  id: string;
  source: string;
  name: string;
  brand: string;
  image: string | null;
  per100g: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    vitaminA: number;
    vitaminC: number;
    vitaminD: number;
    vitaminB12: number;
    calcium: number;
    iron: number;
    zinc: number;
    magnesium: number;
  };
}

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

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState<number>(100);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addedMsg, setAddedMsg] = useState(false);

  const runSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/foods?q=${encodeURIComponent(searchTerm)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setFoods(data.foods || []);
      if (data.foods?.length > 0) {
        setSelected(data.foods[0]);
      }
    } catch {
      setError("Could not load food data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      runSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleAddToTracker = () => {
    if (!selected || grams <= 0) return;
    const factor = grams / 100;
    addLoggedFood({
      name: selected.name,
      grams,
      nutrients: {
        calories: selected.per100g.calories * factor,
        protein: selected.per100g.protein * factor,
        carbs: selected.per100g.carbs * factor,
        fat: selected.per100g.fat * factor,
        fiber: selected.per100g.fiber * factor,
        vitaminA: selected.per100g.vitaminA * factor,
        vitaminC: selected.per100g.vitaminC * factor,
        vitaminD: selected.per100g.vitaminD * factor,
        vitaminB12: selected.per100g.vitaminB12 * factor,
        calcium: selected.per100g.calcium * factor,
        iron: selected.per100g.iron * factor,
        zinc: selected.per100g.zinc * factor,
        magnesium: selected.per100g.magnesium * factor,
      },
    });
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 1800);
  };

  const scale = (val: number) => ((val / 100) * grams).toFixed(1);
  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((((val / 100) * grams) / target) * 100));

  const targets = RDA[gender];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-white md:text-3xl">
        Search All World Foods
      </h1>
      <p className="mt-1 text-sm text-zinc-400">
        Search any raw food, meal, or global brand (e.g., chicken breast, paneer, banana, oats, whey protein).
      </p>

      {/* Search Bar */}
      <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type any food name and press Enter..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-11 pr-4 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: Search Results List */}
        <div className="space-y-3 lg:col-span-5">
          {foods.length === 0 && !loading && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
              Search a food above to see nutrition facts and images.
            </div>
          )}

          {foods.map((food) => {
            const isSelected = selected?.id === food.id;
            return (
              <button
                key={food.id}
                onClick={() => setSelected(food)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
                }`}
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800">
                  {food.image ? (
                    <img
                      src={food.image}
                      alt={food.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Utensils className="h-5 w-5 text-zinc-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {food.name}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {food.brand} • {food.source}
                  </p>
                  <p className="mt-1 text-xs text-emerald-400">
                    {food.per100g.calories.toFixed(0)} kcal •{" "}
                    {food.per100g.protein.toFixed(1)}g protein (per 100g)
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Quantity & Vitamin Calculator */}
        <div className="lg:col-span-7">
          {selected ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                    {selected.source}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-white">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-zinc-400">{selected.brand}</p>
                </div>

                {/* Gender Toggle for % Daily Value */}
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
              </div>

              {/* Quantity Input */}
              <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Quantity Eaten (Grams)
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={grams}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value)))}
                    className="w-28 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
                  />
                  {[50, 100, 150, 200, 250].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setGrams(preset)}
                      className={`rounded-lg px-3 py-2 text-xs font-medium ${
                        grams === preset
                          ? "bg-emerald-500 text-zinc-950"
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                      }`}
                    >
                      {preset}g
                    </button>
                  ))}
                </div>
              </div>

              {/* Add to Daily Tracker Button */}
              <button
                onClick={handleAddToTracker}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                {addedMsg ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added {grams}g to Daily Tracker!
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add {grams}g to Daily Tracker
                  </>
                )}
              </button>

              {/* Macros Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { label: "Calories", val: scale(selected.per100g.calories), unit: "kcal" },
                  { label: "Protein", val: scale(selected.per100g.protein), unit: "g" },
                  { label: "Carbs", val: scale(selected.per100g.carbs), unit: "g" },
                  { label: "Fat", val: scale(selected.per100g.fat), unit: "g" },
                  { label: "Fiber", val: scale(selected.per100g.fiber), unit: "g" },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl bg-zinc-950 p-3 text-center">
                    <p className="text-xs text-zinc-400">{m.label}</p>
                    <p className="mt-1 text-lg font-bold text-white">
                      {m.val}
                      <span className="ml-0.5 text-xs font-normal text-zinc-400">
                        {m.unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              {/* Vitamins & Minerals */}
              <h3 className="mt-6 text-sm font-semibold text-white">
                Vitamins & Minerals (for {grams}g)
              </h3>
              <div className="mt-3 space-y-3">
                {[
                  { name: "Vitamin A", val: selected.per100g.vitaminA, unit: "mcg", rda: targets.vitaminA },
                  { name: "Vitamin C", val: selected.per100g.vitaminC, unit: "mg", rda: targets.vitaminC },
                  { name: "Vitamin D", val: selected.per100g.vitaminD, unit: "mcg", rda: targets.vitaminD },
                  { name: "Vitamin B12", val: selected.per100g.vitaminB12, unit: "mcg", rda: targets.vitaminB12 },
                  { name: "Calcium", val: selected.per100g.calcium, unit: "mg", rda: targets.calcium },
                  { name: "Iron", val: selected.per100g.iron, unit: "mg", rda: targets.iron },
                  { name: "Zinc", val: selected.per100g.zinc, unit: "mg", rda: targets.zinc },
                  { name: "Magnesium", val: selected.per100g.magnesium, unit: "mg", rda: targets.magnesium },
                ].map((v) => {
                  const percent = pct(v.val, v.rda);
                  return (
                    <div key={v.name}>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">{v.name}</span>
                        <span className="text-zinc-400">
                          {scale(v.val)} {v.unit} ({percent}% DV)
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
            </div>
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-500">
              Select a food item from the left to open the live Quantity & Vitamin Calculator.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-400">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}