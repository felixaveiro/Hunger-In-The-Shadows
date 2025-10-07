import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const { district_id } = body

    // Fetch district data
    const { data: district } = await supabase.from("districts").select("*").eq("id", district_id).single()

    if (!district) {
      return NextResponse.json({ error: "District not found" }, { status: 404 })
    }

    // Fetch latest indicators
    const { data: indicators } = await supabase
      .from("malnutrition_indicators")
      .select("*")
      .eq("district_id", district_id)
      .order("year", { ascending: false })
      .limit(5)

    // Fetch root causes
    const { data: rootCauses } = await supabase
      .from("root_causes")
      .select("*")
      .eq("district_id", district_id)
      .order("severity_score", { ascending: false })

    // Generate recommendations based on data
    const recommendations = []

    // Check stunting rate
    const stuntingIndicator = indicators?.find((i) => i.indicator_type === "stunting")
    if (stuntingIndicator && stuntingIndicator.percentage > 30) {
      recommendations.push({
        title: "Urgent Nutrition Education Program",
        description: "Implement intensive community-based nutrition education targeting mothers and caregivers",
        intervention_type: "education",
        priority: "critical",
        estimated_cost: 50000,
        estimated_impact: 20,
        sectors: ["Health", "Education"],
      })
    }

    // Check for food insecurity root cause
    const foodInsecurity = rootCauses?.find((rc) => rc.cause_category === "food_insecurity")
    if (foodInsecurity && foodInsecurity.severity_score > 7) {
      recommendations.push({
        title: "Agricultural Support and Kitchen Gardens",
        description: "Support households with seeds, training, and resources for kitchen gardens",
        intervention_type: "agriculture",
        priority: "high",
        estimated_cost: 75000,
        estimated_impact: 25,
        sectors: ["Agriculture", "Health"],
      })
    }

    // Check for healthcare access issues
    const healthcareAccess = rootCauses?.find((rc) => rc.cause_category === "lack_of_healthcare")
    if (healthcareAccess) {
      recommendations.push({
        title: "Mobile Health Clinics",
        description: "Deploy mobile health units for regular growth monitoring and nutrition services",
        intervention_type: "health",
        priority: "high",
        estimated_cost: 100000,
        estimated_impact: 22,
        sectors: ["Health"],
      })
    }

    return NextResponse.json({
      district: district.name,
      recommendations,
      data_summary: {
        indicators_count: indicators?.length || 0,
        root_causes_count: rootCauses?.length || 0,
      },
    })
  } catch (error) {
    console.error("[v0] Error generating recommendations:", error)
    return NextResponse.json({ error: "Failed to generate recommendations" }, { status: 500 })
  }
}
