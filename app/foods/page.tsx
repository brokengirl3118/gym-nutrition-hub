"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Loader2, Utensils, Plus, Check, Flame, ChevronDown } from "lucide-react";
import { addLoggedFood } from "@/lib/mealTracker";
import { useUser } from "@/components/UserProvider";

const CATEGORIES = [
  { id: "meats", label: "Meat & Poultry" },
  { id: "dairies", label: "Dairy & Paneer" },
  { id: "fruits", label: "Fruits" },
  { id: "vegetables", label: "Vegetables" },
  { id: "cereals", label: "Grains & Oats" },
  { id: "nuts", label: "Nuts & Seeds" },
  { id: "seafood", label: "Seafood" },
];

const RDA = {
  male: { vitaminA: 900, vitaminC: 90, vitaminD: 15, vitaminB12: 2.4, calcium: 1000, iron: 8, zinc: 11, magnesium: 400 },
  female: { vitaminA: 700, vitaminC: 75, vitaminD: 15, vitaminB12: 2.4, calcium: 1000, iron: 18, zinc: 8, magnesium: 310 },
};

function getSmartUnits(foodName: string) {
  const name = foodName.toLowerCase();
  if (/\b(milk|juice|water|shake|smoothie|oil|tea|coffee|soup|lassi|drink|buttermilk)\b/.test(name)) {
    return {
      units: [
        { id: "ml", label: "ml", gramsPerUnit: 1, presets: [100, 200, 250, 500] },
        { id: "cup", label: "Cup (240 ml)", gramsPerUnit: 240, presets: [0.5, 1, 2] },
        { id: "glass", label: "Glass (250 ml)", gramsPerUnit: 250, presets: [1, 2] },
        { id: "g", label: "Grams", gramsPerUnit: 1, presets: [100, 250] },
      ],
      defaultUnitId: "ml",
      defaultAmount: 250,
    };
  }
  if (/\b(egg|banana|apple|orange|roti|chapati|bread|slice|whey)/.test(name)) {
    const grams = name.includes("banana") ? 118 : name.includes("apple") ? 182 : name.includes("roti") ? 40 : name.includes("bread") ? 30 : 50;
    return {
      units: [
        { id: "piece", label: `Piece (~${grams}g)`, gramsPerUnit: grams, presets: [1, 2, 3, 4] },
        { id: "g", label: "Grams", gramsPerUnit: 1, presets: [50, 100, 150, 200] },
        { id: "cup", label: "Cup (~150g)", gramsPerUnit: 150, presets: [0.5, 1, 2] },
      ],
      defaultUnitId: "piece",
      defaultAmount: 1,
    };
  }
  return {
    units: [
      { id: "g", label: "Grams", gramsPerUnit: 1, presets: [50, 100, 150, 200] },
      { id: "cup", label: "Cup (~150g)", gramsPerUnit: 150, presets: [0.5, 1, 1.5, 2] },
      { id: "bowl", label: "Bowl (~200g)", gramsPerUnit: 200, presets: [0.5, 1, 2] },
      { id: "tbsp", label: "Tbsp (~15g)", gramsPerUnit: 15, presets: [1, 2, 3] },
    ],
    defaultUnitId: "g",
    defaultAmount: 100,
  };
}

