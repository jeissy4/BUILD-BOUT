"use client"

import { Heart, Shield, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LandingHero({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="flex items-center justify-between px-6 py-5 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary">
            <Heart className="w-5 h-5 text-primary-foreground fill-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">LoveLock</span>
        </div>
        <Button onClick={onGetStarted} size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
          Get Started
        </Button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6 lg:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 mb-8">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Breakup Insurance Wallet</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance leading-tight">
            Protect Your Heart{" "}
            <span className="text-primary">{"&"}</span>{" "}
            Your Wallet
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Create a shared savings wallet with your partner. Save together toward a goal.
            Stay together and unlock your reward, or split fairly if things don{"'"}t work out.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              onClick={onGetStarted}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 rounded-xl"
            >
              Create Couple Wallet
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>

          {/* Features */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            <FeatureCard
              icon={<Heart className="w-5 h-5 text-primary" />}
              title="Save Together"
              description="Both partners deposit into a shared locked wallet via M-Pesa."
            />
            <FeatureCard
              icon={<Shield className="w-5 h-5 text-primary" />}
              title="Funds Are Locked"
              description="Money stays safe until you hit your goal or decide your fate."
            />
            <FeatureCard
              icon={
                <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              }
              title="Fair Split"
              description="If you break up, funds are split 50/50. No drama, just fairness."
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 lg:px-12 text-center">
        <p className="text-sm text-muted-foreground">
          Built with love for the PayHero Hackathon
        </p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}
