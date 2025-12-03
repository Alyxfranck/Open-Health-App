import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ScanPage from "./components/ScanPage";
import BottomNav from "./components/BottomNav";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-16">
      <ScanPage />
      <BottomNav />
    </div>
  );
}
