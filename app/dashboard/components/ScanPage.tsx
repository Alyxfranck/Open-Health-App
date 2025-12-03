"use client";

import { useState, useEffect } from "react";
import BarcodeScanner from "@/app/components/BarcodeScanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { addFoodItem, getTodayConsumption, type NutritionData } from "@/lib/storage";
import { cn } from "@/lib/utils";

// Mock function - replace with real API call
function fetchNutritionData(barcode: string): NutritionData {
  return {
    productName: "Product " + barcode,
    barcode: barcode,
    servingSize: "100g",
    calories: 250,
    protein: 12,
    carbs: 35,
    fat: 8,
    fiber: 4,
    timestamp: Date.now(),
  };
}

export default function ScanPage() {
  const [scannedData, setScannedData] = useState<NutritionData | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dailyTotal, setDailyTotal] = useState({ calories: 0, items: 0 });

  useEffect(() => {
    // Load today's totals
    const consumption = getTodayConsumption();
    setDailyTotal({
      calories: consumption.totalCalories,
      items: consumption.items.length,
    });
  }, []);

  const handleScan = (barcode: string) => {
    // Fetch nutrition data (mock for now)
    const data = fetchNutritionData(barcode);
    setScannedData(data);
    setIsExpanded(false);
  };

  const handleAddToDay = () => {
    if (!scannedData) return;

    const consumption = addFoodItem(scannedData);
    setDailyTotal({
      calories: consumption.totalCalories,
      items: consumption.items.length,
    });

    // Show success feedback
    setTimeout(() => {
      setScannedData(null);
      setIsExpanded(false);
    }, 300);
  };

  const toggleExpand = () => {
    if (scannedData) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col">
      {/* Camera Section - Always visible, top quarter */}
      <div className="relative h-1/4 min-h-[200px] border-b border-zinc-800 bg-zinc-900">
        <BarcodeScanner onScan={handleScan} />
        
        {/* Daily totals overlay */}
        <div className="absolute left-4 top-4 flex gap-2">
          <Badge className="bg-zinc-950/90 text-white backdrop-blur-sm">
            {dailyTotal.calories} cal
          </Badge>
          <Badge variant="outline" className="border-zinc-700 bg-zinc-950/90 text-zinc-300 backdrop-blur-sm">
            {dailyTotal.items} items
          </Badge>
        </div>
      </div>

      {/* Scanned Product Section - Expandable */}
      <AnimatePresence mode="wait">
        {scannedData ? (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={cn(
              "flex flex-col bg-zinc-950",
              isExpanded ? "flex-1" : "h-auto"
            )}
          >
            {/* Swipe handle */}
            <button
              onClick={toggleExpand}
              className="flex w-full flex-col items-center gap-2 border-b border-zinc-800 py-3 hover:bg-zinc-900/50"
            >
              <div className="h-1 w-12 rounded-full bg-zinc-700" />
              <ChevronUp
                className={cn(
                  "h-4 w-4 text-zinc-500 transition-transform",
                  isExpanded && "rotate-180"
                )}
              />
            </button>

            {/* Quick view - Always visible */}
            <div className="border-b border-zinc-800 px-6 py-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white">
                    {scannedData.productName}
                  </h3>
                  <p className="text-sm text-zinc-400">
                    {scannedData.servingSize}
                  </p>
                </div>
                <Badge className="bg-white text-zinc-900">
                  {scannedData.calories} cal
                </Badge>
              </div>

              {/* Quick macros */}
              <div className="mt-3 flex gap-4 text-sm">
                <div>
                  <span className="text-zinc-500">P: </span>
                  <span className="text-white">{scannedData.protein}g</span>
                </div>
                <div>
                  <span className="text-zinc-500">C: </span>
                  <span className="text-white">{scannedData.carbs}g</span>
                </div>
                <div>
                  <span className="text-zinc-500">F: </span>
                  <span className="text-white">{scannedData.fat}g</span>
                </div>
              </div>
            </div>

            {/* Add button - Always visible */}
            <div className="px-6 py-4">
              <Button
                onClick={handleAddToDay}
                className="w-full rounded-full bg-white text-zinc-900 hover:bg-zinc-200"
                size="lg"
              >
                <Plus className="mr-2 h-5 w-5" />
                Add to Today
              </Button>
            </div>

            {/* Expanded details - Only visible when expanded */}
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-y-auto px-6 pb-6"
              >
                <h4 className="mb-4 text-sm font-medium text-zinc-400">
                  Detailed Nutrition
                </h4>

                <div className="space-y-3">
                  <DetailRow label="Protein" value={scannedData.protein} unit="g" />
                  <DetailRow label="Carbohydrates" value={scannedData.carbs} unit="g" />
                  <DetailRow label="Fat" value={scannedData.fat} unit="g" />
                  <DetailRow label="Fiber" value={scannedData.fiber} unit="g" />
                </div>

                <div className="mt-6 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
                  <p className="text-xs text-zinc-500">
                    Barcode: {scannedData.barcode}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-1 items-center justify-center"
          >
            <p className="text-zinc-500">Point camera at a barcode to scan</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({
  label,
  value,
  unit,
}: {
  label: string;
  value: number;
  unit: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3">
      <span className="text-sm text-zinc-300">{label}</span>
      <span className="text-white">
        {value}
        {unit}
      </span>
    </div>
  );
}
