"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTodayConsumption, removeFoodItem, type DailyConsumption, type NutritionData } from "@/lib/storage";
import { Flame, Apple, Trash2 } from "lucide-react";
import { motion, PanInfo } from "motion/react";

export default function StatsView() {
  const [consumption, setConsumption] = useState<DailyConsumption | null>(null);
  const [dailyGoal, setDailyGoal] = useState(2000);
  const [proteinGoal, setProteinGoal] = useState(150);
  const [carbsGoal, setCarbsGoal] = useState(250);
  const [fatGoal, setFatGoal] = useState(65);

  useEffect(() => {
    loadData();
    
    // Load goals from localStorage
    const savedCalories = localStorage.getItem("daily_calorie_goal");
    const savedProtein = localStorage.getItem("daily_protein_goal");
    const savedCarbs = localStorage.getItem("daily_carbs_goal");
    const savedFat = localStorage.getItem("daily_fat_goal");

    if (savedCalories) setDailyGoal(parseInt(savedCalories));
    if (savedProtein) setProteinGoal(parseInt(savedProtein));
    if (savedCarbs) setCarbsGoal(parseInt(savedCarbs));
    if (savedFat) setFatGoal(parseInt(savedFat));
  }, []);

  const loadData = () => {
    setConsumption(getTodayConsumption());
  };

  const handleDeleteItem = (timestamp: number) => {
    removeFoodItem(timestamp);
    loadData(); // Refresh the data
  };

  if (!consumption) {
    return null;
  }

  const progress = (consumption.totalCalories / dailyGoal) * 100;

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8">
      <div className="mx-auto max-w-md space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-white">Today's Stats</h1>
          <p className="text-sm text-zinc-400">{consumption.date}</p>
        </div>

        {/* Calories Card */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-zinc-100">Calories</CardTitle>
              <Flame className="h-5 w-5 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white">
                  {consumption.totalCalories}
                </span>
                <span className="text-zinc-500">/ {dailyGoal}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-400 transition-all"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
              <p className="text-sm text-zinc-400">
                {Math.round(progress)}% of daily goal
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Macros Card */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-100">Macronutrients</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MacroBar
              label="Protein"
              value={consumption.totalProtein}
              goal={proteinGoal}
              color="from-blue-500 to-blue-400"
            />
            <MacroBar
              label="Carbs"
              value={consumption.totalCarbs}
              goal={carbsGoal}
              color="from-green-500 to-green-400"
            />
            <MacroBar
              label="Fat"
              value={consumption.totalFat}
              goal={fatGoal}
              color="from-yellow-500 to-yellow-400"
            />
          </CardContent>
        </Card>

        {/* Items List */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-zinc-100">
                Items Logged
              </CardTitle>
              <Badge className="bg-zinc-800 text-zinc-300">
                {consumption.items.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {consumption.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Apple className="mb-2 h-12 w-12 text-zinc-700" />
                <p className="text-sm text-zinc-500">No items logged yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {consumption.items.map((item) => (
                  <SwipeableItem
                    key={item.timestamp}
                    item={item}
                    onDelete={handleDeleteItem}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SwipeableItem({
  item,
  onDelete,
}: {
  item: NutritionData;
  onDelete: (timestamp: number) => void;
}) {
  const [offsetX, setOffsetX] = useState(0);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -100) {
      // Swiped left enough - delete
      onDelete(item.timestamp);
    } else {
      // Snap back
      setOffsetX(0);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-lg">
      {/* Delete background */}
      <div className="absolute inset-0 flex items-center justify-end bg-red-500 px-6">
        <Trash2 className="h-5 w-5 text-white" />
      </div>

      {/* Swipeable item */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -120, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        animate={{ x: offsetX }}
        className="relative flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3"
      >
        <div className="flex-1">
          <p className="text-sm font-medium text-white">
            {item.productName}
          </p>
          <p className="text-xs text-zinc-500">
            P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g
          </p>
        </div>
        <Badge className="bg-white text-zinc-900">
          {item.calories}
        </Badge>
      </motion.div>
    </div>
  );
}

function MacroBar({
  label,
  value,
  goal,
  color,
}: {
  label: string;
  value: number;
  goal: number;
  color: string;
}) {
  const percentage = (value / goal) * 100;

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-300">{label}</span>
        <span className="text-zinc-400">
          {value}g / {goal}g
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}
