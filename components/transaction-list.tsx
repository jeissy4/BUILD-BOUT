"use client"

import { useWallet } from "@/lib/wallet-context"
import { ArrowDownLeft } from "lucide-react"

export function TransactionList() {
  const { wallet } = useWallet()

  if (!wallet || wallet.transactions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">Contribution History</h3>
        <p className="text-sm text-muted-foreground">No deposits yet. Make your first deposit to get started!</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-4">Contribution History</h3>
      <div className="flex flex-col gap-3">
        {[...wallet.transactions].reverse().map((tx) => (
          <div
            key={tx.id}
            className="flex items-center justify-between rounded-lg border border-border p-3 bg-background"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-secondary">
                <ArrowDownLeft className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{tx.partner}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(tx.date).toLocaleDateString("en-KE", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            <span className="text-sm font-bold font-mono text-foreground">
              +KSh {tx.amount.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
