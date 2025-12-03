export interface NutritionData {
  productName: string;
  barcode: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  timestamp: number;
}

export interface DailyConsumption {
  date: string; // YYYY-MM-DD format
  items: NutritionData[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

const STORAGE_KEY = "caltrack_daily_consumption";

export function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

export function getTodayConsumption(): DailyConsumption {
  const today = getTodayDate();
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return {
      date: today,
      items: [],
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
    };
  }

  const data: DailyConsumption = JSON.parse(stored);

  // If stored data is from a different day, start fresh
  if (data.date !== today) {
    return {
      date: today,
      items: [],
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
    };
  }

  return data;
}

export function addFoodItem(item: NutritionData): DailyConsumption {
  const consumption = getTodayConsumption();

  consumption.items.push(item);
  consumption.totalCalories += item.calories;
  consumption.totalProtein += item.protein;
  consumption.totalCarbs += item.carbs;
  consumption.totalFat += item.fat;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(consumption));

  return consumption;
}

export function removeFoodItem(timestamp: number): DailyConsumption {
  const consumption = getTodayConsumption();

  const itemIndex = consumption.items.findIndex((i) => i.timestamp === timestamp);
  if (itemIndex === -1) return consumption;

  const item = consumption.items[itemIndex];
  consumption.items.splice(itemIndex, 1);
  consumption.totalCalories -= item.calories;
  consumption.totalProtein -= item.protein;
  consumption.totalCarbs -= item.carbs;
  consumption.totalFat -= item.fat;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(consumption));

  return consumption;
}

export function clearTodayConsumption(): void {
  const today = getTodayDate();
  const freshData: DailyConsumption = {
    date: today,
    items: [],
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(freshData));
}
