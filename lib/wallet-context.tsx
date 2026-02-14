"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export interface Transaction {
  id: string
  partner: string
  amount: number
  date: string
  phone: string
  paymentReference?: string
}

export interface Wallet {
  partnerA: string
  partnerB: string
  target: number
  totalSaved: number
  transactions: Transaction[]
  status: "active" | "together" | "broken"
  createdAt: string
}

interface WalletContextType {
  wallet: Wallet | null
  createWallet: (partnerA: string, partnerB: string, target: number) => void
  addDeposit: (partner: string, amount: number, phone: string, paymentReference?: string) => void
  breakUp: () => { partnerAPayout: number; partnerBPayout: number }
  stayTogether: () => void
  getRelationshipScore: () => number
  resetWallet: () => void
}

const WalletContext = createContext<WalletContextType | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<Wallet | null>(null)

  const createWallet = useCallback((partnerA: string, partnerB: string, target: number) => {
    setWallet({
      partnerA,
      partnerB,
      target,
      totalSaved: 0,
      transactions: [],
      status: "active",
      createdAt: new Date().toISOString(),
    })
  }, [])

  const addDeposit = useCallback((partner: string, amount: number, phone: string, paymentReference?: string) => {
    setWallet((prev) => {
      if (!prev) return prev
      const tx: Transaction = {
        id: crypto.randomUUID(),
        partner,
        amount,
        date: new Date().toISOString(),
        phone,
        paymentReference,
      }
      return {
        ...prev,
        totalSaved: prev.totalSaved + amount,
        transactions: [...prev.transactions, tx],
      }
    })
  }, [])

  const breakUp = useCallback(() => {
    let payout = { partnerAPayout: 0, partnerBPayout: 0 }
    setWallet((prev) => {
      if (!prev) return prev
      const half = Math.floor(prev.totalSaved / 2)
      payout = { partnerAPayout: half, partnerBPayout: prev.totalSaved - half }
      return { ...prev, status: "broken" as const }
    })
    return payout
  }, [])

  const stayTogether = useCallback(() => {
    setWallet((prev) => {
      if (!prev) return prev
      return { ...prev, status: "together" as const }
    })
  }, [])

  const getRelationshipScore = useCallback(() => {
    if (!wallet) return 0
    const txCount = wallet.transactions.length
    const progressPercent = wallet.target > 0 ? (wallet.totalSaved / wallet.target) * 100 : 0

    // Score based on deposits count (max 40 points)
    const depositScore = Math.min(txCount * 10, 40)

    // Score based on progress toward goal (max 40 points)
    const progressScore = Math.min(progressPercent * 0.4, 40)

    // Recency bonus: if recent deposit within last 7 days (max 20 points)
    const lastTx = wallet.transactions[wallet.transactions.length - 1]
    let recencyScore = 0
    if (lastTx) {
      const daysSinceLast = (Date.now() - new Date(lastTx.date).getTime()) / (1000 * 60 * 60 * 24)
      if (daysSinceLast < 1) recencyScore = 20
      else if (daysSinceLast < 3) recencyScore = 15
      else if (daysSinceLast < 7) recencyScore = 10
      else recencyScore = 5
    }

    return Math.min(Math.round(depositScore + progressScore + recencyScore), 100)
  }, [wallet])

  const resetWallet = useCallback(() => {
    setWallet(null)
  }, [])

  return (
    <WalletContext.Provider
      value={{ wallet, createWallet, addDeposit, breakUp, stayTogether, getRelationshipScore, resetWallet }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error("useWallet must be used within WalletProvider")
  return ctx
}
