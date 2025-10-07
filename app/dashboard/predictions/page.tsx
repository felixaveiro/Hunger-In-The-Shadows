import { createClient } from "@/lib/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PredictionCard } from "@/components/prediction-card"
import { PredictionGenerator } from "@/components/prediction-generator"
import { Sparkles } from "lucide-react"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"

export default async function PredictionsPage() {
  const supabase = await createClient()

  // Fetch predictions with district information
  const { data: predictions } = await supabase
    .from("predictions")
    .select("*, districts(name, province)")
    .order("prediction_year", { ascending: false })
    .limit(20)

  const { data: districts } = await supabase.from("districts").select("*").order("name")

  // Group predictions by district
  const predictionsByDistrict = predictions?.reduce(
    (acc, pred: any) => {
      const districtName = pred.districts?.name || "Unknown"
      if (!acc[districtName]) {
        acc[districtName] = []
      }
      acc[districtName].push(pred)
      return acc
    },
    {} as Record<string, any[]>,
  )

  return (
    <DatabaseSetupChecker>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Predictive Models</h1>
            <p className="text-muted-foreground">AI-powered forecasting of malnutrition risk patterns</p>
          </div>
        </div>

        {districts && <PredictionGenerator districts={districts} />}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              AI Prediction Model Information
            </CardTitle>
            <CardDescription>How we forecast malnutrition risk using artificial intelligence</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Model Methodology</h4>
                <p className="text-sm text-muted-foreground">
                  Our AI-powered predictive models use Groq's Llama 3.3 70B to analyze historical malnutrition data,
                  demographic trends, root causes, and intervention effectiveness. The AI considers multiple factors
                  including seasonal patterns, socioeconomic indicators, and regional context to provide comprehensive
                  predictions with actionable insights.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-3 bg-muted rounded-lg">
                  <h5 className="font-semibold text-sm mb-1">Data Sources</h5>
                  <p className="text-xs text-muted-foreground">
                    Historical indicators, root causes, interventions, demographic data
                  </p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <h5 className="font-semibold text-sm mb-1">AI Model</h5>
                  <p className="text-xs text-muted-foreground">Groq Llama 3.3 70B with structured output</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <h5 className="font-semibold text-sm mb-1">Analysis Depth</h5>
                  <p className="text-xs text-muted-foreground">Trend analysis, risk assessment, recommendations</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {predictions && predictions.length > 0 ? (
          <div className="space-y-6">
            {Object.entries(predictionsByDistrict || {}).map(([districtName, districtPredictions]) => (
              <div key={districtName}>
                <h3 className="text-lg font-semibold mb-3">{districtName}</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {districtPredictions.map((prediction: any) => (
                    <PredictionCard key={prediction.id} prediction={prediction} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Sparkles className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-2">No predictions available yet</p>
              <p className="text-sm text-muted-foreground">
                Use the generator above to create your first AI-powered prediction
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DatabaseSetupChecker>
  )
}
