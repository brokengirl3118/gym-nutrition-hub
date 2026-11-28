"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Flame } from "lucide-react";

const QUICK_PICKS = [
  {
    name: "Fresh Milk",
    query: "milk",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&q=80",
    calories: 61,
    protein: 3.2,
  },
  {
    name: "Fresh Spinach",
    query: "spinach",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80",
    calories: 23,
    protein: 2.9,
  },
  {
    name: "Green Broccoli",
    query: "broccoli",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=80",
    calories: 34,
    protein: 2.8,
  },
  {
    name: "Fresh Carrots",
    query: "carrot",
    image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500&q=80",
    calories: 41,
    protein: 0.9,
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
        <span className="inline-flex items-center rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600 ring-1 ring-pink-200">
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
              placeholder="Search milk, spinach, broccoli, carrots, oats..."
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
          <h2 className="text-lg font-bold text-slate-900">Milk & Fresh Vegetables</h2>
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