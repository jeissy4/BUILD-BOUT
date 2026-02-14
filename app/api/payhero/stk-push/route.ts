import { NextResponse } from "next/server"

// const PAYHERO_API = "zkw2wMeqyPM8nguUhRmXkmnOzBQ4UrG0x8PdllbC"

export async function POST(request: Request) {
  try {
    const { amount, phone_number, customer_name, external_reference } = await request.json()

    if (!amount || !phone_number) {
      return NextResponse.json({ error: "amount and phone_number are required" }, { status: 400 })
    }

    const authToken = process.env.PAYHERO_AUTH_TOKEN
    const channelId = process.env.PAYHERO_CHANNEL_ID

    if (!authToken || !channelId) {
      return NextResponse.json(
        { error: "PayHero credentials are not configured" },
        { status: 500 }
      )
    }

    // Normalize phone number to 2547XXXXXXXX format
    let normalized = phone_number.replace(/\s+/g, "").replace(/^0/, "254").replace(/^\+/, "")
    if (!normalized.startsWith("254")) {
      normalized = "254" + normalized
    }

    const payload = {
      amount: Number(amount),
      phone_number: normalized,
      channel_id: Number(channelId),
      provider: "m-pesa",
      external_reference: external_reference || `LoveLock-${Date.now()}`,
      customer_name: customer_name || "LoveLock User",
      callback_url: "https://backend.payhero.co.ke/api/v2/payments",
    }

    const response = await fetch("https://backend.payhero.co.ke/api/v2/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authToken}`,
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to initiate STK push", details: data },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
