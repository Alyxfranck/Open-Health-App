import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import StatsView from "../components/StatsView";
import BottomNav from "../components/BottomNav";

export default async function StatsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-16">
      <StatsView />
      <BottomNav />
    </div>
  );
}
