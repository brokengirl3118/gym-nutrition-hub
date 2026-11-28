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

const STORAGE_KEY = "nutriworld_daily_tracker";

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("meal-tracker-updated"));
  }
}

export function getLoggedFoods(): LoggedFood[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addLoggedFood(
  item: Omit<LoggedFood, "logId" | "addedAt">
): LoggedFood[] {
  const current = getLoggedFoods();
  const newItem: LoggedFood = {
    ...item,
    logId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    addedAt: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
  const updated = [newItem, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  notifyUpdate();
  return updated;
}

export function removeLoggedFood(logId: string): LoggedFood[] {
  const updated = getLoggedFoods().filter((item) => item.logId !== logId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  notifyUpdate();
  return updated;
}

export function clearLoggedFoods(): void {
  localStorage.removeItem(STORAGE_KEY);
  notifyUpdate();
}