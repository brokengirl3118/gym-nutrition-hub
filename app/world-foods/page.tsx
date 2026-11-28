"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Globe, Loader2, Utensils, ChevronLeft, ChevronRight } from "lucide-react";

const COUNTRIES = [
  { id: "", label: "All World" },
  { id: "india", label: "India" },
  { id: "united-states", label: "USA" },
  { id: "japan", label: "Japan" },
  { id: "italy", label: "Italy" },
  { id: "united-kingdom", label: "UK" },
  { id: "france", label: "France" },
  { id: "mexico", label: "Mexico" },
];

const CATEGORIES = [
  { id: "meats", label: "Meat & Poultry" },
  { id: "dairies", label: "Dairy & Paneer" },
  { id: "fruits", label: "Fruits" },
  { id: "vegetables", label: "Vegetables" },
  { id: "cereals", label: "Grains & Oats" },
  { id: "nuts", label: "Nuts & Seeds" },
  { id: "seafood", label: "Seafood" },
];

export default function WorldFoodsPage() {
  const [country, setCountry] = useState("india");
  const [category, setCategory] = useState("dairies");
  const [page, setPage] = useState(1);
  const [foods, setFoods] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadFoods = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          country,
          category,
          page: String(page),
        });
        const res = await fetch(`/api/foods?${params.toString()}`);
        const data = await res.json();
        setFoods(data.foods || []);
      } catch {
        setFoods([]);
      } finally {
        setLoading(false);
      }
    };
    loadFoods();
  }, [country, category, page]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="neon-card rounded-2xl p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-emerald-300 md:text-3xl">
          <Globe className="h-7 w-7 text-emerald-400" />
          World Foods Explorer
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Browse millions of foods across countries and categories. Click any food to calculate exact grams & vitamins.
        </p>

        {/* Country Filters */}
        <div className="mt-5 flex flex-wrap gap-2">
          {COUNTRIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCountry(c.id);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                country === c.id
                  ? "neon-btn"
                  : "border border-emerald-500/30 bg-black/70 text-zinc-300 hover:border-emerald-400"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Category Filters */}
        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategory(cat.id);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                category === cat.id
                  ? "border border-emerald-400 bg-emerald-500/20 text-emerald-300"
                  : "border border-zinc-800 bg-black/50 text-zinc-400 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-emerald-400">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {foods.map((food) => (
            <Link
              key={food.id}
              href={`/search?q=${encodeURIComponent(food.name)}`}
              className="neon-card group overflow-hidden rounded-2xl"
            >
              <div className="flex h-40 w-full items-center justify-center overflow-hidden bg-black">
                {food.image ? (
                  <img
                    src={food.image}
                    alt={food.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Utensils className="h-8 w-8 text-emerald-500/40" />
                )}
              </div>
              <div className="p-4">
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  {food.source}
                </span>
                <h2 className="mt-2 line-clamp-1 text-sm font-bold text-white group-hover:text-emerald-300">
                  {food.name}
                </h2>
                <p className="line-clamp-1 text-xs text-zinc-400">{food.brand}</p>
                <div className="mt-3 flex justify-between border-t border-emerald-500/20 pt-3 text-xs">
                  <span className="text-zinc-300">
                    {food.per100g.calories.toFixed(0)} kcal
                  </span>
                  <span className="font-bold text-emerald-400">
                    {food.per100g.protein.toFixed(1)}g Protein
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="mt-8 flex items-center justify-center gap-4">
        <button
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-black px-4 py-2 text-sm font-semibold text-emerald-300 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <span className="text-sm font-bold text-emerald-400">Page {page}</span>
        <button
          disabled={loading}
          onClick={() => setPage((p) => p + 1)}
          className="flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-black px-4 py-2 text-sm font-semibold text-emerald-300 disabled:opacity-40"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  );
}