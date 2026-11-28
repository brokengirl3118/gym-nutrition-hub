export default function AboutPage() {
  const rdaRows = [
    { nutrient: "Vitamin A", male: "900 mcg", female: "700 mcg", role: "Vision & immune health" },
    { nutrient: "Vitamin C", male: "90 mg", female: "75 mg", role: "Recovery & collagen synthesis" },
    { nutrient: "Vitamin D", male: "15 mcg", female: "15 mcg", role: "Bone strength & hormone support" },
    { nutrient: "Vitamin B12", male: "2.4 mcg", female: "2.4 mcg", role: "Energy metabolism & nerve function" },
    { nutrient: "Calcium", male: "1,000 mg", female: "1,000 mg", role: "Bone density & muscle contraction" },
    { nutrient: "Iron", male: "8 mg", female: "18 mg", role: "Oxygen transport & stamina" },
    { nutrient: "Zinc", male: "11 mg", female: "8 mg", role: "Muscle repair & immunity" },
    { nutrient: "Magnesium", male: "400 mg", female: "310 mg", role: "Sleep quality & muscle recovery" },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold text-white">About NutriWorld Gym</h1>
      <p className="mt-3 text-zinc-400">
        NutriWorld Gym is a free global food nutrition explorer built for male and female gym-goers. Search whole foods and packaged products worldwide, enter the exact grams you eat, and instantly see calories, protein, macros, and essential micronutrients.
      </p>

      <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
        <h2 className="text-lg font-bold text-white">
          Daily Vitamin & Mineral Targets (Adults 19–50)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-4">Nutrient</th>
                <th className="py-2 pr-4">Male Target</th>
                <th className="py-2 pr-4">Female Target</th>
                <th className="py-2">Gym Benefit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-zinc-200">
              {rdaRows.map((row) => (
                <tr key={row.nutrient}>
                  <td className="py-2.5 pr-4 font-medium text-white">{row.nutrient}</td>
                  <td className="py-2.5 pr-4 text-emerald-400">{row.male}</td>
                  <td className="py-2.5 pr-4 text-emerald-400">{row.female}</td>
                  <td className="py-2.5 text-zinc-400">{row.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-sm text-zinc-400">
        <h2 className="text-base font-bold text-white">Data Sources & Disclaimer</h2>
        <p className="mt-2">
          Nutrition values are fetched live from the <strong>USDA FoodData Central</strong> database (whole foods & micronutrients) and <strong>Open Food Facts</strong> (global packaged foods & images). Information is for general fitness and educational purposes only and is not medical advice.
        </p>
      </section>
    </main>
  );
}