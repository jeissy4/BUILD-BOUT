"use client"

import { useWallet } from "@/lib/wallet-context"

export function RelationshipScore() {
  const { getRelationshipScore, wallet } = useWallet()

  if (!wallet) return null

  const score = getRelationshipScore()

  const getScoreColor = () => {
    if (score >= 75) return "text-primary"
    if (score >= 50) return "text-accent"
    return "text-destructive"
  }

  const getScoreEmoji = () => {
    if (score >= 80) return "fire"
    if (score >= 60) return "heart"
    if (score >= 40) return "neutral"
    return "cold"
  }

  const getScoreLabel = () => {
    if (score >= 80) return "On Fire!"
    if (score >= 60) return "Going Strong"
    if (score >= 40) return "Needs Attention"
    return "Getting Cold"
  }

  const emoji = getScoreEmoji()

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Relationship Health Score</h3>
        <span className="text-xs font-medium text-muted-foreground">{getScoreLabel()}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex items-center justify-center w-20 h-20">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
            <circle
              cx="36"
              cy="36"
              r="30"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="6"
            />
            <circle
              cx="36"
              cy="36"
              r="30"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(score / 100) * 188.5} 188.5`}
              className="transition-all duration-700"
            />
          </svg>
          <span className={`absolute text-lg font-bold ${getScoreColor()}`}>{score}%</span>
        </div>

        <div className="flex-1 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            {emoji === "fire" && <span className="text-2xl" role="img" aria-label="fire">{"🔥"}</span>}
            {emoji === "heart" && <span className="text-2xl" role="img" aria-label="heart">{"💕"}</span>}
            {emoji === "neutral" && <span className="text-2xl" role="img" aria-label="neutral">{"😐"}</span>}
            {emoji === "cold" && <span className="text-2xl" role="img" aria-label="cold">{"🥶"}</span>}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {score >= 60
              ? "Keep depositing to maintain your score!"
              : "Make more deposits together to boost your score."}
          </p>
        </div>
      </div>
    </div>
  )
}
