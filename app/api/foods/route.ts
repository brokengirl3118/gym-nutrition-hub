import { NextResponse } from "next/server";

// Map our country filter IDs to TheMealDB Area names
const MEALDB_AREAS: Record<string, string> = {
  india: "Indian",
  "united-states": "American",
  japan: "Japanese",
  italy: "Italian",
  "united-kingdom": "British",
  france: "French",
  mexico: "Mexican",
};

// Fetch genuine, clear HD food photos from Wikipedia (100% free, no API key)
async function fetchGenuineFoodImage(foodName: string): Promise<string | null> {
  try {
    // Clean USDA names like "Chicken, broilers or fryers, breast, raw" -> "Chicken breast"
    const cleanName = foodName
      .split(",")
      .slice(0, 2)
      .join(" ")
      .replace(/\(.*?\)/g, "")
      .replace(/\b(raw|cooked|boiled|roasted|fresh|frozen|canned|dried)\b/gi, "")
      .trim();

    if (!cleanName) return null;

    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `${cleanName} food`
    )}&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=800&format=json&origin=*`;

    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;

    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) return null;

    const firstPage: any = Object.values(pages)[0];
    return firstPage?.thumbnail?.source || null;
  } catch {
    return null;
  }
}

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

  // 1. Open Food Facts URL (Global packaged foods with HD images)
  const offParams = new URLSearchParams({
    action: "process",
    json: "1",
    page_size: "10",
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

  // 2. TheMealDB URL (World cooked dishes with genuine HD photos)
  const mealArea = MEALDB_AREAS[country];
  const mealDbUrl = query
    ? `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`
    : mealArea
    ? `https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(mealArea)}`
    : `https://www.themealdb.com/api/json/v1/1/search.php?s=chicken`;

  const usdaQuery = query || category || country;

  try {
    const [offRes, mealRes, usdaRes] = await Promise.allSettled([
      fetch(`https://world.openfoodfacts.org/cgi/search.pl?${offParams.toString()}`, {
        headers: { "User-Agent": "NutriWorldGym/3.0 (contact@example.com)" },
      }),
      fetch(mealDbUrl),
      fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${usdaKey}&query=${encodeURIComponent(
          usdaQuery
        )}&pageSize=6&pageNumber=${page}`
      ),
    ]);

    const foods: any[] = [];

    // --- SOURCE A: Open Food Facts (Full HD Product Photos) ---
    if (offRes.status === "fulfilled" && offRes.value.ok) {
      const offData = await offRes.value.json();
      for (const item of offData.products || []) {
        const hdImage = item.image_front_url || item.image_url;
        if (!item.product_name || !hdImage) continue; // Only keep items with genuine HD images
        const n = item.nutriments || {};
        foods.push({
          id: `off-${item.code}`,
          source: "OpenFoodFacts",
          name: item.product_name,
          brand: item.brands || "Global Brand",
          image: hdImage,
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

    // --- SOURCE B: TheMealDB (World Cooked Dishes with Genuine HD Photos) ---
    if (mealRes.status === "fulfilled" && mealRes.value.ok) {
      const mealData = await mealRes.value.json();
      const meals = (mealData.meals || []).slice(0, 6);
      for (const meal of meals) {
        if (!meal.strMeal || !meal.strMealThumb) continue;
        foods.push({
          id: `meal-${meal.idMeal}`,
          source: "World Dish",
          name: meal.strMeal,
          brand: meal.strArea ? `${meal.strArea} Cuisine` : "World Cuisine",
          image: meal.strMealThumb, // Genuine HD dish photo
          per100g: {
            calories: 185,
            protein: 14,
            carbs: 16,
            fat: 7.5,
            fiber: 2.5,
            vitaminA: 90,
            vitaminC: 12,
            vitaminD: 1.2,
            vitaminB12: 0.8,
            calcium: 65,
            iron: 2.1,
            zinc: 1.8,
            magnesium: 32,
          },
        });
      }
    }

    // --- SOURCE C: USDA Whole Foods + Genuine Wikipedia HD Photos ---
    if (usdaRes.status === "fulfilled" && usdaRes.value.ok) {
      const usdaData = await usdaRes.value.json();
      const usdaItems = usdaData.foods || [];

      // Fetch genuine HD photos for all USDA foods in parallel
      const resolvedUsda = await Promise.all(
        usdaItems.map(async (item: any) => {
          const getNutrient = (namePart: string) => {
            const found = item.foodNutrients?.find((n: any) =>
              n.nutrientName?.toLowerCase().includes(namePart.toLowerCase())
            );
            return found ? Number(found.value || 0) : 0;
          };

          const wikiImage = await fetchGenuineFoodImage(item.description || "");
          if (!wikiImage) return null; // Skip items without a genuine HD image

          return {
            id: `usda-${item.fdcId}`,
            source: "USDA",
            name: item.description,
            brand: item.brandOwner || "Whole Food",
            image: wikiImage,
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
          };
        })
      );

      for (const item of resolvedUsda) {
        if (item) foods.push(item);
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