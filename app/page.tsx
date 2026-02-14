"use client"

import { useState } from "react"
import { WalletProvider, useWallet } from "@/lib/wallet-context"
import { LandingHero } from "@/components/landing-hero"
import { CreateWalletForm } from "@/components/create-wallet-form"
import { CoupleDashboard } from "@/components/couple-dashboard"

type Page = "landing" | "create"

function AppContent() {
  const { wallet } = useWallet()
  const [page, setPage] = useState<Page>("landing")

  // If wallet exists, show dashboard
  if (wallet) {
    return <CoupleDashboard />
  }

  // Otherwise show landing or create form
  if (page === "create") {
    return <CreateWalletForm onBack={() => setPage("landing")} />
  }

  return <LandingHero onGetStarted={() => setPage("create")} />
}

export default function Home() {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  )
}
