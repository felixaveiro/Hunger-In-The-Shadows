import { createClient } from "@/lib/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { MapView } from "@/components/map-view"
import { Legend } from "@/components/legend"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import type { DistrictWithStats } from "@/lib/types"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch districts
  const { data: districts } = await supabase.from("districts").select("*").order("name")

  // Fetch latest indicators to calculate risk levels
  const { data: indicators } = await supabase
    .from("malnutrition_indicators")
    .select("*")
    .eq("indicator_type", "stunting")
    .order("year", { ascending: false })

  // Fetch interventions count
  const { data: interventions } = await supabase.from("interventions").select("id").eq("status", "ongoing")

  // Fetch policy briefs count
  const { data: policyBriefs } = await supabase.from("policy_briefs").select("id")

  // Calculate risk levels for each district
  const districtsWithStats: DistrictWithStats[] =
    districts?.map((district) => {
      const districtIndicators = indicators?.filter((ind) => ind.district_id === district.id)
      const latestStunting = districtIndicators?.[0]

      let riskLevel = "low"
      if (latestStunting) {
        const stuntingRate = latestStunting.percentage || 0
        if (stuntingRate > 40) riskLevel = "critical"
        else if (stuntingRate > 30) riskLevel = "high"
        else if (stuntingRate > 20) riskLevel = "medium"
      }

      return {
        ...district,
        stunting_rate: latestStunting?.percentage,
        risk_level: riskLevel,
      }
    }) || []

  const highRiskCount = districtsWithStats.filter((d) => d.risk_level === "high" || d.risk_level === "critical").length

  return (
    <DatabaseSetupChecker>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Malnutrition Dashboard</h1>
            <p className="text-muted-foreground">Monitor and address hidden hunger across Rwanda</p>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/dashboard/data-entry">
                <Plus className="h-4 w-4 mr-2" />
                Add Data
              </Link>
            </Button>
          </div>
        </div>

        <DashboardHeader
          totalDistricts={districts?.length || 0}
          highRiskDistricts={highRiskCount}
          activeInterventions={interventions?.length || 0}
          policyBriefs={policyBriefs?.length || 0}
        />

        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Malnutrition Hotspots Map</CardTitle>
                <CardDescription>Geographic distribution of malnutrition risk across Rwanda</CardDescription>
              </CardHeader>
              <CardContent>
                <MapView districts={districtsWithStats} />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Legend />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/dashboard/analytics">View Analytics</Link>
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/dashboard/predictions">Predictions</Link>
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/dashboard/interventions">Interventions</Link>
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/dashboard/policy-briefs">Policy Briefs</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DatabaseSetupChecker>
  )
}
