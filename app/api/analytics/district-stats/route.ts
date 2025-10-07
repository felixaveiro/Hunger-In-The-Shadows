import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const districtId = searchParams.get("district_id")

    if (!districtId) {
      return NextResponse.json({ error: "District ID is required" }, { status: 400 })
    }

    // Fetch latest indicators for the district
    const { data: indicators, error: indicatorsError } = await supabase
      .from("malnutrition_indicators")
      .select("*")
      .eq("district_id", districtId)
      .order("year", { ascending: false })
      .limit(10)

    if (indicatorsError) throw indicatorsError

    // Fetch predictions
    const { data: predictions, error: predictionsError } = await supabase
      .from("predictions")
      .select("*")
      .eq("district_id", districtId)
      .order("prediction_year", { ascending: false })
      .limit(5)

    if (predictionsError) throw predictionsError

    // Fetch interventions
    const { data: interventions, error: interventionsError } = await supabase
      .from("interventions")
      .select("*")
      .eq("district_id", districtId)
      .order("created_at", { ascending: false })

    if (interventionsError) throw interventionsError

    // Fetch root causes
    const { data: rootCauses, error: rootCausesError } = await supabase
      .from("root_causes")
      .select("*")
      .eq("district_id", districtId)
      .order("severity_score", { ascending: false })

    if (rootCausesError) throw rootCausesError

    return NextResponse.json({
      indicators,
      predictions,
      interventions,
      rootCauses,
    })
  } catch (error) {
    console.error("[v0] Error fetching district stats:", error)
    return NextResponse.json({ error: "Failed to fetch district statistics" }, { status: 500 })
  }
}
