"use client";

import { useState, useEffect } from "react";
import { Scale, Loader2, CheckCircle2 } from "lucide-react";

function FoodAutoPicker({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: any;
  onSelect: (food: any) => void;
}) {
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (text.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/foods?q=${encodeURIComponent(text.trim())}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setSuggestions((data.foods || []).slice(0, 6));
        setOpen(true);
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  return (
    <div className="relative">
      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (selected) onSelect(null);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Type food name & select from list..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none"
        />
        {loading && <Loader2 className="absolute right-3.5 top-3.5 h-4 w-4 animate-spin text-pink-500" />}
      </div>

      {selected && (
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="truncate">Selected: {selected.name}</span>
        </div>
      )}

      {open && suggestions.length > 0 && !selected && (
        <div className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {suggestions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item);
                setText(item.name);
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-pink-50"
            >
              {item.image && (
                <img src={item.image} alt={item.name} className="h-9 w-9 rounded-lg object-cover" />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">{item.name}</p>
                <p className="text-[11px] text-slate-500">
                  {Number(item.per100g?.calories || 0).toFixed(0)} kcal • {Number(item.per100g?.protein || 0).toFixed(1)}g protein
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  const [foodA, setFoodA] = useState<any>(null);
  const [foodB, setFoodB] = useState<any>(null);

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
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 md:text-3xl">
          <Scale className="h-7 w-7 text-pink-500" />
          Compare Foods
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Type in both boxes and pick one food from each suggestion list to compare automatically.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <FoodAutoPicker label="First Food" selected={foodA} onSelect={setFoodA} />
          <FoodAutoPicker label="Second Food" selected={foodB} onSelect={setFoodB} />
        </div>
      </section>

      {foodA && foodB && (
        <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-3 border-b border-slate-200 pb-4 text-center text-sm font-bold">
            <div className="text-left text-slate-500">Nutrient (per 100g)</div>
            <div className="text-pink-600">{foodA.name}</div>
            <div className="text-sky-600">{foodB.name}</div>
          </div>

          <div className="divide-y divide-slate-100">
            {metrics.map((m) => {
              const valA = Number(foodA.per100g?.[m.key] || 0);
              const valB = Number(foodB.per100g?.[m.key] || 0);
              return (
                <div key={m.key} className="grid grid-cols-3 py-3 text-center text-sm">
                  <div className="text-left font-medium text-slate-700">{m.label}</div>
                  <div className={valA >= valB ? "font-extrabold text-emerald-600" : "text-slate-500"}>
                    {valA.toFixed(1)}
                  </div>
                  <div className={valB >= valA ? "font-extrabold text-emerald-600" : "text-slate-500"}>
                    {valB.toFixed(1)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}