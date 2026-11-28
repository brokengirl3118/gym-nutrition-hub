import Link from "next/link";
import { Pill, ArrowRight } from "lucide-react";

const VITAMINS = [
  { name: "Vitamin A", male: "900 mcg", female: "700 mcg", benefit: "Vision, immunity & cell repair", topFood: "sweet potato" },
  { name: "Vitamin B12", male: "2.4 mcg", female: "2.4 mcg", benefit: "Red blood cells & workout energy", topFood: "salmon" },
  { name: "Vitamin C", male: "90 mg", female: "75 mg", benefit: "Joint collagen & immune recovery", topFood: "orange" },
  { name: "Vitamin D", male: "15 mcg", female: "15 mcg", benefit: "Testosterone support & bone strength", topFood: "egg" },
  { name: "Iron", male: "8 mg", female: "18 mg", benefit: "Oxygen delivery & gym stamina", topFood: "spinach" },
  { name: "Zinc", male: "11 mg", female: "8 mg", benefit: "Muscle protein synthesis & recovery", topFood: "pumpkin seeds" },
  { name: "Magnesium", male: "400 mg", female: "310 mg", benefit: "Deep sleep & prevents muscle cramps", topFood: "almonds" },
  { name: "Calcium", male: "1000 mg", female: "1000 mg", benefit: "Bone density & muscle contractions", topFood: "paneer" },
];

export default function VitaminsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="neon-card rounded-2xl p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-emerald-300 md:text-3xl">
          <Pill className="h-7 w-7 text-emerald-400" />
          Gym Vitamins & Minerals Guide
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Daily Male & Female targets and the best natural world foods to hit them.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {VITAMINS.map((v) => (
          <div key={v.name} className="neon-card flex flex-col justify-between rounded-2xl p-5">
            <div>
              <h2 className="text-lg font-bold text-emerald-300">{v.name}</h2>
              <p className="mt-1 text-xs text-zinc-400">{v.benefit}</p>
              <div className="mt-4 space-y-1.5 rounded-xl border border-emerald-500/20 bg-black/70 p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Male RDA:</span>
                  <span className="font-bold text-emerald-400">{v.male}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Female RDA:</span>
                  <span className="font-bold text-emerald-400">{v.female}</span>
                </div>
              </div>
            </div>

            <Link
              href={`/search?q=${encodeURIComponent(v.topFood)}`}
              className="mt-4 inline-flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
            >
              <span>Top Source: {v.topFood}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}