function FoodsContent() {
  const searchParams = useSearchParams();
  const { profile } = useUser();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [activeCat, setActiveCat] = useState("dairies");
  const [foods, setFoods] = useState<any[]>([]);
  const [totalAvailable, setTotalAvailable] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [selected, setSelected] = useState<any | null>(null);
  const [unitId, setUnitId] = useState("g");
  const [amount, setAmount] = useState(100);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [addedMsg, setAddedMsg] = useState(false);

  const gender = profile?.gender || "female";
  const targets = RDA[gender];

  const selectFood = (food: any) => {
    setSelected(food);
    const smart = getSmartUnits(food.name);
    setUnitId(smart.defaultUnitId);
    setAmount(smart.defaultAmount);
  };

  // Load Page 1 whenever query or active category changes
  useEffect(() => {
    const controller = new AbortController();
    const trimmed = query.trim();

    const timer = setTimeout(async () => {
      setLoading(true);
      setPage(1);
      try {
        const url =
          trimmed.length >= 2
            ? `/api/foods?q=${encodeURIComponent(trimmed)}&page=1`
            : `/api/foods?category=${encodeURIComponent(activeCat)}&page=1`;

        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();
        const list = data.foods || [];
        setFoods(list);
        setTotalAvailable(Number(data.totalAvailable || list.length));
        if (list.length > 0 && trimmed.length >= 2) {
          selectFood(list[0]);
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setFoods([]);
          setTotalAvailable(0);
        }
      } finally {
        setLoading(false);
      }
    }, trimmed.length >= 2 ? 400 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, activeCat]);

  // Load More button handler (appends next page of foods)
  const handleLoadMore = async () => {
    const nextPage = page + 1;
    const trimmed = query.trim();
    setLoadingMore(true);
    try {
      const url =
        trimmed.length >= 2
          ? `/api/foods?q=${encodeURIComponent(trimmed)}&page=${nextPage}`
          : `/api/foods?category=${encodeURIComponent(activeCat)}&page=${nextPage}`;

      const res = await fetch(url);
      const data = await res.json();
      const incoming = data.foods || [];

      setFoods((prev) => {
        const existingIds = new Set(prev.map((f) => f.id));
        const uniqueNew = incoming.filter((f: any) => !existingIds.has(f.id));
        return [...prev, ...uniqueNew];
      });
      setPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  };

  const smartConfig = selected ? getSmartUnits(selected.name) : null;
  const activeUnit = smartConfig?.units.find((u) => u.id === unitId) || smartConfig?.units[0];
  const equivalentGrams = activeUnit ? amount * activeUnit.gramsPerUnit : amount;
  const scale = (val: number) => ((val / 100) * equivalentGrams).toFixed(1);
  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((((val / 100) * equivalentGrams) / target) * 100));

  const handleAddToTracker = () => {
    if (!selected || equivalentGrams <= 0) return;
    const f = equivalentGrams / 100;
    addLoggedFood({
      name: `${selected.name} (${amount} ${activeUnit?.id || "g"})`,
      grams: Math.round(equivalentGrams),
      nutrients: {
        calories: selected.per100g.calories * f,
        protein: selected.per100g.protein * f,
        carbs: selected.per100g.carbs * f,
        fat: selected.per100g.fat * f,
        fiber: selected.per100g.fiber * f,
        vitaminA: selected.per100g.vitaminA * f,
        vitaminC: selected.per100g.vitaminC * f,
        vitaminD: selected.per100g.vitaminD * f,
        vitaminB12: selected.per100g.vitaminB12 * f,
        calcium: selected.per100g.calcium * f,
        iron: selected.per100g.iron * f,
        zinc: selected.per100g.zinc * f,
        magnesium: selected.per100g.magnesium * f,
      },
    });
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 1800);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      {/* Search + Categories Header */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">Foods</h1>
            <p className="mt-1 text-sm text-slate-600">
              Start typing to search automatically, or browse by category below.
            </p>
          </div>

          {/* Live Total Foods Counter */}
          {!loading && (
            <div className="rounded-2xl border border-pink-200 bg-pink-50 px-4 py-2 text-xs font-bold text-pink-700">
              Showing {foods.length} of{" "}
              {totalAvailable > 0 ? totalAvailable.toLocaleString() : foods.length} total foods
            </div>
          )}
        </div>

        <div className="relative mt-4">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Start typing... (e.g., milk, paneer, banana, chicken breast)"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-sm text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
          />
          {loading && <Loader2 className="absolute right-4 top-3.5 h-5 w-5 animate-spin text-pink-500" />}
        </div>

        {/* Categories */}
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setQuery("");
                setActiveCat(cat.id);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                !query.trim() && activeCat === cat.id
                  ? "bg-pink-500 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: Food Cards + Load More Button at Bottom */}
        <div className="space-y-5 lg:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {foods.map((food) => {
              const isSelected = selected?.id === food.id;
              return (
                <button
                  key={food.id}
                  onClick={() => selectFood(food)}
                  className={`overflow-hidden rounded-2xl border text-left transition ${
                    isSelected
                      ? "border-pink-500 bg-pink-50/50 shadow-md"
                      : "border-slate-200 bg-white hover:border-pink-300"
                  }`}
                >
                  <div className="flex h-32 w-full items-center justify-center overflow-hidden bg-slate-100">
                    {food.image ? (
                      <img src={food.image} alt={food.name} className="h-full w-full object-cover" />
                    ) : (
                      <Utensils className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-sm font-bold text-slate-900">{food.name}</p>
                    <p className="mt-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-amber-600">
                        <Flame className="h-3 w-3" /> {Number(food.per100g?.calories || 0).toFixed(0)} kcal
                      </span>
                      <span className="font-bold text-emerald-600">
                        {Number(food.per100g?.protein || 0).toFixed(1)}g P
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Load More Foods Button at Bottom */}
          {foods.length > 0 && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-pink-200 bg-white py-3.5 text-sm font-bold text-pink-600 shadow-sm transition hover:bg-pink-50 disabled:opacity-50"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading more foods...
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  Load More Foods
                </>
              )}
            </button>
          )}
        </div>

        {/* Right: Smart Unit & Vitamin Calculator */}
        <div className="lg:col-span-6">
          {selected && smartConfig && activeUnit ? (
            <div className="sticky top-20 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                {selected.image && (
                  <img src={selected.image} alt={selected.name} className="h-16 w-16 rounded-2xl object-cover" />
                )}
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{selected.name}</h2>
                  <p className="text-xs text-slate-500">{selected.brand}</p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex justify-between text-xs text-slate-500">
                  <span className="font-bold uppercase">Quantity & Measure</span>
                  <span>Weight: <strong>{Math.round(equivalentGrams)}g</strong></span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={amount}
                    onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                    className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
                  />
                  <select
                    value={unitId}
                    onChange={(e) => {
                      setUnitId(e.target.value);
                      const found = smartConfig.units.find((u) => u.id === e.target.value);
                      if (found) setAmount(found.presets[0]);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                  >
                    {smartConfig.units.map((u) => (
                      <option key={u.id} value={u.id}>{u.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleAddToTracker}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-3 text-sm font-bold text-white shadow-sm hover:brightness-105"
              >
                {addedMsg ? <><Check className="h-4 w-4" /> Added to Tracker!</> : <><Plus className="h-4 w-4" /> Add {amount} {activeUnit.id} to Daily Tracker</>}
              </button>

              <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {[
                  { label: "Calories", val: scale(selected.per100g.calories), unit: "kcal" },
                  { label: "Protein", val: scale(selected.per100g.protein), unit: "g" },
                  { label: "Carbs", val: scale(selected.per100g.carbs), unit: "g" },
                  { label: "Fat", val: scale(selected.per100g.fat), unit: "g" },
                  { label: "Fiber", val: scale(selected.per100g.fiber), unit: "g" },
                ].map((m) => (
                  <div key={m.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                    <p className="text-[11px] text-slate-500">{m.label}</p>
                    <p className="mt-0.5 text-sm font-extrabold text-slate-900">{m.val} {m.unit}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2.5">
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
                  const p = pct(v.val, v.rda);
                  return (
                    <div key={v.name}>
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-700">{v.name}</span>
                        <span className="text-slate-500">{scale(v.val)} {v.unit} ({p}%)</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400" style={{ width: `${p}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-500">
              Click any food on the left to inspect its calories, protein, vitamins, and smart measurements.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function FoodsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-500">Loading foods...</div>}>
      <FoodsContent />
    </Suspense>
  );
}