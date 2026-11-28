"use client";

import { useState } from "react";
import { Scale, Search, Loader2 } from "lucide-react";

export default function ComparePage() {
  const [queryA, setQueryA] = useState("chicken breast");
  const [queryB, setQueryB] = useState("paneer");
  const [foodA, setFoodA] = useState<any>(null);
  const [foodB, setFoodB] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const [resA, resB] = await Promise.all([
        fetch(`/api/foods?q=${encodeURIComponent(queryA)}`).then((r) => r.json()),
        fetch(`/api/foods?q=${encodeURIComponent(queryB)}`).then((r) => r.json()),
      ]);
      setFoodA(resA.foods?.[0] || null);
      setFoodB(resB.foods?.[0] || null);
    } finally {
      setLoading(false);
    }
  };

  const metrics = [
    { key: "calories", label: "Calories (kcal)" },
    { key: "protein", label: "Protein (g)" },
    { key: "carbs", label: "Carbs (g)" },
    { key: "fat", label: "Fat (g)" },
    { key: "fiber", label: "Fiber (g)" },
    { key: "iron", label: "Iron (mg)" },
    { key: "zinc", label: "Zinc (mg)" },
    { key: "calcium", label: "Calcium (mg)" },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="neon-card rounded-2xl p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-emerald-300 md:text-3xl">
          <Scale className="h-7 w-7 text-emerald-400" />
          Compare Any Two World Foods
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          See which food gives more protein, vitamins, or fewer calories per 100g.
        </p>

        <form onSubmit={handleCompare} className="mt-5 grid gap-3 sm:grid-cols-12">
          <input
            value={queryA}
            onChange={(e) => setQueryA(e.target.value)}
            placeholder="Food 1 (e.g. chicken breast)"
            className="rounded-xl border border-emerald-500/40 bg-black px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none sm:col-span-5"
          />
          <input
            value={queryB}
            onChange={(e) => setQueryB(e.target.value)}
            placeholder="Food 2 (e.g. paneer)"
            className="rounded-xl border border-emerald-500/40 bg-black px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none sm:col-span-5"
          />
          <button
            type="submit"
            disabled={loading}
            className="neon-btn inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold sm:col-span-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Compare
          </button>
        </form>
      </div>

      {foodA && foodB && (
        <div className="neon-card mt-8 overflow-hidden rounded-2xl p-6">
          <div className="grid grid-cols-3 border-b border-emerald-500/30 pb-4 text-center text-sm font-bold">
            <div className="text-left text-zinc-400">Nutrient (per 100g)</div>
            <div className="text-emerald-300">{foodA.name}</div>
            <div className="text-emerald-300">{foodB.name}</div>
          </div>

          <div className="divide-y divide-emerald-500/15">
            {metrics.map((m) => {
              const valA = Number(foodA.per100g[m.key] || 0);
              const valB = Number(foodB.per100g[m.key] || 0);
              return (
                <div key={m.key} className="grid grid-cols-3 py-3 text-center text-sm">
                  <div className="text-left text-zinc-300">{m.label}</div>
                  <div className={valA >= valB ? "font-bold text-emerald-400" : "text-zinc-400"}>
                    {valA.toFixed(1)}
                  </div>
                  <div className={valB >= valA ? "font-bold text-emerald-400" : "text-zinc-400"}>
                    {valB.toFixed(1)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}