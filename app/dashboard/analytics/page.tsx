import { createClient } from "@/lib/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { IndicatorTrendChart } from "@/components/indicator-trend-chart"
import { RiskDistributionChart } from "@/components/risk-distribution-chart"
import { RootCauseChart } from "@/components/root-cause-chart"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"

export default async function AnalyticsPage() {
  const supabase = await createClient()

  // Fetch districts
  const { data: districts } = await supabase.from("districts").select("*").order("name")

  // Fetch all indicators for trend analysis
  const { data: indicators } = await supabase
    .from("malnutrition_indicators")
    .select("*")
    .order("year", { ascending: true })
    .limit(100)

  // Fetch root causes
  const { data: rootCauses } = await supabase.from("root_causes").select("*")

  // Fetch latest indicators
  const { data: latestIndicators } = await supabase
    .from("malnutrition_indicators")
    .select("*, districts(name, province)")
    .eq("indicator_type", "stunting")
    .order("year", { ascending: false })

  // Calculate risk distribution by province
  const { data: latestIndicatorsData } = await supabase
    .from("malnutrition_indicators")
    .select("*, districts(name, province)")
    .eq("indicator_type", "stunting")
    .order("year", { ascending: false })

  const provinceRisks = districts?.reduce(
    (acc, district) => {
      const province = district.province
      if (!acc[province]) {
        acc[province] = { province, low: 0, medium: 0, high: 0, critical: 0 }
      }

      const districtIndicator = latestIndicatorsData?.find((ind: any) => ind.districts?.name === district.name)
      const stuntingRate = districtIndicator?.percentage || 0

      if (stuntingRate > 40) acc[province].critical++
      else if (stuntingRate > 30) acc[province].high++
      else if (stuntingRate > 20) acc[province].medium++
      else acc[province].low++

      return acc
    },
    {} as Record<string, any>,
  )

  const riskDistributionData = Object.values(provinceRisks || {})

  // Calculate root cause distribution
  const rootCauseDistribution = rootCauses?.reduce(
    (acc, cause) => {
      const category = cause.cause_category
      if (!acc[category]) {
        acc[category] = { category, count: 0, severity: 0 }
      }
      acc[category].count++
      acc[category].severity += cause.severity_score || 0
      return acc
    },
    {} as Record<string, any>,
  )

  const rootCauseData = Object.values(rootCauseDistribution || {})

  // Prepare trend data
  const trendData =
    indicators?.map((ind) => ({
      year: ind.year,
      quarter: ind.quarter,
      value: ind.percentage || ind.value,
      indicator_type: ind.indicator_type,
    })) || []

  return (
    <DatabaseSetupChecker>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Analytics & Insights</h1>
          <p className="text-muted-foreground">Comprehensive analysis of malnutrition data and trends</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="root-causes">Root Causes</TabsTrigger>
            <TabsTrigger value="comparisons">Comparisons</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Average Stunting Rate</CardDescription>
                  <CardTitle className="text-3xl">
                    {latestIndicators && latestIndicators.length > 0
                      ? (
                          latestIndicators.reduce((sum: number, ind: any) => sum + (ind.percentage || 0), 0) /
                          latestIndicators.length
                        ).toFixed(1)
                      : "0.0"}
                    %
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Districts Monitored</CardDescription>
                  <CardTitle className="text-3xl">{districts?.length || 0}</CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Root Causes Identified</CardDescription>
                  <CardTitle className="text-3xl">{rootCauses?.length || 0}</CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Data Points Collected</CardDescription>
                  <CardTitle className="text-3xl">{indicators?.length || 0}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <RiskDistributionChart data={riskDistributionData} />
              <RootCauseChart data={rootCauseData} />
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <IndicatorTrendChart
              data={trendData}
              title="Malnutrition Indicators Over Time"
              description="Historical trends of key malnutrition indicators"
            />

            <Card>
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Stunting rates show a gradual decline in most districts over the past 5 years</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Seasonal variations are observed, with higher rates during dry seasons</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Rural districts show higher malnutrition rates compared to urban areas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Interventions in targeted districts have shown measurable improvements</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="root-causes" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <RootCauseChart data={rootCauseData} />

              <Card>
                <CardHeader>
                  <CardTitle>Primary Contributing Factors</CardTitle>
                  <CardDescription>Most significant causes of malnutrition</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {rootCauseData.slice(0, 5).map((cause: any, index: number) => (
                      <div key={cause.category} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-muted-foreground">{index + 1}</span>
                          <span className="capitalize">{cause.category.replace(/_/g, " ")}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{cause.count} districts</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recommended Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-1">Food Security Programs</h4>
                    <p className="text-sm text-muted-foreground">
                      Implement agricultural support and food distribution systems in high-risk areas
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-1">Healthcare Access</h4>
                    <p className="text-sm text-muted-foreground">
                      Expand maternal and child health services, including nutrition counseling
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-1">Education Initiatives</h4>
                    <p className="text-sm text-muted-foreground">
                      Conduct community education on nutrition, hygiene, and child feeding practices
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparisons" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>District Comparisons</CardTitle>
                <CardDescription>Compare malnutrition indicators across districts</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Select districts to compare their performance over time</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DatabaseSetupChecker>
  )
}
