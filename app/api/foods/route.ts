import { NextResponse } from "next/server";

// Smart fallback photos for USDA & whole foods (which don't include images)
function getFallbackImage(name: string, category: string): string {
  const text = `${name} ${category}`.toLowerCase();

  if (text.includes("chicken") || text.includes("turkey") || text.includes("poultry"))
    return "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&q=80";
  if (text.includes("beef") || text.includes("steak") || text.includes("pork") || text.includes("meat") || text.includes("lamb"))
    return "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&q=80";
  if (text.includes("fish") || text.includes("salmon") || text.includes("tuna") || text.includes("shrimp") || text.includes("seafood") || text.includes("paella"))
    return "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&q=80";
  if (text.includes("egg"))
    return "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=500&q=80";
  if (text.includes("paneer") || text.includes("cheese") || text.includes("curd"))
    return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&q=80";
  if (text.includes("milk") || text.includes("yogurt") || text.includes("dair"))
    return "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&q=80";
  if (text.includes("oat") || text.includes("cereal") || text.includes("grain") || text.includes("rice") || text.includes("wheat") || text.includes("bread"))
    return "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500&q=80";
  if (text.includes("fruit") || text.includes("apple") || text.includes("banana") || text.includes("berry") || text.includes("mango") || text.includes("orange"))
    return "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&q=80";
  if (text.includes("veg") || text.includes("spinach") || text.includes("salad") || text.includes("broccoli") || text.includes("potato"))
    return "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80";
  if (text.includes("nut") || text.includes("almond") || text.includes("peanut") || text.includes("seed"))
    return "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=500&q=80";
  if (text.includes("lentil") || text.includes("dal") || text.includes("bean") || text.includes("chickpea"))
    return "https://images.unsplash.com/photo-1585996557189-3f4616c17d47?w=500&q=80";

  // Default healthy food bowl photo
  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80";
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
    const [offRes, usdaRes] = await Promise.allSettled([
      fetch(`https://world.openfoodfacts.org/cgi/search.pl?${offParams.toString()}`, {
        headers: {
          "User-Agent": "NutriWorldGym/2.0 (contact@example.com)",
        },
      }),
      fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${usdaKey}&query=${encodeURIComponent(
          usdaQuery
        )}&pageSize=8&pageNumber=${page}`
      ),
    ]);

    const foods: any[] = [];

    // 1. Open Food Facts FIRST (real product photos from around the world)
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
          image:
            item.image_front_small_url ||
            item.image_url ||
            getFallbackImage(item.product_name, category),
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

    // 2. USDA Whole Foods (with smart matching food photos)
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
          image: getFallbackImage(item.description || "", category),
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

    return NextResponse.json({ foods, page });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch global food data" },
      { status: 500 }
    );
  }
}