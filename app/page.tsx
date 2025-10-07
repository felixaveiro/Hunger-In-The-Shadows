import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Map, BarChart3, TrendingUp, FileText } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-4 mb-16">
          <h1 className="text-5xl font-bold tracking-tight">Hunger In The Shadows</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive platform to track, predict, and address micronutrient deficiencies across Rwanda
          </p>
          <div className="flex gap-4 justify-center mt-8">
            <Button size="lg" asChild>
              <Link href="/dashboard">
                View Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard/data-entry">Enter Data</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-16">
          <Card>
            <CardHeader>
              <Map className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Geospatial Mapping</CardTitle>
              <CardDescription>Visualize malnutrition hotspots across all districts</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Root Cause Analysis</CardTitle>
              <CardDescription>Identify underlying factors driving malnutrition</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Predictive Models</CardTitle>
              <CardDescription>Forecast future malnutrition risk patterns</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Policy Briefs</CardTitle>
              <CardDescription>Generate actionable recommendations for stakeholders</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl font-bold mb-4">Comprehensive Data Integration</h2>
                <p className="mb-4">
                  Our platform integrates with Rwanda's National Institute of Statistics microdata portal to provide
                  real-time insights into malnutrition indicators including stunting, wasting, underweight, anemia, and
                  vitamin deficiencies.
                </p>
                <Button variant="secondary" asChild>
                  <Link href="/dashboard/analytics">Explore Analytics</Link>
                </Button>
              </div>
              <div className="space-y-4">
                <div className="bg-primary-foreground/10 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Multi-Sector Approach</h3>
                  <p className="text-sm">Health, Agriculture, Education, and Infrastructure interventions</p>
                </div>
                <div className="bg-primary-foreground/10 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Evidence-Based Policy</h3>
                  <p className="text-sm">Data-driven recommendations for local implementation</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
