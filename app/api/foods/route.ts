import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "";
  const country = searchParams.get("country")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));

  if (!query && !country && !category) {
    return NextResponse.json({ foods: [], page });
  }

  const usdaKey = process.env.USDA_API_KEY || "DEMO_KEY";

  // Build Open Food Facts URL (supports global country + category + keyword + pagination)
  const offParams = new URLSearchParams({
    action: "process",
    json: "1",
    page_size: "12",
    page: String(page),
  });

  if (query) {
    offParams.set("search_terms", query);
    offParams.set("search_simple", "1");
  }

  let tagIndex = 0;
  if (country) {
    offParams.set(`tagtype_${tagIndex}`, "countries");
    offParams.set(`tag_contains_${tagIndex}`, "contains");
    offParams.set(`tag_${tagIndex}`, country);
    tagIndex++;
  }
  if (category) {
    offParams.set(`tagtype_${tagIndex}`, "categories");
    offParams.set(`tag_contains_${tagIndex}`, "contains");
    offParams.set(`tag_${tagIndex}`, category);
  }

  const usdaQuery = query || category || country;

  try {
    const [usdaRes, offRes] = await Promise.allSettled([
      fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${usdaKey}&query=${encodeURIComponent(
          usdaQuery
        )}&pageSize=8&pageNumber=${page}`
      ),
      fetch(`https://world.openfoodfacts.org/cgi/search.pl?${offParams.toString()}`, {
        headers: {
          "User-Agent": "NutriWorldGym/2.0 (contact@example.com)",
        },
      }),
    ]);

    const foods: any[] = [];

    // 1. USDA Whole Foods (Complete Vitamins & Minerals)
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

    // 2. Open Food Facts (All World Countries + Real Product Images)
    if (offRes.status === "fulfilled" && offRes.value.ok) {
      const offData = await offRes.value.json();
      for (const item of offData.products || []) {
        if (!item.product_name) continue;
        const n = item.nutriments || {};
        foods.push({
          id: `off-${item.code}`,
          source: "OpenFoodFacts",
          name: item.product_name,
          brand: item.brands || "World Brand",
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

    return NextResponse.json({ foods, page });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch global food data" },
      { status: 500 }
    );
  }
}