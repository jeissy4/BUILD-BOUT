"use client"

import { useState } from "react"
import { HeartCrack, Heart, PartyPopper } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useWallet } from "@/lib/wallet-context"

type DialogView = "confirm-breakup" | "result-breakup" | "result-together" | null

export function BreakupButtons() {
  const { wallet, breakUp, stayTogether, resetWallet } = useWallet()
  const [view, setView] = useState<DialogView>(null)
  const [payout, setPayout] = useState({ partnerAPayout: 0, partnerBPayout: 0 })

  if (!wallet || wallet.status !== "active") return null

  function handleBreakUp() {
    const result = breakUp()
    setPayout(result)
    setView("result-breakup")
  }

  function handleStayTogether() {
    stayTogether()
    setView("result-together")
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">The Moment of Truth</h3>
        <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
          When you{"'"}re ready, decide the fate of your wallet. This action is final.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleStayTogether}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl py-5"
          >
            <Heart className="w-4 h-4 mr-2" />
            {"We're Still Together"}
          </Button>
          <Button
            onClick={() => setView("confirm-breakup")}
            variant="outline"
            className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground rounded-xl py-5"
          >
            <HeartCrack className="w-4 h-4 mr-2" />
            We Broke Up
          </Button>
        </div>
      </div>

      <Dialog open={view !== null} onOpenChange={(open) => { if (!open) setView(null) }}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          {view === "confirm-breakup" && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground">Are you sure?</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  This will split the wallet balance 50/50 between {wallet.partnerA} and {wallet.partnerB}. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" className="flex-1" onClick={() => setView(null)}>
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={handleBreakUp}
                >
                  <HeartCrack className="w-4 h-4 mr-2" />
                  Confirm Breakup
                </Button>
              </div>
            </>
          )}

          {view === "result-breakup" && (
            <div className="flex flex-col items-center py-8 gap-5">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
                <HeartCrack className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-xl font-bold text-foreground">{"It's Over"}</h3>
              <p className="text-sm text-muted-foreground text-center">
                The wallet has been split. Here{"'"}s the payout:
              </p>

              <div className="w-full flex flex-col gap-3 mt-2">
                <div className="flex items-center justify-between rounded-lg border border-border p-4 bg-background">
                  <span className="text-sm font-medium text-foreground">{wallet.partnerA}</span>
                  <span className="text-sm font-bold font-mono text-foreground">
                    KSh {payout.partnerAPayout.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-4 bg-background">
                  <span className="text-sm font-medium text-foreground">{wallet.partnerB}</span>
                  <span className="text-sm font-bold font-mono text-foreground">
                    KSh {payout.partnerBPayout.toLocaleString()}
                  </span>
                </div>
              </div>

              <Button onClick={() => { setView(null); resetWallet() }} className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl">
                Start Over
              </Button>
            </div>
          )}

          {view === "result-together" && (
            <div className="flex flex-col items-center py-8 gap-5">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-secondary">
                <PartyPopper className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">{"Love Wins! 🎉"}</h3>
              <p className="text-sm text-muted-foreground text-center max-w-xs">
                Congratulations! Your wallet of{" "}
                <span className="font-semibold text-foreground">KSh {wallet.totalSaved.toLocaleString()}</span>{" "}
                is now unlocked for your romantic reward!
              </p>
              <Button onClick={() => { setView(null); resetWallet() }} className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl">
                Start a New Journey
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
