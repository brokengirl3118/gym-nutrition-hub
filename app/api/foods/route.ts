import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json({ foods: [] });
  }

  const usdaKey = process.env.USDA_API_KEY || "DEMO_KEY";

  try {
    const [usdaRes, offRes] = await Promise.allSettled([
      fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${usdaKey}&query=${encodeURIComponent(
          query
        )}&pageSize=8`
      ),
      fetch(
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
          query
        )}&search_simple=1&action=process&json=1&page_size=8`,
        {
          headers: {
            "User-Agent": "GymNutritionHub/1.0 (contact@example.com)",
          },
        }
      ),
    ]);

    const foods: any[] = [];

    // 1. Parse USDA whole foods (rich vitamin & mineral data per 100g)
    if (usdaRes.status === "fulfilled" && usdaRes.value.ok) {
      const usdaData = await usdaRes.value.json();
      for (const item of usdaData.foods || []) {
        const getNutrient = (namePart: string) => {
          const found = item.foodNutrients?.find((n: any) =>
            n.nutrientName?.toLowerCase().includes(namePart.toLowerCase())
          );
          return found ? Number(found.value || 0) : 0;
        };

        foods.push({
          id: `usda-${item.fdcId}`,
          source: "USDA",
          name: item.description,
          brand: item.brandOwner || "Whole Food",
          image: null,
          per100g: {
            calories: getNutrient("Energy"),
            protein: getNutrient("Protein"),
            carbs: getNutrient("Carbohydrate"),
            fat: getNutrient("Total lipid"),
            fiber: getNutrient("Fiber"),
            vitaminA: getNutrient("Vitamin A"),
            vitaminC: getNutrient("Vitamin C"),
            vitaminD: getNutrient("Vitamin D"),
            vitaminB12: getNutrient("Vitamin B-12"),
            calcium: getNutrient("Calcium"),
            iron: getNutrient("Iron"),
            zinc: getNutrient("Zinc"),
            magnesium: getNutrient("Magnesium"),
          },
        });
      }
    }

    // 2. Parse Open Food Facts (global foods + real product images)
    if (offRes.status === "fulfilled" && offRes.value.ok) {
      const offData = await offRes.value.json();
      for (const item of offData.products || []) {
        if (!item.product_name) continue;
        const n = item.nutriments || {};
        foods.push({
          id: `off-${item.code}`,
          source: "OpenFoodFacts",
          name: item.product_name,
          brand: item.brands || "Global Brand",
          image: item.image_front_small_url || item.image_url || null,
          per100g: {
            calories: Number(n["energy-kcal_100g"] || 0),
            protein: Number(n.proteins_100g || 0),
            carbs: Number(n.carbohydrates_100g || 0),
            fat: Number(n.fat_100g || 0),
            fiber: Number(n.fiber_100g || 0),
            vitaminA: Number(n["vitamin-a_100g"] || 0) * 1000000,
            vitaminC: Number(n["vitamin-c_100g"] || 0) * 1000,
            vitaminD: Number(n["vitamin-d_100g"] || 0) * 1000000,
            vitaminB12: Number(n["vitamin-b12_100g"] || 0) * 1000000,
            calcium: Number(n.calcium_100g || 0) * 1000,
            iron: Number(n.iron_100g || 0) * 1000,
            zinc: Number(n.zinc_100g || 0) * 1000,
            magnesium: Number(n.magnesium_100g || 0) * 1000,
          },
        });
      }
    }

    return NextResponse.json({ foods });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch food data" },
      { status: 500 }
    );
  }
}