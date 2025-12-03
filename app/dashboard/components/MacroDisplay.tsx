"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

// Mock data - replace with real API data
const mockNutritionData = {
  productName: "Example Product",
  servingSize: "100g",
  calories: 250,
  macros: {
    protein: { amount: 12, unit: "g", percentage: 24 },
    carbs: { amount: 35, unit: "g", percentage: 12 },
    fat: { amount: 8, unit: "g", percentage: 10 },
    fiber: { amount: 4, unit: "g", percentage: 16 },
  },
  micronutrients: [
    { name: "Vitamin A", amount: "500", unit: "IU", percentage: 10 },
    { name: "Calcium", amount: "150", unit: "mg", percentage: 15 },
    { name: "Iron", amount: "2.5", unit: "mg", percentage: 14 },
    { name: "Vitamin C", amount: "12", unit: "mg", percentage: 20 },
  ],
};

export default function MacroDisplay() {
  const isLoading = false; // Set to true when fetching data

  return (
    <section className="container mx-auto px-6 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Product Info Card */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl text-zinc-100">
                  {isLoading ? (
                    <Skeleton className="h-8 w-64 bg-zinc-800" />
                  ) : (
                    mockNutritionData.productName
                  )}
                </CardTitle>
                <p className="mt-1 text-sm text-zinc-400">
                  Serving size: {mockNutritionData.servingSize}
                </p>
              </div>
              <Badge
                variant="outline"
                className="border-zinc-700 bg-zinc-950 text-zinc-300"
              >
                {mockNutritionData.calories} cal
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Macronutrients Card */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-100">Macronutrients</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(mockNutritionData.macros).map(([key, value]) => (
              <div key={key}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="capitalize text-zinc-300">{key}</span>
                    <Badge
                      variant="secondary"
                      className="bg-zinc-800 text-zinc-400"
                    >
                      {value.amount}
                      {value.unit}
                    </Badge>
                  </div>
                  <span className="text-sm text-zinc-500">
                    {value.percentage}% DV
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-zinc-400 to-zinc-200 transition-all"
                    style={{ width: `${value.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Micronutrients Card */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-100">
              Vitamins & Minerals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {mockNutritionData.micronutrients.map((nutrient, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-zinc-300">
                      {nutrient.name}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {nutrient.percentage}% DV
                    </span>
                  </div>
                  <p className="mt-1 text-lg text-zinc-100">
                    {nutrient.amount} {nutrient.unit}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Daily Summary Card */}
        <Card className="border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-100">
              Today's Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-semibold text-zinc-100">1,250</p>
                <p className="text-xs text-zinc-500">Calories</p>
              </div>
              <Separator orientation="vertical" className="bg-zinc-800" />
              <div>
                <p className="text-2xl font-semibold text-zinc-100">5</p>
                <p className="text-xs text-zinc-500">Items Scanned</p>
              </div>
              <Separator orientation="vertical" className="bg-zinc-800" />
              <div>
                <p className="text-2xl font-semibold text-zinc-100">65%</p>
                <p className="text-xs text-zinc-500">Daily Goal</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
