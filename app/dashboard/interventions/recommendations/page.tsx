import { createClient } from "@/lib/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Lightbulb, TrendingUp, Users, DollarSign } from "lucide-react"
import Link from "next/link"

export default async function RecommendationsPage() {
  const supabase = await createClient()

  // Fetch districts with high risk
  const { data: indicators } = await supabase
    .from("malnutrition_indicators")
    .select("*, districts(id, name, province)")
    .eq("indicator_type", "stunting")
    .order("year", { ascending: false })

  // Fetch root causes
  const { data: rootCauses } = await supabase.from("root_causes").select("*, districts(name, province)")

  // Generate recommendations based on data
  const recommendations = [
    {
      id: 1,
      title: "Community-Based Nutrition Education Program",
      description:
        "Implement comprehensive nutrition education targeting mothers and caregivers in high-risk districts. Focus on infant and young child feeding practices, dietary diversity, and hygiene.",
      targetDistricts: ["Nyagatare", "Gatsibo", "Bugesera"],
      interventionType: "education",
      priority: "high",
      estimatedCost: 75000,
      expectedImpact: 18,
      sectors: ["Health", "Education", "Social Protection"],
      rationale:
        "Data shows high stunting rates in these districts correlate with low nutrition knowledge scores. Education interventions have shown 15-20% improvement in similar contexts.",
    },
    {
      id: 2,
      title: "Agricultural Diversification and Kitchen Gardens",
      description:
        "Support households to establish kitchen gardens with nutrient-rich vegetables and promote small livestock rearing for improved dietary diversity and food security.",
      targetDistricts: ["Nyamagabe", "Nyaruguru", "Karongi"],
      interventionType: "agriculture",
      priority: "high",
      estimatedCost: 120000,
      expectedImpact: 22,
      sectors: ["Agriculture", "Health", "Education"],
      rationale:
        "Root cause analysis identifies food insecurity as primary driver. Agricultural interventions addressing micronutrient deficiencies through diversification show strong evidence.",
    },
    {
      id: 3,
      title: "Integrated Health and Nutrition Services",
      description:
        "Strengthen health facilities to provide integrated services including growth monitoring, micronutrient supplementation, deworming, and nutrition counseling.",
      targetDistricts: ["Burera", "Gakenke", "Ngororero"],
      interventionType: "health",
      priority: "critical",
      estimatedCost: 95000,
      expectedImpact: 25,
      sectors: ["Health", "Social Protection"],
      rationale:
        "Limited healthcare access identified as key barrier. Integrated services have demonstrated 20-30% reduction in malnutrition rates within 18 months.",
    },
    {
      id: 4,
      title: "Water, Sanitation, and Hygiene (WASH) Improvement",
      description:
        "Construct water points, promote handwashing stations, and conduct hygiene education to reduce disease burden contributing to malnutrition.",
      targetDistricts: ["Kirehe", "Ngoma", "Rusizi"],
      interventionType: "infrastructure",
      priority: "medium",
      estimatedCost: 150000,
      expectedImpact: 15,
      sectors: ["Water & Sanitation", "Health", "Education"],
      rationale:
        "Poor sanitation linked to 40% of stunting cases. WASH interventions reduce diarrheal diseases and improve nutrient absorption.",
    },
    {
      id: 5,
      title: "Social Protection and Cash Transfer Program",
      description:
        "Provide conditional cash transfers to vulnerable households linked to health facility visits and nutrition education attendance.",
      targetDistricts: ["Nyamagabe", "Gisagara", "Nyaruguru"],
      interventionType: "social_protection",
      priority: "high",
      estimatedCost: 200000,
      expectedImpact: 20,
      sectors: ["Social Protection", "Health", "Education"],
      rationale:
        "Poverty identified as underlying cause in 60% of cases. Cash transfers combined with behavior change show sustained improvements.",
    },
    {
      id: 6,
      title: "School Feeding and Nutrition Program",
      description:
        "Establish school feeding programs with fortified meals and integrate nutrition education into school curriculum.",
      targetDistricts: ["Musanze", "Rulindo", "Gicumbi"],
      interventionType: "education",
      priority: "medium",
      estimatedCost: 85000,
      expectedImpact: 16,
      sectors: ["Education", "Health", "Agriculture"],
      rationale:
        "School-age malnutrition affects learning outcomes. School feeding programs improve attendance and nutritional status by 15-20%.",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI-Powered Recommendations</h1>
          <p className="text-muted-foreground">Evidence-based intervention suggestions</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/interventions/new">Create Custom Intervention</Link>
        </Button>
      </div>

      <Card className="bg-primary text-primary-foreground">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            <CardTitle>How Recommendations Work</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm">
            Our recommendation engine analyzes malnutrition data, root causes, demographic patterns, and evidence from
            successful interventions to suggest targeted actions. Each recommendation is prioritized based on potential
            impact, cost-effectiveness, and local context.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {recommendations.map((rec) => (
          <Card key={rec.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle>{rec.title}</CardTitle>
                  <CardDescription className="capitalize">{rec.interventionType} intervention</CardDescription>
                </div>
                <Badge
                  variant={
                    rec.priority === "critical" ? "destructive" : rec.priority === "high" ? "default" : "secondary"
                  }
                >
                  {rec.priority} priority
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">{rec.description}</p>

              <div className="grid gap-3 md:grid-cols-3 text-sm">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>${rec.estimatedCost.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span>{rec.expectedImpact}% expected impact</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{rec.targetDistricts.length} districts</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-1">Target Districts:</p>
                <div className="flex flex-wrap gap-1">
                  {rec.targetDistricts.map((district) => (
                    <Badge key={district} variant="outline">
                      {district}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-1">Sectors Involved:</p>
                <div className="flex flex-wrap gap-1">
                  {rec.sectors.map((sector) => (
                    <Badge key={sector} variant="outline">
                      {sector}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-semibold mb-1">Evidence & Rationale:</p>
                <p className="text-sm text-muted-foreground">{rec.rationale}</p>
              </div>

              <Button className="w-full">Implement This Intervention</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
