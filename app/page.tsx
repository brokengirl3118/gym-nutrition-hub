"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, Dumbbell, Search, Sparkles } from "lucide-react";

type Gender = "male" | "female";
type Goal = "muscle" | "fatloss" | "maintenance";

interface CuratedFood {
  name: string;
  query: string;
  category: Goal[];
  image: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  highlight: string;
}

const CURATED_FOODS: CuratedFood[] = [
  {
    name: "Chicken Breast (Cooked)",
    query: "chicken breast",
    category: ["muscle", "fatloss", "maintenance"],
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&q=80",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    highlight: "Leanest high-protein staple",
  },
  {
    name: "Whole Eggs (Boiled)",
    query: "boiled egg",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=500&q=80",
    calories: 155,
    protein: 13,
    carbs: 1.1,
    fat: 11,
    highlight: "Rich in Vitamin D, B12 & Zinc",
  },
  {
    name: "Paneer (Cottage Cheese)",
    query: "paneer",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&q=80",
    calories: 265,
    protein: 18,
    carbs: 1.2,
    fat: 20,
    highlight: "Slow-digesting casein + Calcium",
  },
  {
    name: "Rolled Oats",
    query: "oats",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500&q=80",
    calories: 389,
    protein: 16.9,
    carbs: 66.3,
    fat: 6.9,
    highlight: "Clean complex carbs + Magnesium",
  },
  {
    name: "Greek Yogurt (Non-Fat)",
    query: "greek yogurt",
    category: ["fatloss", "muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&q=80",
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    highlight: "High protein, ultra-low calorie",
  },
  {
    name: "Salmon Fillet",
    query: "salmon",
    category: ["muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&q=80",
    calories: 208,
    protein: 20,
    carbs: 0,
    fat: 13,
    highlight: "Omega-3 + Vitamin D & B12",
  },
  {
    name: "Spinach (Raw)",
    query: "spinach",
    category: ["fatloss", "maintenance"],
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80",
    calories: 23,
    protein: 2.9,
    carbs: 3.6,
    fat: 0.4,
    highlight: "High Iron, Vitamin A & Vitamin C",
  },
  {
    name: "Lentils (Cooked Dal)",
    query: "lentils",
    category: ["fatloss", "muscle", "maintenance"],
    image: "https://images.unsplash.com/photo-1585996557189-3f4616c17d47?w=500&q=80",
    calories: 116,
    protein: 9,
    carbs: 20,
    fat: 0.4,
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
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero Section */}
      <section className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Global Food & Gym Nutrition Database
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
              Know Every Calorie, Protein & Vitamin You Eat
            </h1>
            <p className="mt-3 text-zinc-400">
              Search millions of world foods, adjust your exact quantity in grams, and see how every meal fuels your gym goals.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                <Search className="h-4 w-4" />
                Search All World Foods
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
              >
                Daily Vitamin Guide
              </Link>
            </div>
          </div>

          {/* Male / Female Toggle */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 md:w-80">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Your Gym Profile
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => setGender("male")}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  gender === "male"
                    ? "bg-emerald-500 text-zinc-950"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                Male
              </button>
              <button
                onClick={() => setGender("female")}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  gender === "female"
                    ? "bg-emerald-500 text-zinc-950"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                Female
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-300">{gymTip}</p>
          </div>
        </div>
      </section>

      {/* Goal Filter */}
      <section className="mt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Dumbbell className="h-5 w-5 text-emerald-400" />
            Best Foods for Your Goal (Per 100g)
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
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  goal === g.id
                    ? "bg-emerald-500 text-zinc-950"
                    : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Food Cards Grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredFoods.map((food) => (
            <Link
              key={food.name}
              href={`/search?q=${encodeURIComponent(food.query)}`}
              className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 transition hover:border-emerald-500/60"
            >
              <div className="h-40 w-full overflow-hidden bg-zinc-800">
                <img
                  src={food.image}
                  alt={food.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-white group-hover:text-emerald-400">
                  {food.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">{food.highlight}</p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-zinc-950 p-2">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Flame className="h-3 w-3 text-amber-400" /> Calories
                    </span>
                    <p className="mt-0.5 font-bold text-white">{food.calories} kcal</p>
                  </div>
                  <div className="rounded-lg bg-zinc-950 p-2">
                    <span className="text-zinc-400">Protein</span>
                    <p className="mt-0.5 font-bold text-emerald-400">{food.protein} g</p>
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