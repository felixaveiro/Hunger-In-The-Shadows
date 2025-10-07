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
      .limit(10)

    // Fetch root causes
    const { data: rootCauses } = await supabase
      .from("root_causes")
      .select("*")
      .eq("district_id", district_id)
      .order("severity_score", { ascending: false })

    // Fetch predictions
    const { data: predictions } = await supabase
      .from("predictions")
      .select("*")
      .eq("district_id", district_id)
      .order("prediction_year", { ascending: false })
      .limit(3)

    // Generate policy brief content
    const stuntingRate = indicators?.find((i) => i.indicator_type === "stunting")?.percentage || 0
    const wastingRate = indicators?.find((i) => i.indicator_type === "wasting")?.percentage || 0

    const title = `Policy Brief: Addressing Malnutrition in ${district.name} District`

    const executiveSummary = `This policy brief presents evidence-based recommendations to address malnutrition in ${district.name} District, ${district.province} Province. Current data shows a stunting rate of ${stuntingRate.toFixed(1)}% and wasting rate of ${wastingRate.toFixed(1)}%, indicating urgent need for comprehensive interventions. This brief outlines key findings, root causes, and actionable recommendations for local implementation.`

    const problemStatement = `${district.name} District faces significant malnutrition challenges affecting child health and development. Current indicators show:

- Stunting Rate: ${stuntingRate.toFixed(1)}% (children under 5)
- Wasting Rate: ${wastingRate.toFixed(1)}%
- Population Affected: Approximately ${district.population ? Math.round((district.population * stuntingRate) / 100) : "N/A"} children

These rates exceed national targets and require immediate multi-sectoral intervention. Malnutrition impacts cognitive development, educational outcomes, and long-term economic productivity.`

    const rootCausesList =
      rootCauses
        ?.map((rc, i) => `${i + 1}. ${rc.cause_category.replace(/_/g, " ")} (Severity: ${rc.severity_score}/10)`)
        .join("\n") || "Data collection in progress"

    const dataAnalysis = `Analysis of malnutrition data in ${district.name} reveals several key trends:

DATA TRENDS:
- Historical data shows ${stuntingRate > 30 ? "persistently high" : "moderate"} malnutrition rates
- Seasonal variations observed, with peaks during dry seasons
- Geographic clustering in rural areas with limited healthcare access

ROOT CAUSES IDENTIFIED:
${rootCausesList}

PREDICTIVE ANALYSIS:
${predictions && predictions.length > 0 ? `Without intervention, models predict ${predictions[0].predicted_value.toFixed(1)}% stunting rate by ${predictions[0].prediction_year}` : "Predictive models being developed"}

The data indicates that addressing food security, healthcare access, and nutrition education are critical priorities.`

    const recommendations = `Based on comprehensive data analysis, we recommend the following evidence-based interventions:

1. IMMEDIATE ACTIONS (0-6 months):
   - Launch community nutrition education program targeting 5,000 households
   - Establish mobile health clinics for growth monitoring and micronutrient supplementation
   - Distribute fortified food supplements to children under 2 years

2. SHORT-TERM INTERVENTIONS (6-18 months):
   - Implement kitchen garden program in 3,000 households
   - Train 100 community health workers in nutrition counseling
   - Improve water and sanitation infrastructure in high-risk areas

3. LONG-TERM STRATEGIES (18+ months):
   - Integrate nutrition education into school curriculum
   - Establish sustainable agricultural support systems
   - Create social protection mechanisms for vulnerable families

4. CROSS-CUTTING MEASURES:
   - Strengthen multi-sectoral coordination (Health, Agriculture, Education)
   - Establish monitoring and evaluation framework
   - Engage community leaders and local organizations`

    const implementationPlan = `PHASE 1 (Months 1-3): Planning & Mobilization
- Establish district nutrition coordination committee
- Conduct community sensitization meetings
- Recruit and train staff
- Procure necessary supplies and equipment

PHASE 2 (Months 4-12): Implementation
- Launch nutrition education campaigns
- Begin mobile health clinic operations
- Distribute seeds and training for kitchen gardens
- Start growth monitoring and supplementation programs

PHASE 3 (Months 13-24): Scale-Up & Sustainability
- Expand successful interventions to additional sectors
- Establish community-led nutrition groups
- Integrate programs into existing health systems
- Develop local capacity for continued implementation

MONITORING & EVALUATION:
- Quarterly data collection on key indicators
- Mid-term evaluation at 12 months
- Final evaluation at 24 months
- Continuous feedback loops for program adjustment`

    const estimatedBudget = 250000 // Base estimate

    return NextResponse.json({
      title,
      executive_summary: executiveSummary,
      problem_statement: problemStatement,
      data_analysis: dataAnalysis,
      recommendations,
      implementation_plan: implementationPlan,
      budget_estimate: estimatedBudget,
      priority_level: stuntingRate > 35 ? "critical" : stuntingRate > 25 ? "high" : "medium",
      target_sectors: ["Health", "Agriculture", "Education", "Water & Sanitation", "Social Protection"],
    })
  } catch (error) {
    console.error("[v0] Error generating policy brief:", error)
    return NextResponse.json({ error: "Failed to generate policy brief" }, { status: 500 })
  }
}
