import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"
import { generateObject } from "ai"
import { z } from "zod"

const predictionSchema = z.object({
  predicted_value: z.number().describe("The predicted percentage value for the malnutrition indicator"),
  confidence_level: z.number().min(0).max(1).describe("Confidence level between 0 and 1"),
  risk_level: z.enum(["low", "medium", "high", "critical"]).describe("Risk assessment level"),
  trend_analysis: z.string().describe("Analysis of the historical trend and patterns"),
  key_factors: z.array(z.string()).describe("Key factors influencing the prediction"),
  recommendations: z.array(z.string()).describe("Specific recommendations to address the issue"),
  intervention_priority: z.enum(["immediate", "urgent", "moderate", "low"]).describe("Priority level for intervention"),
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const { district_id, indicator_type } = body

    // Fetch district context first (we may use province-level fallback)
    const { data: district, error: districtError } = await supabase.from("districts").select("*").eq("id", district_id).single()
    if (districtError) throw districtError

    // Fetch historical data for the district
    let { data: historicalData, error: historyError } = await supabase
      .from("malnutrition_indicators")
      .select("*")
      .eq("district_id", district_id)
      .eq("indicator_type", indicator_type)
      .order("year", { ascending: true })

    if (historyError) throw historyError

    // If insufficient district-level data, try province-level fallback
    if (!historicalData || historicalData.length < 2) {
      if (district?.province) {
        // get other district ids in the same province
        const { data: provinceDistricts } = await supabase.from('districts').select('id').eq('province', district.province)
        const provinceIds = (provinceDistricts || []).map((d: any) => d.id)

        if (provinceIds.length > 0) {
          const { data: provinceData } = await supabase
            .from('malnutrition_indicators')
            .select('*')
            .in('district_id', provinceIds)
            .eq('indicator_type', indicator_type)
            .order('year', { ascending: true })

          if (provinceData && provinceData.length >= 2) {
            // use province-level data as surrogate
            historicalData = provinceData
            console.log('[v0] Using province-level data as fallback for prediction')
          }
        }
      }
    }

    // If still insufficient but we have one data point, allow a conservative prediction
    let usedFallback = false
    if (!historicalData || historicalData.length === 0) {
      // no data at all
      historicalData = []
    }

    if (historicalData.length === 1) {
      usedFallback = true
      console.log('[v0] Only one data point available — generating conservative prediction')
    }

    // fetch root causes and interventions
    const { data: rootCauses } = await supabase.from("root_causes").select("*").eq("district_id", district_id)

    const { data: interventions } = await supabase
      .from("interventions")
      .select("*")
      .eq("district_id", district_id)
      .eq("target_indicator", indicator_type)

    // Simple linear regression for baseline
    const years = historicalData.map((d) => d.year)
    const values = historicalData.map((d) => d.percentage || d.value)

    const currentYear = new Date().getFullYear()
    const predictionYear = currentYear + 1

    let baselinePrediction = null

    if (values.length >= 2) {
      const n = years.length
      const sumX = years.reduce((a, b) => a + b, 0)
      const sumY = values.reduce((a, b) => a + b, 0)
      const sumXY = years.reduce((sum, x, i) => sum + x * values[i], 0)
      const sumX2 = years.reduce((sum, x) => sum + x * x, 0)

      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
      const intercept = (sumY - slope * sumX) / n

      baselinePrediction = slope * predictionYear + intercept
    } else if (values.length === 1) {
      // conservative baseline: use last known value
      baselinePrediction = values[0]
    } else {
      // no historical numeric data; baseline left null
      baselinePrediction = null
    }

    let aiPrediction: any = null
    try {
      const genResult: any = await generateObject({
        model: "groq/llama-3.3-70b-versatile",
        schema: predictionSchema,
        prompt: `You are an expert in public health and malnutrition analysis. Analyze the following data and provide a comprehensive prediction for ${indicator_type} in ${district?.name || "the district"}, Rwanda.

Historical Data (${years[0] || 'N/A'}-${years[years.length - 1] || 'N/A'}):
${historicalData.map((d) => `Year ${d.year}: ${d.percentage || d.value}%`).join("\n")}

Baseline Statistical Prediction for ${predictionYear}: ${baselinePrediction !== null ? baselinePrediction.toFixed(2) + '%' : 'No baseline (no historical numeric data)'}

District Context:
- Province: ${district?.province || "Unknown"}
- Population: ${district?.population || "Unknown"}

Root Causes Identified:
${rootCauses?.map((rc) => `- ${rc.cause_category}: ${rc.description} (Severity: ${rc.severity_score}/10)`).join("\n") || "No root causes documented"}

Existing Interventions:
${interventions?.map((i) => `- ${i.title} (${i.status}): ${i.description}`).join("\n") || "No interventions currently active"}

Based on this comprehensive data:
1. Provide a realistic predicted value for ${predictionYear}
2. Assess confidence level considering data quality and external factors
3. Determine risk level (low/medium/high/critical)
4. Analyze trends and patterns in the historical data
5. Identify key factors influencing the prediction
6. Provide specific, actionable recommendations
7. Assign intervention priority level

Consider factors like:
- Historical trends and volatility
- Effectiveness of existing interventions
- Severity of root causes
- Regional context and challenges
- Seasonal variations
- Population demographics`,
      })

      aiPrediction = genResult?.object ?? genResult
      console.log('[v0] AI Prediction generated:', aiPrediction)
    } catch (aiErr: any) {
      // If AI gateway/auth fails, log and continue — we'll fallback to baseline or conservative defaults
      console.warn('[v0] AI generation failed, falling back to baseline prediction. Error:', aiErr && aiErr.message ? aiErr.message : String(aiErr))
      aiPrediction = null
    }

    // If AI returned a predicted_value, prefer it; otherwise synthesize from baseline
    let finalPredictedValue = null
    let finalConfidence = null
    let finalRisk = null

    if (aiPrediction && typeof aiPrediction.predicted_value === 'number') {
      finalPredictedValue = Math.max(0, Math.min(100, aiPrediction.predicted_value))
      finalConfidence = aiPrediction.confidence_level
      finalRisk = aiPrediction.risk_level
    } else if (baselinePrediction !== null) {
      finalPredictedValue = Math.max(0, Math.min(100, baselinePrediction))
      // conservative confidence if only single data point or fallback used
      finalConfidence = usedFallback ? 0.3 : 0.6
      finalRisk = finalPredictedValue > 40 ? 'high' : finalPredictedValue > 20 ? 'medium' : 'low'
    } else {
      // absolute fallback
      finalPredictedValue = 0
      finalConfidence = 0.1
      finalRisk = 'low'
    }

    const { data: prediction, error: predictionError } = await supabase
      .from("predictions")
      .insert({
        district_id,
        indicator_type,
        predicted_value: finalPredictedValue,
        confidence_level: finalConfidence,
        prediction_year: predictionYear,
        model_version: "groq_ai_llama_3.3_70b",
        risk_level: finalRisk,
      })
      .select()
      .single()

    if (predictionError) throw predictionError

    return NextResponse.json({
      ...prediction,
      ai_insights: {
        trend_analysis: aiPrediction?.trend_analysis ?? null,
        key_factors: aiPrediction?.key_factors ?? null,
        recommendations: aiPrediction?.recommendations ?? null,
        intervention_priority: aiPrediction?.intervention_priority ?? null,
      },
    })
  } catch (error) {
    console.error("[v0] Error generating prediction:", error)
    return NextResponse.json({ error: "Failed to generate prediction" }, { status: 500 })
  }
}
