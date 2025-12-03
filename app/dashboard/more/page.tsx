import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import BottomNav from "../components/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function MorePage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-16">
      <div className="min-h-screen bg-zinc-950 px-6 py-8">
        <div className="mx-auto max-w-md space-y-6">
          <h1 className="text-2xl font-semibold text-white">More</h1>
          
          <Card className="border-zinc-800 bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-100">
                Coming Soon
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400">
                Additional features will be added here.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
