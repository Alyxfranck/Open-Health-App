"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Settings, Target, Trash2, User, Bell, Moon, Sun, Activity, TrendingUp } from "lucide-react";
import { clearTodayConsumption } from "@/lib/storage";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { SignOutButton } from "@clerk/nextjs";

export default function SettingsView() {
  const router = useRouter();
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(2000);
  const [proteinGoal, setProteinGoal] = useState(150);
  const [carbsGoal, setCarbsGoal] = useState(250);
  const [fatGoal, setFatGoal] = useState(65);
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load saved goals
    const savedCalories = localStorage.getItem("daily_calorie_goal");
    const savedProtein = localStorage.getItem("daily_protein_goal");
    const savedCarbs = localStorage.getItem("daily_carbs_goal");
    const savedFat = localStorage.getItem("daily_fat_goal");
    const savedDarkMode = localStorage.getItem("dark_mode");
    const savedNotifications = localStorage.getItem("notifications");

    if (savedCalories) setDailyCalorieGoal(parseInt(savedCalories));
    if (savedProtein) setProteinGoal(parseInt(savedProtein));
    if (savedCarbs) setCarbsGoal(parseInt(savedCarbs));
    if (savedFat) setFatGoal(parseInt(savedFat));
    if (savedDarkMode) setDarkMode(savedDarkMode === "true");
    if (savedNotifications) setNotifications(savedNotifications === "true");
  }, []);

  const handleSaveGoals = () => {
    localStorage.setItem("daily_calorie_goal", dailyCalorieGoal.toString());
    localStorage.setItem("daily_protein_goal", proteinGoal.toString());
    localStorage.setItem("daily_carbs_goal", carbsGoal.toString());
    localStorage.setItem("daily_fat_goal", fatGoal.toString());

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all today's data? This cannot be undone.")) {
      clearTodayConsumption();
      router.push("/dashboard/stats");
    }
  };

  const handleToggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    localStorage.setItem("dark_mode", checked.toString());
  };

  const handleToggleNotifications = (checked: boolean) => {
    setNotifications(checked);
    localStorage.setItem("notifications", checked.toString());
  };

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8 pb-24">
      <div className="mx-auto max-w-md space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 shadow-lg">
              <Settings className="h-6 w-6 text-zinc-100" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Settings</h1>
              <p className="text-sm text-zinc-500">Customize your experience</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="goals" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-zinc-900">
            <TabsTrigger value="goals" className="text-zinc-400 data-[state=active]:bg-white data-[state=active]:text-zinc-900">
              <Target className="mr-2 h-4 w-4" />
              Goals
            </TabsTrigger>
            <TabsTrigger value="preferences" className="text-zinc-400 data-[state=active]:bg-white data-[state=active]:text-zinc-900">
              <Activity className="mr-2 h-4 w-4" />
              Preferences
            </TabsTrigger>
            <TabsTrigger value="account" className="text-zinc-400 data-[state=active]:bg-white data-[state=active]:text-zinc-900">
              <User className="mr-2 h-4 w-4" />
              Account
            </TabsTrigger>
          </TabsList>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-4 pt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-zinc-100">
                    <TrendingUp className="h-5 w-5" />
                    Daily Nutrition Goals
                  </CardTitle>
                  <CardDescription className="text-zinc-400">
                    Set your target macronutrients for optimal health
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  {/* Calories */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium text-zinc-200">
                        Daily Calories
                      </Label>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-white">
                          {dailyCalorieGoal}
                        </span>
                        <span className="text-sm text-zinc-500">kcal</span>
                      </div>
                    </div>
                    <Slider
                      value={[dailyCalorieGoal]}
                      onValueChange={(value) => setDailyCalorieGoal(value[0])}
                      min={1200}
                      max={4000}
                      step={50}
                      className="cursor-pointer [&_[data-slot=slider-range]]:bg-zinc-100 [&_[role=slider]]:bg-white [&_[role=slider]]:border-zinc-300"
                    />
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>1,200</span>
                      <span>4,000</span>
                    </div>
                  </div>

                  <Separator className="bg-zinc-800" />

                  {/* Protein */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium text-zinc-200">
                        Protein
                      </Label>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-blue-400">
                          {proteinGoal}
                        </span>
                        <span className="text-sm text-zinc-500">g</span>
                      </div>
                    </div>
                    <Slider
                      value={[proteinGoal]}
                      onValueChange={(value) => setProteinGoal(value[0])}
                      min={30}
                      max={300}
                      step={5}
                      className="cursor-pointer [&_[data-slot=slider-range]]:bg-linear-to-r [&_[data-slot=slider-range]]:from-blue-500 [&_[data-slot=slider-range]]:to-blue-400 [&_[role=slider]]:border-blue-400 [&_[role=slider]]:bg-white"
                    />
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>30g</span>
                      <span>300g</span>
                    </div>
                  </div>

                  <Separator className="bg-zinc-800" />

                  {/* Carbs */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium text-zinc-200">
                        Carbohydrates
                      </Label>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-green-400">
                          {carbsGoal}
                        </span>
                        <span className="text-sm text-zinc-500">g</span>
                      </div>
                    </div>
                    <Slider
                      value={[carbsGoal]}
                      onValueChange={(value) => setCarbsGoal(value[0])}
                      min={50}
                      max={500}
                      step={10}
                      className="cursor-pointer [&_[data-slot=slider-range]]:bg-linear-to-r [&_[data-slot=slider-range]]:from-green-500 [&_[data-slot=slider-range]]:to-green-400 [&_[role=slider]]:border-green-400 [&_[role=slider]]:bg-white"
                    />
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>50g</span>
                      <span>500g</span>
                    </div>
                  </div>

                  <Separator className="bg-zinc-800" />

                  {/* Fat */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium text-zinc-200">
                        Fat
                      </Label>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-yellow-400">
                          {fatGoal}
                        </span>
                        <span className="text-sm text-zinc-500">g</span>
                      </div>
                    </div>
                    <Slider
                      value={[fatGoal]}
                      onValueChange={(value) => setFatGoal(value[0])}
                      min={20}
                      max={200}
                      step={5}
                      className="cursor-pointer [&_[data-slot=slider-range]]:bg-linear-to-r [&_[data-slot=slider-range]]:from-yellow-500 [&_[data-slot=slider-range]]:to-yellow-400 [&_[role=slider]]:border-yellow-400 [&_[role=slider]]:bg-white"
                    />
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>20g</span>
                      <span>200g</span>
                    </div>
                  </div>

                  <Button
                    onClick={handleSaveGoals}
                    className="w-full bg-white text-zinc-900 hover:bg-zinc-200"
                    size="lg"
                  >
                    {isSaved ? "✓ Saved Successfully!" : "Save Goals"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-4 pt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <Card className="border-zinc-800 bg-zinc-900">
                <CardHeader>
                  <CardTitle className="text-zinc-100">Appearance</CardTitle>
                  <CardDescription className="text-zinc-400">
                    Customize how the app looks
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {darkMode ? (
                        <Moon className="h-5 w-5 text-zinc-400" />
                      ) : (
                        <Sun className="h-5 w-5 text-zinc-400" />
                      )}
                      <div>
                        <Label className="text-base text-zinc-200">Dark Mode</Label>
                        <p className="text-sm text-zinc-500">Use dark theme</p>
                      </div>
                    </div>
                    <Switch
                      checked={darkMode}
                      onCheckedChange={handleToggleDarkMode}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900">
                <CardHeader>
                  <CardTitle className="text-zinc-100">Notifications</CardTitle>
                  <CardDescription className="text-zinc-400">
                    Manage your notification preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="h-5 w-5 text-zinc-400" />
                      <div>
                        <Label className="text-base text-zinc-200">Daily Reminders</Label>
                        <p className="text-sm text-zinc-500">Get reminded to track meals</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications}
                      onCheckedChange={handleToggleNotifications}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Account Tab */}
          <TabsContent value="account" className="space-y-4 pt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <Card className="border-zinc-800 bg-zinc-900">
                <CardHeader>
                  <CardTitle className="text-zinc-100">Data Management</CardTitle>
                  <CardDescription className="text-zinc-400">
                    Manage your tracking data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    onClick={handleClearData}
                    variant="outline"
                    className="w-full justify-start border-red-500/20 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear Today's Data
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900">
                <CardHeader>
                  <CardTitle className="text-zinc-100">Account</CardTitle>
                  <CardDescription className="text-zinc-400">
                    Manage your account settings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SignOutButton>
                    <Button
                      variant="outline"
                      className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                    >
                      Sign Out
                    </Button>
                  </SignOutButton>
                </CardContent>
              </Card>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
                <p className="text-center text-xs text-zinc-500">
                  CalTrack v1.0.0
                </p>
                <p className="mt-1 text-center text-xs text-zinc-600">
                  Made with ♥ for healthier living
                </p>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
