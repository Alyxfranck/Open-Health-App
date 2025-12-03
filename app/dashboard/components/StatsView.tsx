"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTodayConsumption, type DailyConsumption } from "@/lib/storage";
import { Flame, TrendingUp, Apple } from "lucide-react";

export default function StatsView() {
  const [consumption, setConsumption] = useState<DailyConsumption | null>(null);

  useEffect(() => {
    setConsumption(getTodayConsumption());
  }, []);

  if (!consumption) {
    return null;
  }

  const dailyGoal = 2000; // Mock daily goal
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
              goal={150}
              color="from-blue-500 to-blue-400"
            />
            <MacroBar
              label="Carbs"
              value={consumption.totalCarbs}
              goal={250}
              color="from-green-500 to-green-400"
            />
            <MacroBar
              label="Fat"
              value={consumption.totalFat}
              goal={65}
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
                  <div
                    key={item.timestamp}
                    className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3"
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
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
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
