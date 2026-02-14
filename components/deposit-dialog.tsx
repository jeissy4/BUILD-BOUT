"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Smartphone, Loader2, CheckCircle2, XCircle, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useWallet } from "@/lib/wallet-context"

type Step = "form" | "processing" | "success" | "failed" | "timeout"

const POLL_INTERVAL = 3000
const POLL_TIMEOUT = 60000

export function DepositDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { wallet, addDeposit } = useWallet()
  const [step, setStep] = useState<Step>("form")
  const [partner, setPartner] = useState("")
  const [phone, setPhone] = useState("")
  const [amount, setAmount] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [failMessage, setFailMessage] = useState("")
  const [paymentRef, setPaymentRef] = useState("")
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling()
  }, [stopPolling])

  function resetForm() {
    stopPolling()
    setStep("form")
    setPartner("")
    setPhone("")
    setAmount("")
    setError("")
    setSubmitting(false)
    setFailMessage("")
    setPaymentRef("")
  }

  function handleClose() {
    resetForm()
    onOpenChange(false)
  }

  async function pollStatus(reference: string) {
    try {
      const res = await fetch(
        `/api/payhero/status?reference=${encodeURIComponent(reference)}`
      )
      const data = await res.json()

      if (data.status === "SUCCESS") {
        stopPolling()
        addDeposit(partner, Number(amount), phone, reference)
        setStep("success")
        return
      }

      if (data.status === "FAILED") {
        stopPolling()
        setFailMessage(
          data.description || "The M-Pesa transaction was not completed."
        )
        setStep("failed")
        return
      }

      // QUEUED or other status — keep polling
    } catch {
      // Network error — keep polling, don't interrupt
    }
  }

  function startPolling(reference: string) {
    pollingRef.current = setInterval(() => {
      pollStatus(reference)
    }, POLL_INTERVAL)

    timeoutRef.current = setTimeout(() => {
      stopPolling()
      setStep("timeout")
    }, POLL_TIMEOUT)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!partner) {
      setError("Select who is depositing.")
      return
    }
    if (!phone || phone.replace(/\s/g, "").length < 10) {
      setError("Enter a valid M-Pesa phone number.")
      return
    }
    if (!amount || Number(amount) < 10) {
      setError("Minimum deposit is KSh 10.")
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch("/api/payhero/stk-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          phone_number: phone.replace(/\s/g, ""),
          customer_name: partner,
          external_reference: `LoveLock-${Date.now()}`,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Failed to initiate STK push. Please try again.")
        setSubmitting(false)
        return
      }

      const reference = data.reference || data.external_reference
      if (!reference) {
        setError("No payment reference returned. Please try again.")
        setSubmitting(false)
        return
      }

      setPaymentRef(reference)
      setStep("processing")
      setSubmitting(false)
      startPolling(reference)
    } catch {
      setError("Network error. Check your connection and try again.")
      setSubmitting(false)
    }
  }

  async function handleRetry() {
    setStep("form")
    setFailMessage("")
  }

  async function handleManualCheck() {
    if (!paymentRef) return
    setStep("processing")
    startPolling(paymentRef)
  }

  if (!wallet) return null

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose()
        else onOpenChange(v)
      }}
    >
      <DialogContent className="sm:max-w-md bg-card border-border">
        {/* STEP: Form */}
        {step === "form" && (
          <>
            <DialogHeader>
              <DialogTitle className="text-foreground">
                Deposit via M-Pesa
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Enter your details to receive an M-Pesa STK push on your phone
                via PayHero.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 mt-2"
            >
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Who is depositing?</Label>
                <Select value={partner} onValueChange={setPartner}>
                  <SelectTrigger className="bg-background border-input">
                    <SelectValue placeholder="Select partner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={wallet.partnerA}>
                      {wallet.partnerA}
                    </SelectItem>
                    <SelectItem value={wallet.partnerB}>
                      {wallet.partnerB}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="text-foreground">M-Pesa Phone Number</Label>
                <Input
                  placeholder="e.g. 0712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-background border-input"
                />
                <p className="text-xs text-muted-foreground">
                  Safaricom number registered with M-Pesa
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Amount (KSh)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 1000"
                  min={10}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-background border-input"
                />
              </div>

              {error && (
                <p className="text-sm text-destructive font-medium">{error}</p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl py-5 mt-1"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending STK Push...
                  </>
                ) : (
                  <>
                    <Smartphone className="w-4 h-4 mr-2" />
                    Send STK Push
                  </>
                )}
              </Button>
            </form>
          </>
        )}

        {/* STEP: Processing / Polling */}
        {step === "processing" && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-secondary animate-pulse">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Waiting for Payment
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              An M-Pesa STK push has been sent to{" "}
              <span className="font-mono font-medium text-foreground">
                {phone}
              </span>
              . Enter your M-Pesa PIN on your phone to complete the deposit.
            </p>
            <div className="flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg bg-muted text-xs text-muted-foreground font-mono">
              Ref: {paymentRef}
            </div>
          </div>
        )}

        {/* STEP: Success */}
        {step === "success" && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-secondary">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Deposit Successful!
            </h3>
            <p className="text-sm text-muted-foreground text-center">
              KSh {Number(amount).toLocaleString()} deposited by {partner} via
              M-Pesa.
            </p>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-xs text-muted-foreground font-mono">
              Ref: {paymentRef}
            </div>
            <Button
              onClick={handleClose}
              className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
            >
              Done
            </Button>
          </div>
        )}

        {/* STEP: Failed */}
        {step === "failed" && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
              <XCircle className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Payment Failed
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              {failMessage}
            </p>
            <div className="flex gap-3 mt-2">
              <Button
                variant="outline"
                onClick={handleClose}
                className="rounded-xl border-border text-foreground"
              >
                Cancel
              </Button>
              <Button
                onClick={handleRetry}
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
              >
                Try Again
              </Button>
            </div>
          </div>
        )}

        {/* STEP: Timeout */}
        {step === "timeout" && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-accent/10">
              <AlertTriangle className="w-8 h-8 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Payment Pending
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              We haven{"'"}t received a confirmation yet. The STK push may have
              expired. You can check the status manually or try again.
            </p>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-xs text-muted-foreground font-mono">
              Ref: {paymentRef}
            </div>
            <div className="flex gap-3 mt-2">
              <Button
                variant="outline"
                onClick={handleRetry}
                className="rounded-xl border-border text-foreground"
              >
                Try Again
              </Button>
              <Button
                onClick={handleManualCheck}
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
              >
                Check Status
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
