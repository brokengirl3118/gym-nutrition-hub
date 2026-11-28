"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { UtensilsCrossed, ArrowUpRight, Sparkles, Clock } from "lucide-react";

interface DietItem {
  name: string;
  query: string;
  benefit: string;
  details: string;
  timing: string;
}

interface SubGroup {
  title: string;
  items: DietItem[];
}

interface DietCategory {
  id: string;
  title: string;
  subtitle: string;
  badgeColor: string;
  groups: SubGroup[];
}

const AUTO_TIMED_PLAN = [
  {
    slot: "Morning (7–9 AM)",
    hours: [5, 10],
    meal: "Oats (Oatmeal) + Whole Eggs or Paneer + Banana + Black Coffee / Green Tea",
  },
  {
    slot: "Mid-Morning (10:30–12 PM)",
    hours: [10, 12],
    meal: "Greek Yogurt or Curd (Dahi) + Almonds, Walnuts & Apple / Blueberries",
  },
  {
    slot: "Lunch (1–3 PM)",
    hours: [12, 16],
    meal: "Chicken Breast / Soya Chunks / Dal + Brown or Basmati Rice / Multigrain Roti + Spinach & Broccoli + Buttermilk",
  },
  {
    slot: "Pre-Workout (4–6 PM)",
    hours: [16, 18],
    meal: "Banana or Sweet Potato + Black Coffee + Low-Fiber Energy Bar",
  },
  {
    slot: "Post-Workout (6–8 PM)",
    hours: [18, 20],
    meal: "Whey Protein Shake or Egg Whites + White Rice / Roasted Chana + Water",
  },
  {
    slot: "Dinner (8–10 PM)",
    hours: [20, 22],
    meal: "Salmon / Tofu / Paneer + Quinoa or Whole-Wheat Roti + Bell Peppers & Cucumber Salad",
  },
  {
    slot: "Before Bed (10 PM+)",
    hours: [22, 24],
    meal: "Casein Protein Shake or Cottage Cheese / Low-Fat Milk for overnight recovery",
  },
];

