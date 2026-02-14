import { NextResponse } from "next/server"

const PAYHERO_STATUS_API = "https://backend.payhero.co.ke/api/v2/transaction-status"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const reference = searchParams.get("reference")

    if (!reference) {
      return NextResponse.json({ error: "reference query parameter is required" }, { status: 400 })
    }

    const authToken = process.env.PAYHERO_AUTH_TOKEN

    if (!authToken) {
      return NextResponse.json(
        { error: "PayHero credentials are not configured" },
        { status: 500 }
      )
    }

    const response = await fetch(
      `${PAYHERO_STATUS_API}?reference=${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${authToken}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to check transaction status", details: data },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
