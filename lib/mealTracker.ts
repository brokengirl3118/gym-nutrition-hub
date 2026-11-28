import { supabase } from "./supabase";
import { pushNotification } from "./notifications";

export interface LoggedFood {
  logId: string;
  name: string;
  grams: number;
  addedAt: string;
  nutrients: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    vitaminA: number;
    vitaminC: number;
    vitaminD: number;
    vitaminB12: number;
    calcium: number;
    iron: number;
    zinc: number;
    magnesium: number;
  };
}

let memoryFoods: LoggedFood[] = [];
let activeUserId: string | null = null;

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("meal-tracker-updated"));
  }
}

export async function syncMealTrackerUser(userId: string | null) {
  activeUserId = userId;
  if (!userId || !supabase) {
    memoryFoods = [];
    notifyUpdate();
    return;
  }

  const { data } = await supabase
    .from("user_meals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  memoryFoods = (data || []).map((row: any) => ({
    logId: row.log_id,
    name: row.name,
    grams: Number(row.grams),
    addedAt: row.added_at,
    nutrients: row.nutrients,
  }));
  notifyUpdate();
}

export function getLoggedFoods(): LoggedFood[] {
  return memoryFoods;
}

export function addLoggedFood(
  item: Omit<LoggedFood, "logId" | "addedAt">
): LoggedFood[] {
  const newItem: LoggedFood = {
    ...item,
    logId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    addedAt: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  memoryFoods = [newItem, ...memoryFoods];
  notifyUpdate();

  pushNotification(
    "Food Added to Tracker",
    `${newItem.name} (${Math.round(newItem.nutrients.calories)} kcal, ${newItem.nutrients.protein.toFixed(1)}g protein)`,
    "meal"
  );

  // Save to Supabase ONLY when logged in with Google (Guest mode saves nothing)
  if (activeUserId && supabase) {
    supabase
      .from("user_meals")
      .insert({
        user_id: activeUserId,
        log_id: newItem.logId,
        name: newItem.name,
        grams: newItem.grams,
        added_at: newItem.addedAt,
        nutrients: newItem.nutrients,
      })
      .then();
  }

  return memoryFoods;
}

export function removeLoggedFood(logId: string): LoggedFood[] {
  memoryFoods = memoryFoods.filter((item) => item.logId !== logId);
  notifyUpdate();

  pushNotification(
    "Food Removed",
    "An item was removed from your daily tracker.",
    "meal"
  );

  if (activeUserId && supabase) {
    supabase
      .from("user_meals")
      .delete()
      .eq("user_id", activeUserId)
      .eq("log_id", logId)
      .then();
  }

  return memoryFoods;
}

export function clearLoggedFoods(): void {
  memoryFoods = [];
  notifyUpdate();

  pushNotification(
    "Tracker Cleared",
    "All logged foods for today were cleared.",
    "meal"
  );

  if (activeUserId && supabase) {
    supabase.from("user_meals").delete().eq("user_id", activeUserId).then();
  }
}