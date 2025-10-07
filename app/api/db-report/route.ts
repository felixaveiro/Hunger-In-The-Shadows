import { NextResponse } from "next/server"
import { createClient } from "@/lib/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const tables = [
      "districts",
      "malnutrition_indicators",
      "predictions",
      "interventions",
      "policy_briefs",
      "root_causes",
    ]

    const results: Record<string, number | null> = {}

    for (const t of tables) {
      try {
        const { count, error } = await supabase.from(t).select("id", { count: "exact", head: true })
        if (error) {
          results[t] = null
        } else {
          // `count` is a number when head:true is used
          results[t] = count ?? 0
        }
      } catch (err) {
        results[t] = null
      }
    }

    return NextResponse.json({ ok: true, results })
  } catch (err) {
    console.error("db-report error:", err)
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}
