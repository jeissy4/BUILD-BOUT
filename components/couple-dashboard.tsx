"use client"

import { useState } from "react"
import { Heart, Plus, Users, ArrowUpRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useWallet } from "@/lib/wallet-context"
import { DepositDialog } from "@/components/deposit-dialog"
import { RelationshipScore } from "@/components/relationship-score"
import { BreakupButtons } from "@/components/breakup-dialog"
import { TransactionList } from "@/components/transaction-list"

export function CoupleDashboard() {
  const { wallet } = useWallet()
  const [depositOpen, setDepositOpen] = useState(false)

  if (!wallet) return null

  const progressPercent = wallet.target > 0 ? Math.min((wallet.totalSaved / wallet.target) * 100, 100) : 0

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 lg:px-12 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
            <Heart className="w-4 h-4 text-primary-foreground fill-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">LoveLock</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{wallet.partnerA} {"&"} {wallet.partnerB}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-8 lg:px-12">
        <div className="max-w-2xl mx-auto flex flex-col gap-6">
          {/* Balance Card */}
          <div className="rounded-2xl border border-border bg-card p-6 lg:p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Saved</p>
                <h2 className="text-3xl lg:text-4xl font-bold text-foreground font-mono tracking-tight">
                  KSh {wallet.totalSaved.toLocaleString()}
                </h2>
              </div>
              {wallet.status === "active" && (
                <Button
                  onClick={() => setDepositOpen(true)}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Deposit
                </Button>
              )}
            </div>

            {/* Progress */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress toward goal</span>
                <span className="font-medium text-foreground font-mono">{Math.round(progressPercent)}%</span>
              </div>
              <Progress value={progressPercent} className="h-3 rounded-full" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>KSh 0</span>
                <span>Target: KSh {wallet.target.toLocaleString()}</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground">Deposits</p>
                <p className="text-lg font-bold text-foreground">{wallet.transactions.length}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Remaining</p>
                <p className="text-lg font-bold text-foreground font-mono">
                  KSh {Math.max(wallet.target - wallet.totalSaved, 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Wallet Status</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className={`w-2 h-2 rounded-full ${wallet.status === "active" ? "bg-primary" : wallet.status === "together" ? "bg-green-500" : "bg-destructive"}`} />
                  <p className="text-sm font-medium text-foreground capitalize">{wallet.status === "active" ? "Locked" : wallet.status}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Relationship Score */}
          <RelationshipScore />

          {/* Transaction History */}
          <TransactionList />

          {/* The Dramatic Buttons */}
          <BreakupButtons />

          {/* PayHero Badge */}
          <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
            <ArrowUpRight className="w-3 h-3" />
            <span>Powered by PayHero M-Pesa Integration</span>
          </div>
        </div>
      </main>

      <DepositDialog open={depositOpen} onOpenChange={setDepositOpen} />
    </div>
  )
}
