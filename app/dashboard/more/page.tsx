import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import BottomNav from "../components/BottomNav";
import SettingsView from "../components/SettingsView";

export default async function SettingsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-16">
      <SettingsView />
      <BottomNav />
    </div>
  );
}
