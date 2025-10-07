import { createClient } from "@/lib/server"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { TrendingUp, Star } from "lucide-react"

export default async function AIAnalysisPage() {
  const supabase = await createClient()

  // Fetch basic counts
  const [{ data: districts }, { data: indicators }, { data: rootCauses }] = await Promise.all([
    supabase.from("districts").select("id,name,province").order("name"),
    supabase.from("malnutrition_indicators").select("*").limit(1000),
    supabase.from("root_causes").select("*").limit(1000),
  ])

  const districtCount = districts?.length || 0
  const indicatorCount = indicators?.length || 0
  const rootCauseCount = rootCauses?.length || 0

  // Compute average stunting rate (if present)
  const stunting = (indicators || []).filter((i: any) => i.indicator_type === "stunting")
  const avgStunting = stunting.length ? stunting.reduce((s: number, i: any) => s + (i.percentage || 0), 0) / stunting.length : 0

  // Top root causes by severity_score
  const rootByCategory: Record<string, { category: string; count: number; severity: number }> = {}
  ;(rootCauses || []).forEach((r: any) => {
    const cat = r.cause_category || "unknown"
    if (!rootByCategory[cat]) rootByCategory[cat] = { category: cat, count: 0, severity: 0 }
    rootByCategory[cat].count++
    rootByCategory[cat].severity += Number(r.severity_score || 0)
  })

  const sortedRootCauses = Object.values(rootByCategory).sort((a, b) => b.severity - a.severity)

  // Generate simple recommendations based on thresholds
  const recommendations: string[] = []
  if (avgStunting > 35) recommendations.push("Average stunting is critical (>35%). Prioritize broad food security and nutrition programs.")
  else if (avgStunting > 25) recommendations.push("Average stunting is high (>25%). Target interventions to high-risk districts.")
  else recommendations.push("Average stunting is moderate/low. Maintain monitoring and targeted programs.")

  if (sortedRootCauses.length > 0) {
    const top = sortedRootCauses[0]
    if (top.category === "poverty") recommendations.push("Scale up social protection and cash-transfer programs in the most affected districts.")
    if (top.category === "food_insecurity") recommendations.push("Focus on agricultural support, food distribution and storage improvements.")
    if (top.category === "lack_of_healthcare") recommendations.push("Strengthen maternal and child health services and nutrition counseling.")
  }

  return (
    <DatabaseSetupChecker>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI-driven Analysis</h1>
          <p className="text-muted-foreground">Automated insights and recommendations generated from your data</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                <CardTitle>Districts Monitored</CardTitle>
              </div>
              <CardDescription>Active districts in the dataset</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{districtCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                <CardTitle>Data Points</CardTitle>
              </div>
              <CardDescription>Indicators collected</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{indicatorCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Average Stunting Rate</CardTitle>
              <CardDescription>Average percentage across collected stunting indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{avgStunting.toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Top Root Causes (by severity)</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2 list-decimal pl-5">
                {sortedRootCauses.slice(0, 5).map((r) => (
                  <li key={r.category}>
                    <div className="flex justify-between">
                      <div className="capitalize">{r.category.replace(/_/g, " ")}</div>
                      <div className="text-sm text-muted-foreground">score: {r.severity.toFixed(1)}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Actionable suggestions generated from data heuristics</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 list-disc pl-5">
                {recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </DatabaseSetupChecker>
  )
}
