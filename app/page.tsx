import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SignInButton, SignUpButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { EncryptedText } from "@/components/ui/encrypted-text";

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Hero Section */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="mx-auto max-w-4xl space-y-8">
          {/* Headline */}
          <h1 className="text-5xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-7xl">
            <EncryptedText 
              text="Track your nutrition."
              className="block"
              revealDelayMs={30}
            />
            <br />
            <span className="text-zinc-500">
              <EncryptedText 
                text="Simply."
                revealDelayMs={30}
              />
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto max-w-2xl text-lg text-zinc-600 dark:text-zinc-400 sm:text-xl">
            Scan any barcode and instantly see detailed nutritional information.
            
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <SignedOut>
              <SignUpButton mode="modal">
                <Button size="lg" className="min-w-[200px] rounded-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
                  Get Started
                </Button>
              </SignUpButton>
              <SignInButton mode="modal">
                <Button
                  size="lg"
                  variant="outline"
                  className="min-w-[200px] rounded-full border-zinc-900 text-zinc-900 hover:bg-zinc-100 dark:border-white dark:text-white dark:hover:bg-zinc-900"
                >
                  Sign In
                </Button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard">
                <Button size="lg" className="min-w-[200px] rounded-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
                  Go to Dashboard
                </Button>
              </Link>
            </SignedIn>
          </div>
        </div>

        
        <div className="absolute bottom-20 left-0 right-0 mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 sm:grid-cols-3">
      
          
          
        </div>
      </section>
    </div>
  );
}