const DAILY_DIET_DATA: DietCategory[] = [
  {
    id: "proteins",
    title: "Lean Proteins",
    subtitle:
      "Essential amino acids for muscle repair, strength, and lean mass growth.",
    badgeColor: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    groups: [
      {
        title: "Poultry & Meat",
        items: [
          { name: "Chicken Breast", query: "chicken breast", benefit: "31g protein / 100g", details: "Ultra-lean complete protein with minimal saturated fat; the gold standard for muscle building and cutting.", timing: "Lunch / Post-Workout" },
          { name: "Turkey Breast", query: "turkey breast", benefit: "29g protein / 100g", details: "Very low-calorie, high-protein poultry rich in B-vitamins and selenium for recovery.", timing: "Lunch / Dinner" },
          { name: "Lean Ground Beef", query: "lean ground beef", benefit: "Rich in Creatine & Iron", details: "90%+ lean beef supplies complete protein, natural creatine, zinc, and vitamin B12 for strength.", timing: "Post-Workout / Dinner" },
          { name: "Sirloin Steak", query: "sirloin steak", benefit: "High Zinc & B12", details: "Lean cut of red meat that supports testosterone production, red blood cells, and muscle recovery.", timing: "Dinner" },
          { name: "Pork Tenderloin", query: "pork tenderloin", benefit: "Lean & High Thiamine", details: "As lean as chicken breast and packed with vitamin B1 (thiamine) for energy metabolism.", timing: "Lunch / Dinner" },
        ],
      },
      {
        title: "Fish & Seafood",
        items: [
          { name: "Salmon", query: "salmon", benefit: "Omega-3 + Vitamin D", details: "High-protein fatty fish that reduces joint inflammation and supports heart and hormone health.", timing: "Lunch / Dinner" },
          { name: "Tuna", query: "tuna", benefit: "Ultra-Lean Protein", details: "Almost pure protein with virtually zero carbs or fat—ideal for fat-loss phases.", timing: "Lunch / Snack" },
          { name: "Tilapia", query: "tilapia", benefit: "Light & Mild White Fish", details: "Easy-to-digest lean protein source that fits cleanly into low-calorie meal prep.", timing: "Lunch / Dinner" },
          { name: "Cod", query: "cod", benefit: "Low-Fat + Iodine", details: "Flaky white fish rich in lean protein, vitamin B12, and iodine for thyroid health.", timing: "Dinner" },
          { name: "Mackerel", query: "mackerel", benefit: "Omega-3 Powerhouse", details: "Nutrient-dense oily fish loaded with EPA/DHA fatty acids, vitamin D, and magnesium.", timing: "Lunch / Dinner" },
          { name: "Shrimp", query: "shrimp", benefit: "Low-Calorie Protein", details: "High protein-to-calorie ratio with selenium and astaxanthin antioxidants.", timing: "Lunch / Dinner" },
        ],
      },
      {
        title: "Eggs & Dairy",
        items: [
          { name: "Whole Eggs", query: "boiled egg", benefit: "Complete Amino Profile", details: "Contains high-bioavailability protein plus choline and vitamin D in the yolk for brain and hormone health.", timing: "Breakfast / Any Meal" },
          { name: "Egg Whites", query: "egg white", benefit: "Pure Fat-Free Protein", details: "100% pure, fast-digesting albumin protein with zero cholesterol and very few calories.", timing: "Breakfast / Post-Workout" },
          { name: "Greek Yogurt", query: "greek yogurt", benefit: "Protein + Probiotics", details: "Strained yogurt with double the protein of regular yogurt; supports gut health and satiety.", timing: "Snack / Breakfast" },
          { name: "Curd (Dahi)", query: "curd", benefit: "Gut Health & Calcium", details: "Traditional probiotic dairy that aids digestion, cools the body, and adds calcium and protein.", timing: "Lunch" },
          { name: "Paneer", query: "paneer", benefit: "Slow-Digesting Casein", details: "Indian cottage cheese high in casein protein and calcium—great for overnight muscle repair.", timing: "Lunch / Dinner" },
          { name: "Cottage Cheese", query: "cottage cheese", benefit: "Nighttime Recovery", details: "Low-fat, slow-releasing casein protein that keeps amino acids flowing while you sleep.", timing: "Before Bed / Snack" },
          { name: "Low-Fat Milk", query: "low fat milk", benefit: "Whey + Casein Blend", details: "Natural mix of fast and slow proteins with calcium, potassium, and vitamin D.", timing: "Post-Workout / Night" },
          { name: "Buttermilk", query: "buttermilk", benefit: "Light Hydration + Probiotics", details: "Low-calorie fermented drink that improves digestion and restores electrolytes.", timing: "With Lunch" },
        ],
      },
      {
        title: "Plant-Based",
        items: [
          { name: "Tofu", query: "tofu", benefit: "Complete Plant Protein", details: "Soy-based protein containing all 9 essential amino acids plus iron and calcium.", timing: "Lunch / Dinner" },
          { name: "Tempeh", query: "tempeh", benefit: "Fermented High-Protein Soy", details: "Denser and higher in protein than tofu, with gut-friendly fermentation and fiber.", timing: "Lunch / Dinner" },
          { name: "Soya Chunks", query: "soya chunks", benefit: "52g Protein / 100g Dry", details: "One of the highest-protein vegetarian foods available; budget-friendly and very low in fat.", timing: "Lunch / Post-Workout" },
          { name: "Lentils (Dal)", query: "lentils", benefit: "Protein + Iron & Fiber", details: "Staple legume delivering steady complex carbs, plant protein, folate, and iron.", timing: "Lunch / Dinner" },
          { name: "Chickpeas (Chana)", query: "chickpeas", benefit: "Sustained Energy + Protein", details: "Rich in fiber, manganese, and plant protein to keep hunger controlled.", timing: "Lunch / Snack" },
          { name: "Kidney Beans (Rajma)", query: "kidney beans", benefit: "High Fiber + Complex Carbs", details: "Slow-digesting legume packed with iron, potassium, and muscle-supporting protein.", timing: "Lunch" },
          { name: "Black Beans", query: "black beans", benefit: "Antioxidants + Magnesium", details: "Hearty legume offering plant protein, magnesium, and blood-sugar-stabilizing fiber.", timing: "Lunch / Dinner" },
          { name: "Pinto Beans", query: "pinto beans", benefit: "Folate + Plant Protein", details: "Creamy, nutrient-rich beans great for bulking bowls and steady energy.", timing: "Lunch / Dinner" },
          { name: "Sprouts", query: "moong sprouts", benefit: "Enzymes + Light Protein", details: "Germinated legumes with enhanced vitamin C, easier digestion, and fresh crunch.", timing: "Breakfast / Evening Snack" },
        ],
      },
    ],
  },
  {
    id: "carbs",
    title: "Carbohydrates (Energy)",
    subtitle:
      "Complex and fast-digesting glycogen fuel to power heavy gym sessions.",
    badgeColor: "bg-amber-50 text-amber-700 ring-amber-200",
    groups: [
      {
        title: "Grains & Breads",
        items: [
          { name: "Oats (Oatmeal)", query: "oats", benefit: "Slow-Release Energy", details: "Loaded with beta-glucan soluble fiber, magnesium, and steady carbs for long workouts.", timing: "Breakfast / Pre-Workout" },
          { name: "Brown Rice", query: "brown rice", benefit: "Whole-Grain Fiber", details: "Retains its bran and germ for extra magnesium, B-vitamins, and slower digestion.", timing: "Lunch / Dinner" },
          { name: "White Rice", query: "white rice", benefit: "Fast Glycogen Refill", details: "Easy on the stomach and digests quickly—ideal for refueling muscles right after training.", timing: "Post-Workout" },
          { name: "Basmati Rice", query: "basmati rice", benefit: "Lower GI Long-Grain", details: "Aromatic rice with a gentler blood sugar rise than standard white rice.", timing: "Lunch / Post-Workout" },
          { name: "Quinoa", query: "quinoa", benefit: "Complete Protein Grain", details: "Gluten-free seed-grain containing all essential amino acids, iron, and magnesium.", timing: "Lunch / Dinner" },
          { name: "Whole-Wheat Roti (Multigrain)", query: "whole wheat roti", benefit: "Sustained Complex Carbs", details: "Unrefined Indian flatbread providing fiber, B-vitamins, and steady energy without refined sugar.", timing: "Lunch / Dinner" },
          { name: "Whole-Grain Bread", query: "whole grain bread", benefit: "Quick Complex Carbs", details: "Convenient base for egg or peanut butter sandwiches before or after the gym.", timing: "Breakfast / Pre-Workout" },
          { name: "Whole-Grain Pasta", query: "whole grain pasta", benefit: "High-Volume Workout Fuel", details: "Dense complex carbs ideal for lifters trying to hit higher calorie targets for muscle gain.", timing: "Lunch / Pre-Workout" },
          { name: "Whole-Grain Cereal", query: "whole grain cereal", benefit: "Fortified Quick Energy", details: "Low-sugar whole-grain cereal fortified with iron and B-vitamins for fast pre-gym fuel.", timing: "Breakfast / Pre-Workout" },
        ],
      },
      {
        title: "Starchy Vegetables",
        items: [
          { name: "Sweet Potatoes", query: "sweet potato", benefit: "Vitamin A + Complex Carbs", details: "Nutrient-dense slow-digesting carb rich in beta-carotene, potassium, and fiber.", timing: "Pre-Workout / Lunch" },
          { name: "Regular Potatoes", query: "potato", benefit: "High Potassium & Satiety", details: "Ranks #1 on the satiety index and delivers more potassium than a banana for muscle function.", timing: "Post-Workout / Dinner" },
          { name: "Corn", query: "sweet corn", benefit: "Fiber + Eye Antioxidants", details: "Provides clean carbohydrate energy along with lutein and zeaxanthin.", timing: "Lunch / Snack" },
          { name: "Green Peas", query: "green peas", benefit: "Carb + Plant Protein Combo", details: "Starchy vegetable with a surprising boost of protein, vitamin K, and vitamin C.", timing: "Lunch / Dinner" },
        ],
      },
    ],
  },
  {
    id: "fats",
    title: "Healthy Fats",
    subtitle:
      "Essential fatty acids for hormone balance, joint lubrication, and vitamin absorption.",
    badgeColor: "bg-sky-50 text-sky-700 ring-sky-200",
    groups: [
      {
        title: "Nuts & Nut Butters",
        items: [
          { name: "Almonds", query: "almonds", benefit: "Vitamin E + Magnesium", details: "Crunchy monounsaturated fat source that protects cells from exercise stress.", timing: "Morning / Snack" },
          { name: "Walnuts", query: "walnuts", benefit: "Plant Omega-3 (ALA)", details: "Top nut for brain health and reducing post-workout inflammation.", timing: "Snack / Oats Topping" },
          { name: "Natural Peanut Butter", query: "peanut butter", benefit: "Calorie-Dense Bulking Fuel", details: "100% roasted peanuts (no added sugar/palm oil) packed with healthy fats and plant protein.", timing: "Breakfast / Shake" },
          { name: "Almond Butter", query: "almond butter", benefit: "Vitamin E + Healthy Fats", details: "Smooth, micronutrient-rich spread high in calcium, iron, and monounsaturated fats.", timing: "Breakfast / Snack" },
        ],
      },
      {
        title: "Seeds",
        items: [
          { name: "Chia Seeds", query: "chia seeds", benefit: "Fiber + Omega-3 + Hydration", details: "Absorbs water to keep you hydrated while supplying fiber, calcium, and omega-3s.", timing: "Oats / Smoothies" },
          { name: "Flax Seeds", query: "flax seeds", benefit: "Lignans + Omega-3", details: "Best eaten ground so your body absorbs its omega-3 fatty acids and digestive fiber.", timing: "Smoothies / Curd" },
          { name: "Sunflower Seeds", query: "sunflower seeds", benefit: "Vitamin E + Selenium", details: "Affordable seed rich in antioxidants that help muscles recover after hard sessions.", timing: "Salads / Snack" },
        ],
      },
      {
        title: "Oils & Whole Fats",
        items: [
          { name: "Olive Oil", query: "olive oil", benefit: "Heart-Healthy Monounsaturated", details: "Extra-virgin olive oil is rich in anti-inflammatory polyphenols—best for salads and light cooking.", timing: "Lunch / Dinner" },
          { name: "Avocado Oil", query: "avocado oil", benefit: "High Smoke-Point Cooking", details: "Neutral-tasting healthy fat that stays stable at high heat for grilling chicken or veggies.", timing: "Cooking" },
          { name: "Ghee", query: "ghee", benefit: "Fat-Soluble Vitamins + Butyrate", details: "Clarified butter rich in vitamins A, D, E, K and gut-supporting butyric acid; use in moderation.", timing: "Lunch / Dinner" },
          { name: "Avocados", query: "avocado", benefit: "Potassium + Fiber + Fats", details: "Creamy whole fruit loaded with oleic acid, potassium, and folate for cardiovascular health.", timing: "Breakfast / Lunch" },
          { name: "Olives", query: "olives", benefit: "Low-Calorie Healthy Fats", details: "Savory source of vitamin E and antioxidants that adds flavor to lean meals.", timing: "Salads / Snack" },
        ],
      },
    ],
  },
  {
    id: "produce",
    title: "Fruits & Vegetables",
    subtitle:
      "Vitamins, minerals, hydration, and antioxidants for immunity and recovery.",
    badgeColor: "bg-violet-50 text-violet-700 ring-violet-200",
    groups: [
      {
        title: "Fruits",
        items: [
          { name: "Bananas", query: "banana", benefit: "Fast Carbs + Potassium", details: "Classic pre-workout fruit that prevents muscle cramps and delivers quick energy.", timing: "Pre/Post-Workout" },
          { name: "Apples", query: "apple", benefit: "Pectin Fiber + Crunch", details: "Low-calorie, filling fruit that stabilizes blood sugar and supports gut bacteria.", timing: "Mid-Day Snack" },
          { name: "Blueberries", query: "blueberries", benefit: "Top Recovery Antioxidants", details: "Packed with anthocyanins that help reduce muscle soreness after heavy training.", timing: "Oats / Post-Workout" },
          { name: "Strawberries", query: "strawberries", benefit: "High Vitamin C, Low Cal", details: "Sweet, low-sugar berry that supports collagen synthesis for healthy tendons and joints.", timing: "Breakfast / Snack" },
          { name: "Oranges", query: "orange", benefit: "Vitamin C + Hydration", details: "Boosts immune defense and enhances iron absorption when paired with meals.", timing: "Daytime Snack" },
          { name: "Grapes", query: "grapes", benefit: "Quick Natural Sugars", details: "Fast-digesting carbs plus resveratrol antioxidants for quick glycogen replenishment.", timing: "Post-Workout" },
          { name: "Papaya", query: "papaya", benefit: "Papain Digestive Enzyme", details: "Helps break down high-protein gym diets smoothly while providing vitamin A and C.", timing: "Breakfast / Post-Meal" },
          { name: "Watermelon", query: "watermelon", benefit: "Citrulline + Hydration", details: "Over 90% water and naturally contains L-citrulline, which supports blood flow and pump.", timing: "Pre/Post-Workout" },
          { name: "Pears", query: "pear", benefit: "High Soluble Fiber", details: "Gentle, fiber-rich fruit that keeps digestion smooth and appetite satisfied.", timing: "Snack" },
          { name: "Peaches", query: "peach", benefit: "Vitamins A & C + Light", details: "Hydrating, low-calorie stone fruit great for cutting phases.", timing: "Snack" },
        ],
      },
      {
        title: "Vegetables",
        items: [
          { name: "Spinach", query: "spinach", benefit: "Iron + Nitrates + Folate", details: "Leafy green powerhouse that supports blood flow, oxygen delivery, and bone strength.", timing: "Any Meal" },
          { name: "Broccoli", query: "broccoli", benefit: "Vitamin C, K & Fiber", details: "Cruciferous gym staple that supports detoxification, immunity, and fullness.", timing: "Lunch / Dinner" },
          { name: "Kale", query: "kale", benefit: "Micronutrient Dense", details: "Loaded with vitamins A, C, K, and calcium for minimal calories.", timing: "Salads / Smoothies" },
          { name: "Bell Peppers", query: "bell pepper", benefit: "Ultra-High Vitamin C", details: "Contains even more vitamin C per gram than oranges—great for joint collagen.", timing: "Stir-Fries / Salads" },
          { name: "Asparagus", query: "asparagus", benefit: "Folate + Natural Diuretic", details: "Low-calorie spear veggie popular in physique prep to reduce water retention.", timing: "Lunch / Dinner" },
          { name: "Cauliflower", query: "cauliflower", benefit: "Low-Carb Volume", details: "High-fiber cruciferous veggie great for adding meal volume during fat loss.", timing: "Lunch / Dinner" },
          { name: "Green Beans", query: "green beans", benefit: "Light Fiber + Vitamins", details: "Easy-to-prep side vegetable that pairs cleanly with chicken, fish, or tofu.", timing: "Lunch / Dinner" },
          { name: "Carrots", query: "carrot", benefit: "Beta-Carotene (Vitamin A)", details: "Supports eye health, skin, and immune recovery with a natural sweet crunch.", timing: "Snack / Lunch" },
          { name: "Cucumbers", query: "cucumber", benefit: "95% Water + Refreshing", details: "Virtually zero-calorie hydration and crunch to keep you full on a cut.", timing: "Salads / Snack" },
          { name: "Tomatoes", query: "tomato", benefit: "Lycopene + Vitamin C", details: "Antioxidant-rich base for curries, omelets, and salads that supports heart health.", timing: "Any Meal" },
          { name: "Mushrooms", query: "mushrooms", benefit: "B-Vitamins + Selenium", details: "Savory, low-calorie fungus that adds umami flavor and trace minerals.", timing: "Omelets / Dinner" },
          { name: "Onions", query: "onion", benefit: "Prebiotics + Quercetin", details: "Feeds healthy gut bacteria and adds anti-inflammatory compounds to everyday cooking.", timing: "Any Meal" },
        ],
      },
    ],
  },
  {
    id: "snacks",
    title: "Common Gym Snacks & Drinks",
    subtitle:
      "Targeted pre-workout energy, fast post-workout recovery, and session hydration.",
    badgeColor: "bg-rose-50 text-rose-700 ring-rose-200",
    groups: [
      {
        title: "Pre/Post-Workout",
        items: [
          { name: "Whey Protein Shake", query: "whey protein", benefit: "Fast-Absorbing Leucine", details: "Rapidly delivers 24–25g of complete protein right after lifting to trigger muscle protein synthesis.", timing: "Post-Workout" },
          { name: "Casein Protein Shake", query: "casein protein", benefit: "Slow 6–8 Hour Release", details: "Thick, slow-digesting milk protein that prevents muscle breakdown overnight.", timing: "Before Bed" },
          { name: "Black Coffee", query: "black coffee", benefit: "Zero-Calorie Caffeine", details: "Natural pre-workout that sharpens focus, lowers perceived effort, and boosts fat oxidation.", timing: "30 min Pre-Workout" },
          { name: "Green Tea", query: "green tea", benefit: "L-Theanine + Catechins", details: "Provides calm, jitter-free energy along with EGCG antioxidants for metabolism.", timing: "Morning / Afternoon" },
          { name: "Hummus with Raw Veggies", query: "hummus", benefit: "Fiber + Healthy Fats", details: "Chickpea and tahini dip paired with carrots or cucumbers for steady, clean snacking.", timing: "Evening Snack" },
          { name: "Roasted Chana", query: "roasted chana", benefit: "Crunchy Plant Protein", details: "Budget-friendly Indian gym snack packed with fiber, iron, and oil-free protein.", timing: "Evening Snack" },
          { name: "Low-Fiber Energy Bars", query: "energy bar", benefit: "Fast Digesting Fuel", details: "Quick carbs without heavy fiber so your stomach stays light during intense training.", timing: "30–45 min Pre-Workout" },
        ],
      },
      {
        title: "Hydration",
        items: [
          { name: "Water", query: "water", benefit: "Core Performance Fuel", details: "Even 2% dehydration drops strength and focus; aim for steady intake all day and during training.", timing: "All Day" },
          { name: "Electrolyte / Sports Drinks", query: "electrolyte drink", benefit: "Sodium, Potassium & Carbs", details: "Replaces sweat minerals and prevents cramps during intense or sweaty sessions lasting over 60 minutes.", timing: "Intra-Workout (>60 min)" },
        ],
      },
    ],
  },
];

