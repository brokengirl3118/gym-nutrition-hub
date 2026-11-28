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

interface UnitOption {
  id: string;
  label: string;
  gramsPerUnit: number;
  presets: number[];
}

// Smart unit detector based on food name
function getSmartUnits(foodName: string): {
  units: UnitOption[];
  defaultUnitId: string;
  defaultAmount: number;
} {
  const name = foodName.toLowerCase();

  // 1. Liquids (ml, cup, glass, tbsp)
  if (
    /\b(milk|juice|water|shake|smoothie|oil|tea|coffee|soup|lassi|drink|soda|cola|buttermilk|broth|kefir|yogurt drink)\b/.test(
      name
    )
  ) {
    return {
      units: [
        { id: "ml", label: "ml", gramsPerUnit: 1, presets: [100, 200, 250, 500] },
        { id: "cup", label: "Cup (240 ml)", gramsPerUnit: 240, presets: [0.5, 1, 1.5, 2] },
        { id: "glass", label: "Glass (250 ml)", gramsPerUnit: 250, presets: [1, 2, 3] },
        { id: "tbsp", label: "Tbsp (15 ml)", gramsPerUnit: 15, presets: [1, 2, 3, 4] },
        { id: "g", label: "Grams", gramsPerUnit: 1, presets: [100, 200, 250] },
      ],
      defaultUnitId: "ml",
      defaultAmount: 250,
    };
  }

  // 2. Countable items (eggs, fruits, rotis, scoops, slices)
  const pieceMap: { pattern: RegExp; grams: number; label: string }[] = [
    { pattern: /\begg/, grams: 50, label: "Piece (~50g)" },
    { pattern: /\bbanana/, grams: 118, label: "Medium (~118g)" },
    { pattern: /\bapple/, grams: 182, label: "Medium (~182g)" },
    { pattern: /\borange/, grams: 131, label: "Medium (~131g)" },
    { pattern: /\b(roti|chapati|idli)/, grams: 40, label: "Piece (~40g)" },
    { pattern: /\b(paratha|dosa)/, grams: 85, label: "Piece (~85g)" },
    { pattern: /\b(bread|toast|slice)/, grams: 30, label: "Slice (~30g)" },
    { pattern: /\b(whey|protein powder|creatine)/, grams: 30, label: "Scoop (~30g)" },
  ];

  for (const item of pieceMap) {
    if (item.pattern.test(name)) {
      return {
        units: [
          { id: "piece", label: item.label, gramsPerUnit: item.grams, presets: [1, 2, 3, 4] },
          { id: "g", label: "Grams", gramsPerUnit: 1, presets: [50, 100, 150, 200] },
          { id: "cup", label: "Cup (~150g)", gramsPerUnit: 150, presets: [0.5, 1, 2] },
          { id: "oz", label: "Ounce (28g)", gramsPerUnit: 28.35, presets: [1, 2, 4] },
        ],
        defaultUnitId: "piece",
        defaultAmount: 1,
      };
    }
  }

  // 3. Solid foods, grains, veggies, meats, paneer
  const cupGrams = /\b(oat|cereal|flour)/.test(name)
    ? 85
    : /\b(spinach|lettuce|salad|greens)/.test(name)
    ? 30
    : /\b(rice|dal|lentil|beans|pasta)/.test(name)
    ? 175
    : 150;

  return {
    units: [
      { id: "g", label: "Grams", gramsPerUnit: 1, presets: [50, 100, 150, 200, 250] },
      { id: "cup", label: `Cup (~${cupGrams}g)`, gramsPerUnit: cupGrams, presets: [0.5, 1, 1.5, 2] },
      { id: "bowl", label: "Bowl (~200g)", gramsPerUnit: 200, presets: [0.5, 1, 1.5, 2] },
      { id: "tbsp", label: "Tbsp (~15g)", gramsPerUnit: 15, presets: [1, 2, 3, 4] },
      { id: "oz", label: "Ounce (28g)", gramsPerUnit: 28.35, presets: [2, 4, 6, 8] },
    ],
    defaultUnitId: "g",
    defaultAmount: 100,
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
  const [unitId, setUnitId] = useState<string>("g");
  const [amount, setAmount] = useState<number>(100);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addedMsg, setAddedMsg] = useState(false);

  const selectFood = (food: FoodItem) => {
    setSelected(food);
    const smart = getSmartUnits(food.name);
    setUnitId(smart.defaultUnitId);
    setAmount(smart.defaultAmount);
  };

  // Live Auto-Search (debounced 450ms as user types)
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setFoods([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/foods?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Search failed");
        const list = data.foods || [];
        setFoods(list);
        if (list.length > 0) {
          selectFood(list[0]);
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setError("Could not load food data. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const smartConfig = selected ? getSmartUnits(selected.name) : null;
  const activeUnit =
    smartConfig?.units.find((u) => u.id === unitId) || smartConfig?.units[0];
  const equivalentGrams = activeUnit ? amount * activeUnit.gramsPerUnit : amount;

  const handleAddToTracker = () => {
    if (!selected || equivalentGrams <= 0) return;
    const factor = equivalentGrams / 100;
    addLoggedFood({
      name: `${selected.name} (${amount} ${activeUnit?.id || "g"})`,
      grams: Math.round(equivalentGrams),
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

  const scale = (val: number) => ((val / 100) * equivalentGrams).toFixed(1);
  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((((val / 100) * equivalentGrams) / target) * 100));

  const targets = RDA[gender];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
        Search All World Foods
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Start typing any food name — related foods appear automatically. Measure in ml, cups, pieces, or grams.
      </p>

      {/* Auto-Search Input */}
      <div className="relative mt-5">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Start typing... (e.g., milk, boiled egg, chicken breast, banana, paneer)"
          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-900 shadow-sm placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
        {loading && (
          <Loader2 className="absolute right-4 top-3.5 h-5 w-5 animate-spin text-emerald-600" />
        )}
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: Live Search Results */}
        <div className="space-y-3 lg:col-span-5">
          {foods.length === 0 && !loading && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-500">
              Type at least 2 letters above to see live food results and HD photos.
            </div>
          )}

          {foods.map((food) => {
            const isSelected = selected?.id === food.id;
            return (
              <button
                key={food.id}
                onClick={() => selectFood(food)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50/70 shadow-sm"
                    : "border-slate-200 bg-white hover:border-emerald-300"
                }`}
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                  {food.image ? (
                    <img
                      src={food.image}
                      alt={food.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Utensils className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {food.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {food.brand} • {food.source}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    {food.per100g.calories.toFixed(0)} kcal •{" "}
                    {food.per100g.protein.toFixed(1)}g protein (per 100g)
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Smart Unit & Vitamin Calculator */}
        <div className="lg:col-span-7">
          {selected && smartConfig && activeUnit ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {selected.image && (
                    <img
                      src={selected.image}
                      alt={selected.name}
                      className="h-16 w-16 rounded-2xl border border-slate-200 object-cover"
                    />
                  )}
                  <div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {selected.source}
                    </span>
                    <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                      {selected.name}
                    </h2>
                    <p className="text-xs text-slate-500">{selected.brand}</p>
                  </div>
                </div>

                {/* Gender Toggle */}
                <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs">
                  <button
                    onClick={() => setGender("male")}
                    className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                      gender === "male"
                        ? "bg-white text-emerald-700 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    Male %DV
                  </button>
                  <button
                    onClick={() => setGender("female")}
                    className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                      gender === "female"
                        ? "bg-white text-sky-700 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    Female %DV
                  </button>
                </div>
              </div>

              {/* Smart Quantity & Unit Selector */}
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Quantity & Measure
                  </label>
                  <span className="text-xs font-medium text-slate-500">
                    Total weight: <strong className="text-slate-800">{Math.round(equivalentGrams)}g</strong>
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    max={5000}
                    value={amount}
                    onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                    className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />

                  <select
                    value={unitId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setUnitId(nextId);
                      const found = smartConfig.units.find((u) => u.id === nextId);
                      if (found) setAmount(found.presets[0]);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                  >
                    {smartConfig.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap gap-1.5">
                    {activeUnit.presets.map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setAmount(preset)}
                        className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                          amount === preset
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {preset} {activeUnit.id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add to Daily Tracker */}
              <button
                onClick={handleAddToTracker}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-sky-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
              >
                {addedMsg ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added {amount} {activeUnit.id} to Daily Tracker!
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add {amount} {activeUnit.id} to Daily Tracker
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
                  <div
                    key={m.label}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center"
                  >
                    <p className="text-xs font-medium text-slate-500">{m.label}</p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900">
                      {m.val}
                      <span className="ml-0.5 text-xs font-normal text-slate-500">
                        {m.unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              {/* Vitamins & Minerals */}
              <h3 className="mt-6 text-sm font-bold text-slate-900">
                Vitamins & Minerals (for {amount} {activeUnit.id})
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
                        <span className="font-semibold text-slate-700">{v.name}</span>
                        <span className="text-slate-500">
                          {scale(v.val)} {v.unit} ({percent}% DV)
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
              Select a food item from the left to calculate calories, protein, and vitamins in cups, ml, pieces, or grams.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-500">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}