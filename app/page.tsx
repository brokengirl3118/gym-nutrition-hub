"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Sparkles, ArrowRight, Flame } from "lucide-react";

const QUICK_PICKS = [
  {
    name: "Chicken Breast",
    query: "chicken breast",
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&q=80",
    calories: 165,
    protein: 31,
  },
  {
    name: "Boiled Eggs",
    query: "boiled egg",
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=500&q=80",
    calories: 155,
    protein: 13,
  },
  {
    name: "Paneer",
    query: "paneer",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&q=80",
    calories: 265,
    protein: 18,
  },
  {
    name: "Milk",
    query: "milk",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&q=80",
    calories: 61,
    protein: 3.2,
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    router.push(`/foods?q=${encodeURIComponent(searchInput.trim())}`);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <section className="rounded-3xl border border-pink-100 bg-white/95 p-6 shadow-sm md:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600 ring-1 ring-pink-200">
          <Sparkles className="h-3.5 w-3.5" />
          Welcome to YUMMY TUMMY
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
          Know Every{" "}
          <span className="bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent">
            Calorie, Protein & Vitamin
          </span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
          Search any food in the world and measure it naturally in grams, ml, cups, or pieces.
        </p>

        <form onSubmit={handleQuickSearch} className="mt-6 flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search milk, egg, banana, paneer, oats..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-pink-400 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
          >
            Search
          </button>
        </form>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Popular Staples</h2>
          <Link
            href="/foods"
            className="inline-flex items-center gap-1 text-sm font-semibold text-pink-600 hover:text-pink-700"
          >
            Explore all foods
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_PICKS.map((food) => (
            <Link
              key={food.name}
              href={`/foods?q=${encodeURIComponent(food.query)}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-pink-300 hover:shadow-md"
            >
              <div className="h-36 w-full overflow-hidden bg-slate-100">
                <img
                  src={food.image}
                  alt={food.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-slate-900 group-hover:text-pink-600">
                  {food.name}
                </h3>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium text-amber-600">
                    <Flame className="h-3.5 w-3.5" /> {food.calories} kcal
                  </span>
                  <span className="font-bold text-emerald-600">
                    {food.protein}g protein
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}