export default function DailyDietPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [showAutoPlan, setShowAutoPlan] = useState<boolean>(true);
  const [currentHour, setCurrentHour] = useState<number>(12);

  useEffect(() => {
    setCurrentHour(new Date().getHours());
  }, []);

  const visibleCategories =
    activeTab === "all"
      ? DAILY_DIET_DATA
      : DAILY_DIET_DATA.filter((c) => c.id === activeTab);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Auto Diet by Meal Time */}
      <section className="mb-8 rounded-3xl border border-pink-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Clock className="h-5 w-5 text-pink-500" />
              Auto Diet Suggestion by Meal Time
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Automatically highlights what to eat right now based on your local time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAutoPlan((v) => !v)}
            className="rounded-xl bg-pink-50 px-4 py-2 text-xs font-bold text-pink-600 ring-1 ring-pink-200 transition hover:bg-pink-100"
          >
            {showAutoPlan ? "Hide Auto Schedule" : "Show Auto Schedule"}
          </button>
        </div>

        {showAutoPlan && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AUTO_TIMED_PLAN.map((slot) => {
              const isNow =
                currentHour >= slot.hours[0] && currentHour < slot.hours[1];
              return (
                <div
                  key={slot.slot}
                  className={`rounded-2xl border p-4 transition ${
                    isNow
                      ? "border-pink-400 bg-pink-50/70 shadow-sm"
                      : "border-slate-200 bg-slate-50/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {slot.slot}
                    </span>
                    {isNow && (
                      <span className="rounded-full bg-pink-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        RIGHT NOW
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {slot.meal}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Header */}
      <section className="rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm md:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600 ring-1 ring-pink-200">
          <Sparkles className="h-3.5 w-3.5" />
          Complete Gym Nutrition Blueprint
        </span>
        <h1 className="mt-3 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 md:text-4xl">
          <UtensilsCrossed className="h-7 w-7 text-pink-500" />
          Daily Gym Diet Guide
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
          A standard daily gym diet revolves around whole foods grouped by{" "}
          <strong className="text-slate-900">protein for muscle repair</strong>,{" "}
          <strong className="text-slate-900">
            complex carbohydrates for training energy
          </strong>
          ,{" "}
          <strong className="text-slate-900">
            healthy fats for hormone support
          </strong>
          , and{" "}
          <strong className="text-slate-900">micronutrients for recovery</strong>.
          Click any food to calculate its exact calories and vitamins.
        </p>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "all"
                ? "bg-pink-500 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            All Categories
          </button>
          {DAILY_DIET_DATA.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === cat.id
                  ? "bg-pink-500 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>
      </section>

      {/* Diet Sections */}
      <div className="mt-10 space-y-12">
        {visibleCategories.map((category) => (
          <section key={category.id} className="space-y-6">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-xl font-extrabold text-slate-900 md:text-2xl">
                {category.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{category.subtitle}</p>
            </div>

            {category.groups.map((group) => (
              <div key={group.title} className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-pink-600">
                  {group.title}
                </h3>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item) => (
                    <Link
                      key={item.name}
                      href={`/foods?q=${encodeURIComponent(item.query)}`}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-pink-300 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-base font-bold text-slate-900 group-hover:text-pink-600">
                            {item.name}
                          </h4>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-pink-600" />
                        </div>

                        <span
                          className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${category.badgeColor}`}
                        >
                          {item.benefit}
                        </span>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600">
                          {item.details}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
                        <span className="font-medium text-slate-500">
                          Best Time:{" "}
                          <strong className="text-slate-700">
                            {item.timing}
                          </strong>
                        </span>
                        <span className="font-semibold text-pink-600">
                          Check Macros →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}