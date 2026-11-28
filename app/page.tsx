"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, Dumbbell, Search, Sparkles, ArrowUpRight } from "lucide-react";

type Gender = "male" | "female";
type Goal = "muscle" | "fatloss" | "maintenance";

interface CuratedFood {
  name: string;
  query: string;
  category: Goal[];
  image: string;
  calories: number;
  protein: number;
  highlight: string;
}

const CURATED_FOODS: CuratedFood[] = [
  {
    name: "Chicken Breast (Cooked)",
    query: "chicken breast",
    category: ["muscle", "fatloss", "maintenance"],
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600&q=85",
    calories: 165,
    protein: 31,
    highlight: "Leanest high-protein staple",
  },
  {
    name: "Whole Eggs (Boiled)",
    query: "boiled egg",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600&q=85",
    calories: 155,
    protein: 13,
    highlight: "Rich in Vitamin D, B12 & Zinc",
  },
  {
    name: "Paneer (Cottage Cheese)",
    query: "paneer",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=85",
    calories: 265,
    protein: 18,
    highlight: "Slow-digesting casein + Calcium",
  },
  {
    name: "Rolled Oats",
    query: "oats",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=600&q=85",
    calories: 389,
    protein: 16.9,
    highlight: "Clean complex carbs + Magnesium",
  },
  {
    name: "Greek Yogurt (Non-Fat)",
    query: "greek yogurt",
    category: ["fatloss", "muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=85",
    calories: 59,
    protein: 10,
    highlight: "High protein, ultra-low calorie",
  },
  {
    name: "Salmon Fillet",
    query: "salmon",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=85",
    calories: 208,
    protein: 20,
    highlight: "Omega-3 + Vitamin D & B12",
  },
  {
    name: "Spinach (Raw)",
    query: "spinach",
    category: ["fatloss", "maintenance"],
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&q=85",
    calories: 23,
    protein: 2.9,
    highlight: "High Iron, Vitamin A & Vitamin C",
  },
  {
    name: "Lentils (Cooked Dal)",
    query: "lentils",
    category: ["fatloss", "muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1585996557189-3f4616c17d47?w=600&q=85",
    calories: 116,
    protein: 9,
    highlight: "Plant protein + Iron & Fiber",
  },
];

export default function HomePage() {
  const [gender, setGender] = useState<Gender>("male");
  const [goal, setGoal] = useState<Goal>("muscle");

  const filteredFoods = CURATED_FOODS.filter((f) => f.category.includes(goal));

  const gymTip =
    gender === "male"
      ? "Male lifters should prioritize Zinc (11 mg), Magnesium (400 mg), and Vitamin D (15 mcg) for recovery and strength."
      : "Female lifters should prioritize Iron (18 mg), Calcium (1,000 mg), and Vitamin D (15 mcg) for energy and bone strength.";

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      {/* Sharp-Edged Hero */}
      <section className="neon-card p-6 md:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Global Food & Gym Nutrition Engine
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-white md:text-5xl">
              Track Every{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                Calorie, Protein & Vitamin
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 md:text-base">
              Explore millions of world foods with genuine HD photos, calculate exact nutrition by grams, and fuel your training with precision.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/search"
                className="neon-btn inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-wider"
              >
                <Search className="h-4 w-4" />
                Search World Foods
              </Link>
              <Link
                href="/world-foods"
                className="inline-flex items-center gap-2 border border-violet-400/50 bg-violet-500/10 px-6 py-3 text-xs font-bold uppercase tracking-wider text-violet-300 transition hover:bg-violet-500/20"
              >
                Explore Countries
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Sharp Gym Profile Box */}
          <div className="border border-white/10 bg-black/60 p-5 lg:w-80">
            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              Athlete Profile
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => setGender("male")}
                className={`border py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  gender === "male"
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600"
                }`}
              >
                Male
              </button>
              <button
                onClick={() => setGender("female")}
                className={`border py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  gender === "female"
                    ? "border-violet-400 bg-violet-500/20 text-violet-300"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600"
                }`}
              >
                Female
              </button>
            </div>
            <p className="mt-4 border-l-2 border-cyan-400 pl-3 text-xs leading-relaxed text-zinc-300">
              {gymTip}
            </p>
          </div>
        </div>
      </section>

      {/* Goal Filter Bar */}
      <section className="mt-12">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2.5 text-lg font-extrabold uppercase tracking-wider text-white">
            <Dumbbell className="h-5 w-5 text-cyan-400" />
            Top Gym Foods (Per 100g)
          </h2>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "muscle", label: "Muscle Gain" },
                { id: "fatloss", label: "Fat Loss" },
                { id: "maintenance", label: "Maintenance" },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                onClick={() => setGoal(g.id)}
                className={`border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  goal === g.id
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                    : "border-zinc-800 bg-black/60 text-zinc-400 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sharp Food Cards Grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredFoods.map((food) => (
            <Link
              key={food.name}
              href={`/search?q=${encodeURIComponent(food.query)}`}
              className="neon-card group overflow-hidden"
            >
              <div className="relative h-44 w-full overflow-hidden bg-black">
                <img
                  src={food.image}
                  alt={food.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>

              <div className="p-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-white group-hover:text-cyan-300">
                  {food.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">{food.highlight}</p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="border border-amber-500/30 bg-amber-500/10 p-2">
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-amber-300">
                      <Flame className="h-3 w-3" /> Energy
                    </span>
                    <p className="mt-0.5 font-black text-white">
                      {food.calories} kcal
                    </p>
                  </div>
                  <div className="border border-cyan-500/30 bg-cyan-500/10 p-2">
                    <span className="text-[10px] font-bold uppercase text-cyan-300">
                      Protein
                    </span>
                    <p className="mt-0.5 font-black text-white">
                      {food.protein} g
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}