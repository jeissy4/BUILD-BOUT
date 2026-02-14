"use client"

import { useState } from "react"
import { Heart, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useWallet } from "@/lib/wallet-context"

export function CreateWalletForm({ onBack }: { onBack: () => void }) {
  const { createWallet } = useWallet()
  const [partnerA, setPartnerA] = useState("")
  const [partnerB, setPartnerB] = useState("")
  const [target, setTarget] = useState("")
  const [error, setError] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!partnerA.trim() || !partnerB.trim()) {
      setError("Both partner names are required.")
      return
    }
    if (!target || Number(target) < 100) {
      setError("Target amount must be at least KSh 100.")
      return
    }

    createWallet(partnerA.trim(), partnerB.trim(), Number(target))
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center gap-4 px-6 py-5 lg:px-12">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <Card className="w-full max-w-md border-border">
          <CardHeader className="text-center">
            <div className="mx-auto flex items-center justify-center w-12 h-12 rounded-xl bg-secondary mb-3">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Create Couple Wallet</CardTitle>
            <CardDescription className="text-muted-foreground">
              Set up your shared savings wallet. Both of you will deposit toward a goal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="partnerA" className="text-foreground">Partner A Name</Label>
                <Input
                  id="partnerA"
                  placeholder="e.g. James"
                  value={partnerA}
                  onChange={(e) => setPartnerA(e.target.value)}
                  className="bg-background border-input"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="partnerB" className="text-foreground">Partner B Name</Label>
                <Input
                  id="partnerB"
                  placeholder="e.g. Faith"
                  value={partnerB}
                  onChange={(e) => setPartnerB(e.target.value)}
                  className="bg-background border-input"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="target" className="text-foreground">Target Savings (KSh)</Label>
                <Input
                  id="target"
                  type="number"
                  placeholder="e.g. 20000"
                  min={100}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="bg-background border-input"
                />
              </div>

              {error && (
                <p className="text-sm text-destructive font-medium">{error}</p>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl py-6 text-base mt-2"
              >
                <Heart className="w-5 h-5 mr-2" />
                Lock It In
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
