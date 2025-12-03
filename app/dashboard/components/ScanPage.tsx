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
  const [pastScans, setPastScans] = useState<NutritionData[]>([]);

  useEffect(() => {
    // Load today's totals and items
    const consumption = getTodayConsumption();
    setDailyTotal({
      calories: consumption.totalCalories,
      items: consumption.items.length,
    });
    setPastScans(consumption.items.slice().reverse()); // Most recent first
  }, [scannedData]);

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

      {/* Camera Section - Top quarter */}
      <div className="relative h-1/4 min-h-[200px] overflow-hidden bg-zinc-900">
        <BarcodeScanner onScan={handleScan} autoStart />
        
        {/* Daily totals overlay - badges on camera */}
        <div className="absolute left-4 top-4 flex gap-2">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Badge className="border-none bg-linear-to-r from-orange-500 to-orange-400 text-white shadow-lg shadow-orange-500/30 backdrop-blur-sm">
              <Flame className="mr-1.5 h-3.5 w-3.5" />
              {dailyTotal.calories} cal
            </Badge>
          </motion.div>
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Badge variant="outline" className="border-zinc-700 bg-zinc-950/80 text-zinc-300 backdrop-blur-sm">
              <ListOrdered className="mr-1.5 h-3.5 w-3.5" />
              {dailyTotal.items} items
            </Badge>
          </motion.div>
        </div>
        
        {/* Loading/Error overlay at bottom of camera */}
        {(isLoading || error) && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center px-4">
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 rounded-full bg-blue-500/90 px-4 py-2 backdrop-blur-sm"
              >
                <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                <span className="text-xs font-medium text-white">Scanning product...</span>
              </motion.div>
            )}
            {error && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-full bg-red-500/90 px-4 py-2 backdrop-blur-sm"
              >
                <p className="text-xs font-medium text-white">{error}</p>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Content Area - Scrollable */}
      <div className="flex-1 overflow-y-auto bg-zinc-950">
        {/* Empty State - No scans yet */}
        {pastScans.length === 0 && !scannedData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex h-full flex-col items-center justify-center px-6 py-12"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900"
            >
              <svg
                className="h-10 w-10 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                />
              </svg>
            </motion.div>
            <h3 className="mb-2 text-lg font-semibold text-white">Start Scanning</h3>
            <p className="mb-1 text-center text-sm text-zinc-400">
              Point your camera at a product barcode
            </p>
            <p className="text-center text-xs text-zinc-500">
              Your scanned items will appear here
            </p>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-8 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800/50">
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                </div>
                <span>Track calories & macros</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800/50">
                  <ListOrdered className="h-3.5 w-3.5 text-zinc-400" />
                </div>
                <span>Build your daily log</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800/50">
                  <PenSquare className="h-3.5 w-3.5 text-zinc-400" />
                </div>
                <span>Add items manually</span>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Past Scanned Products */}
        {pastScans.length > 0 && !scannedData && (
          <div className="px-6 py-4">
            <h3 className="mb-3 text-sm font-medium text-zinc-400">Recently Scanned</h3>
            <div className="space-y-2">
              {pastScans.slice(0, 5).map((item) => (
                <motion.div
                  key={item.timestamp}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 transition-colors hover:bg-zinc-800"
                  onClick={() => setScannedData(item)}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{item.productName}</p>
                    <p className="text-xs text-zinc-500">
                      P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g
                    </p>
                  </div>
                  <Badge variant="outline" className="border-zinc-700 text-zinc-300">
                    {item.calories} cal
                  </Badge>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Current Scanned Product - Collapsible */}
        <AnimatePresence mode="wait">
          {scannedData ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="px-6 py-4"
            >
              <h3 className="mb-3 text-sm font-medium text-zinc-400">Current Scan</h3>
              <div className={cn(
                "overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900",
                isExpanded && "pb-4"
              )}>

                {/* Quick view - Always visible */}
                <div className="p-4">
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

                </div>

                {/* Actions */}
                <div className="flex gap-2 border-t border-zinc-800 p-4">
                  <Button
                    onClick={handleAddToDay}
                    className="flex-1 rounded-full bg-white text-zinc-900 hover:bg-zinc-200"
                    size="lg"
                  >
                    <Plus className="mr-2 h-5 w-5" />
                    Add to Day
                  </Button>
                  <Button
                    onClick={toggleExpand}
                    variant="outline"
                    size="lg"
                    className="rounded-full border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    <ChevronUp
                      className={cn(
                        "h-5 w-5 transition-transform",
                        isExpanded && "rotate-180"
                      )}
                    />
                  </Button>
                </div>

                {/* Expanded details - Only visible when expanded */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-zinc-800 px-4 py-4"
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
          ) : null}
        </AnimatePresence>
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
