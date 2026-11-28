"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Globe, Loader2, Utensils, Plus, Flame } from "lucide-react";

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
  { id: "meats", label: "Meat & Poultry", accent: "border-rose-400 text-rose-300" },
  { id: "dairies", label: "Dairy & Paneer", accent: "border-cyan-400 text-cyan-300" },
  { id: "fruits", label: "Fruits", accent: "border-amber-400 text-amber-300" },
  { id: "vegetables", label: "Vegetables", accent: "border-emerald-400 text-emerald-300" },
  { id: "cereals", label: "Grains & Oats", accent: "border-yellow-400 text-yellow-300" },
  { id: "nuts", label: "Nuts & Seeds", accent: "border-orange-400 text-orange-300" },
  { id: "seafood", label: "Seafood", accent: "border-violet-400 text-violet-300" },
];

export default function WorldFoodsPage() {
  const [country, setCountry] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [categoryFoods, setCategoryFoods] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadedDepth, setLoadedDepth] = useState<Record<string, number>>({});

  // Fetch all categories onto the same page whenever country changes
  useEffect(() => {
    let cancelled = false;

    const loadAllCategories = async () => {
      setLoading(true);
      const results: Record<string, any[]> = {};
      const depths: Record<string, number> = {};

      await Promise.allSettled(
        CATEGORIES.map(async (cat) => {
          const params = new URLSearchParams({
            country,
            category: cat.id,
            page: "1",
          });
          const res = await fetch(`/api/foods?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            results[cat.id] = data.foods || [];
            depths[cat.id] = 1;
          } else {
            results[cat.id] = [];
            depths[cat.id] = 1;
          }
        })
      );

      if (!cancelled) {
        setCategoryFoods(results);
        setLoadedDepth(depths);
        setLoading(false);
      }
    };

    loadAllCategories();
    return () => {
      cancelled = true;
    };
  }, [country]);

  // Append more foods into the same section (no page switching)
  const handleLoadMore = async (catId: string) => {
    const nextDepth = (loadedDepth[catId] || 1) + 1;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        country,
        category: catId,
        page: String(nextDepth),
      });
      const res = await fetch(`/api/foods?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const incoming = data.foods || [];
        setCategoryFoods((prev) => {
          const existing = prev[catId] || [];
          const existingIds = new Set(existing.map((f) => f.id));
          const uniqueNew = incoming.filter((f: any) => !existingIds.has(f.id));
          return { ...prev, [catId]: [...existing, ...uniqueNew] };
        });
        setLoadedDepth((prev) => ({ ...prev, [catId]: nextDepth }));
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const visibleCategories =
    activeCategory === "all"
      ? CATEGORIES
      : CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      {/* Header & Filters */}
      <section className="neon-card p-6">
        <h1 className="flex items-center gap-2.5 text-2xl font-black uppercase tracking-wider text-white md:text-3xl">
          <Globe className="h-7 w-7 text-cyan-400" />
          World Foods Explorer
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          All categories loaded on one page. Filter by country or click any food to calculate exact grams & vitamins.
        </p>

        {/* Country Filters */}
        <div className="mt-5 flex flex-wrap gap-2">
          {COUNTRIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCountry(c.id)}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                country === c.id
                  ? "neon-btn"
                  : "border-zinc-800 bg-black/70 text-zinc-300 hover:border-cyan-400/60 hover:text-white"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Category Quick Filter (All Categories on Same Page) */}
        <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button
            onClick={() => setActiveCategory("all")}
            className={`border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              activeCategory === "all"
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                : "border-zinc-800 bg-black/50 text-zinc-400 hover:text-white"
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                activeCategory === cat.id
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                  : "border-zinc-800 bg-black/50 text-zinc-400 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* All Category Sections on the Same Page */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-24 text-cyan-400">
          <Loader2 className="h-9 w-9 animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
            Loading all world food categories...
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {visibleCategories.map((cat) => {
            const foods = categoryFoods[cat.id] || [];
            return (
              <section key={cat.id}>
                <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
                  <h2
                    className={`border-l-4 pl-3 text-lg font-black uppercase tracking-wider ${cat.accent}`}
                  >
                    {cat.label}
                    <span className="ml-2 text-xs font-semibold text-zinc-500">
                      ({foods.length} items)
                    </span>
                  </h2>

                  <button
                    disabled={loadingMore}
                    onClick={() => handleLoadMore(cat.id)}
                    className="inline-flex items-center gap-1.5 border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Load More
                  </button>
                </div>

                {foods.length === 0 ? (
                  <div className="border border-dashed border-zinc-800 bg-black/40 p-6 text-center text-xs text-zinc-500">
                    No items found for {cat.label} in this region. Try switching to All World.
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {foods.map((food) => (
                      <Link
                        key={food.id}
                        href={`/search?q=${encodeURIComponent(food.name)}`}
                        className="neon-card group overflow-hidden"
                      >
                        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-black">
                          {food.image ? (
                            <img
                              src={food.image}
                              alt={food.name}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <Utensils className="h-8 w-8 text-cyan-500/40" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                          <span className="absolute left-2 top-2 border border-cyan-400/40 bg-black/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                            {food.source}
                          </span>
                        </div>

                        <div className="p-4">
                          <h3 className="line-clamp-1 text-sm font-extrabold uppercase tracking-wide text-white group-hover:text-cyan-300">
                            {food.name}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                            {food.brand}
                          </p>
                          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                            <div className="border border-amber-500/30 bg-amber-500/10 p-2">
                              <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-amber-300">
                                <Flame className="h-3 w-3" /> Energy
                              </span>
                              <p className="mt-0.5 font-black text-white">
                                {Number(food.per100g?.calories || 0).toFixed(0)} kcal
                              </p>
                            </div>
                            <div className="border border-cyan-500/30 bg-cyan-500/10 p-2">
                              <span className="text-[10px] font-bold uppercase text-cyan-300">
                                Protein
                              </span>
                              <p className="mt-0.5 font-black text-white">
                                {Number(food.per100g?.protein || 0).toFixed(1)} g
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}