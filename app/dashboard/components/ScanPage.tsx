"use client";

import { useState, useEffect } from "react";
import BarcodeScanner from "@/app/components/BarcodeScanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, ChevronUp, Flame, ListOrdered, PenSquare } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { addFoodItem, getTodayConsumption, type NutritionData } from "@/lib/storage";
import { cn } from "@/lib/utils";

// Fetch nutrition data from protected API route
async function fetchNutritionData(barcode: string): Promise<NutritionData | null> {
  try {
    // Detect user's language preference (from browser or localStorage)
    const userLanguage = localStorage.getItem("preferred_language") || 
                        navigator.language.split("-")[0] || "de";
    
    // Build API URL with language and country preferences
    const url = new URL(`/api/nutrition/${barcode}`, window.location.origin);
    url.searchParams.set("lc", userLanguage); // Language code
    url.searchParams.set("cc", "ch"); // Country code (Switzerland)
    
    const response = await fetch(url.toString());
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error("API Error:", errorData);
      
      if (response.status === 404) {
        // Product not found in OpenFoodFacts database
        return null;
      }
      
      throw new Error(errorData.error || "Failed to fetch nutrition data");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching nutrition data:", error);
    throw error;
  }
}

export default function ScanPage() {
  const [scannedData, setScannedData] = useState<NutritionData | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dailyTotal, setDailyTotal] = useState({ calories: 0, items: 0 });
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    // Load today's totals
    const consumption = getTodayConsumption();
    setDailyTotal({
      calories: consumption.totalCalories,
      items: consumption.items.length,
    });
  }, []);

  const handleScan = async (barcode: string) => {
    setIsLoading(true);
    setError("");
    
    try {
      // Fetch nutrition data from protected API
      const data = await fetchNutritionData(barcode);
      
      if (data) {
        setScannedData(data);
        setIsExpanded(false);
      } else {
        // Product not found - offer manual entry
        setError(`Product not found (${barcode}). Add it manually?`);
        setShowManualEntry(true);
      }
    } catch (err) {
      console.error("Error handling scan:", err);
      setError("Failed to fetch product data. Please try again.");
    } finally {
      setIsLoading(false);
    }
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
    <div className="relative flex h-[calc(100vh-5rem)] flex-col">
      {/* Manual Entry Button */}
      <div className="absolute right-4 top-4 z-10">
        <Button
          onClick={() => setShowManualEntry(!showManualEntry)}
          size="icon"
          className="h-10 w-10 rounded-full bg-white text-zinc-900 shadow-lg hover:bg-zinc-200"
        >
          <PenSquare className="h-5 w-5" />
        </Button>
      </div>

      {/* Camera Section - Always visible, top quarter */}
      <div className="relative h-1/4 min-h-[200px] overflow-hidden bg-zinc-900">
        <BarcodeScanner onScan={handleScan} autoStart />
        
        {/* Daily totals overlay with gradient background */}
        <div className="absolute left-4 top-4 flex gap-2">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Badge className="border-none bg-gradient-to-r from-orange-500 to-orange-400 text-white shadow-lg shadow-orange-500/30 backdrop-blur-sm">
              <Flame className="mr-1 h-3 w-3" />
              {dailyTotal.calories} cal
            </Badge>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Badge 
              variant="outline" 
              className="border-zinc-700 bg-zinc-950/80 text-zinc-300 backdrop-blur-sm"
            >
              <ListOrdered className="mr-1 h-3 w-3" />
              {dailyTotal.items} items
            </Badge>
          </motion.div>
        </div>

        {/* Instructions overlay */}
        <div className="absolute inset-x-0 bottom-4 flex justify-center">
          {isLoading ? (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="rounded-full bg-blue-500/80 px-4 py-2 text-xs text-white backdrop-blur-sm"
            >
              Loading product data...
            </motion.div>
          ) : error ? (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="rounded-full bg-red-500/80 px-4 py-2 text-xs text-white backdrop-blur-sm"
            >
              {error}
            </motion.div>
          ) : (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="rounded-full bg-zinc-950/80 px-4 py-2 text-xs text-zinc-400 backdrop-blur-sm"
            >
              Point at barcode to scan
            </motion.div>
          )}
        </div>
      </div>

      {/* Manual Entry Form */}
      <AnimatePresence>
        {showManualEntry && (
          <ManualEntryForm
            onSubmit={(data) => {
              setScannedData(data);
              setShowManualEntry(false);
              setIsExpanded(false);
            }}
            onClose={() => setShowManualEntry(false)}
          />
        )}
      </AnimatePresence>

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
                  Nutrition Facts
                </h4>

                <div className="space-y-3">
                  <DetailRow label="Calories" value={scannedData.calories} unit="kcal" percentage={Math.round((scannedData.calories / 2000) * 100)} />
                  <DetailRow label="Protein" value={scannedData.protein} unit="g" percentage={Math.round((scannedData.protein / 50) * 100)} />
                  <DetailRow label="Carbohydrates" value={scannedData.carbs} unit="g" percentage={Math.round((scannedData.carbs / 300) * 100)} />
                  <DetailRow label="Fat" value={scannedData.fat} unit="g" percentage={Math.round((scannedData.fat / 70) * 100)} />
                  <DetailRow label="Fiber" value={scannedData.fiber} unit="g" percentage={Math.round((scannedData.fiber / 25) * 100)} />
                </div>

                <div className="mt-6 space-y-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
                    <p className="text-xs text-zinc-500">Serving Size</p>
                    <p className="text-sm text-white">{scannedData.servingSize}</p>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
                    <p className="text-xs text-zinc-500">Barcode</p>
                    <p className="font-mono text-sm text-white">{scannedData.barcode}</p>
                  </div>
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

function ManualEntryForm({
  onSubmit,
  onClose,
}: {
  onSubmit: (data: NutritionData) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    productName: "",
    servingSize: "100g",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    fiber: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const nutritionData: NutritionData = {
      productName: formData.productName || "Custom Item",
      barcode: `manual-${Date.now()}`,
      servingSize: formData.servingSize || "100g",
      calories: parseInt(formData.calories) || 0,
      protein: parseInt(formData.protein) || 0,
      carbs: parseInt(formData.carbs) || 0,
      fat: parseInt(formData.fat) || 0,
      fiber: parseInt(formData.fiber) || 0,
      timestamp: Date.now(),
    };

    onSubmit(nutritionData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex items-center justify-center bg-zinc-950/95 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="mx-4 w-full max-w-md"
      >
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Add Custom Item</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 text-zinc-400 hover:text-white"
              >
                ×
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="productName" className="text-zinc-300">
                  Product Name
                </Label>
                <Input
                  id="productName"
                  value={formData.productName}
                  onChange={(e) => handleChange("productName", e.target.value)}
                  placeholder="e.g., Chicken Breast"
                  className="border-zinc-800 bg-zinc-950 text-white"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="servingSize" className="text-zinc-300">
                  Serving Size
                </Label>
                <Input
                  id="servingSize"
                  value={formData.servingSize}
                  onChange={(e) => handleChange("servingSize", e.target.value)}
                  placeholder="e.g., 100g"
                  className="border-zinc-800 bg-zinc-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="calories" className="text-zinc-300">
                    Calories
                  </Label>
                  <Input
                    id="calories"
                    type="number"
                    value={formData.calories}
                    onChange={(e) => handleChange("calories", e.target.value)}
                    placeholder="0"
                    className="border-zinc-800 bg-zinc-950 text-white"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="protein" className="text-zinc-300">
                    Protein (g)
                  </Label>
                  <Input
                    id="protein"
                    type="number"
                    value={formData.protein}
                    onChange={(e) => handleChange("protein", e.target.value)}
                    placeholder="0"
                    className="border-zinc-800 bg-zinc-950 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="carbs" className="text-zinc-300">
                    Carbs (g)
                  </Label>
                  <Input
                    id="carbs"
                    type="number"
                    value={formData.carbs}
                    onChange={(e) => handleChange("carbs", e.target.value)}
                    placeholder="0"
                    className="border-zinc-800 bg-zinc-950 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fat" className="text-zinc-300">
                    Fat (g)
                  </Label>
                  <Input
                    id="fat"
                    type="number"
                    value={formData.fat}
                    onChange={(e) => handleChange("fat", e.target.value)}
                    placeholder="0"
                    className="border-zinc-800 bg-zinc-950 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fiber" className="text-zinc-300">
                    Fiber (g)
                  </Label>
                  <Input
                    id="fiber"
                    type="number"
                    value={formData.fiber}
                    onChange={(e) => handleChange("fiber", e.target.value)}
                    placeholder="0"
                    className="border-zinc-800 bg-zinc-950 text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-white text-zinc-900 hover:bg-zinc-200"
                >
                  Add Item
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

function DetailRow({
  label,
  value,
  unit,
  percentage,
}: {
  label: string;
  value: number;
  unit: string;
  percentage?: number;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-300">{label}</span>
        <span className="text-white">
          {value}
          {unit}
        </span>
      </div>
      {percentage !== undefined && (
        <div className="mt-2">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Daily Value</span>
            <span>{percentage}%</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-zinc-400 to-zinc-200 transition-all"
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
