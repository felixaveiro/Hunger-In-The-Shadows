import { NextResponse } from "next/server"
import { runGroqQuery } from "@/lib/groq"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { query, params } = body

    if (!query || typeof query !== "string") {
      return NextResponse.json({ ok: false, error: "Missing or invalid query" }, { status: 400 })
    }

    // Execute the query via server helper
    const result = await runGroqQuery(query, params)

    return NextResponse.json({ ok: true, result })
  } catch (err) {
    console.error("GROQ proxy error:", err)
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}
