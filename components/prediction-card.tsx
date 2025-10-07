import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus, Lightbulb, AlertTriangle } from "lucide-react"
import type { Prediction } from "@/lib/types"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"

interface PredictionCardProps {
  prediction: Prediction
  districtName?: string
}

export function PredictionCard({ prediction, districtName }: PredictionCardProps) {
  const getRiskBadge = (riskLevel?: string) => {
    if (!riskLevel) return null

    const variants = {
      low: "secondary" as const,
      medium: "default" as const,
      high: "destructive" as const,
      critical: "destructive" as const,
    }

    return <Badge variant={variants[riskLevel as keyof typeof variants]}>{riskLevel} risk</Badge>
  }

  const getTrendIcon = () => {
    if (!prediction.confidence_level) return <Minus className="h-4 w-4" />
    if (prediction.confidence_level > 0.7) return <TrendingUp className="h-4 w-4 text-red-500" />
    if (prediction.confidence_level < 0.3) return <TrendingDown className="h-4 w-4 text-green-500" />
    return <Minus className="h-4 w-4 text-amber-500" />
  }

  const getPriorityBadge = (priority?: string) => {
    if (!priority) return null

    const variants = {
      immediate: "destructive" as const,
      urgent: "destructive" as const,
      moderate: "default" as const,
      low: "secondary" as const,
    }

    return <Badge variant={variants[priority as keyof typeof variants]}>{priority} priority</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{prediction.indicator_type.replace(/_/g, " ")}</CardTitle>
            {districtName && <CardDescription>{districtName}</CardDescription>}
          </div>
          {getTrendIcon()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">{prediction.predicted_value.toFixed(1)}%</span>
            <span className="text-sm text-muted-foreground">
              predicted for {prediction.prediction_year}
              {prediction.prediction_quarter && ` Q${prediction.prediction_quarter}`}
            </span>
          </div>
          {prediction.confidence_level && (
            <div className="text-sm text-muted-foreground">
              Confidence: {(prediction.confidence_level * 100).toFixed(0)}%
            </div>
          )}
          <div className="flex gap-2 flex-wrap">
            {prediction.risk_level && getRiskBadge(prediction.risk_level)}
            {prediction.ai_insights?.intervention_priority &&
              getPriorityBadge(prediction.ai_insights.intervention_priority)}
          </div>

          {prediction.ai_insights && (
            <Collapsible className="mt-4">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-start">
                  <Lightbulb className="h-4 w-4 mr-2" />
                  View AI Insights
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-3 mt-3">
                {prediction.ai_insights.trend_analysis && (
                  <div className="text-sm">
                    <h5 className="font-semibold mb-1">Trend Analysis</h5>
                    <p className="text-muted-foreground">{prediction.ai_insights.trend_analysis}</p>
                  </div>
                )}

                {prediction.ai_insights.key_factors && prediction.ai_insights.key_factors.length > 0 && (
                  <div className="text-sm">
                    <h5 className="font-semibold mb-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Key Factors
                    </h5>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      {prediction.ai_insights.key_factors.map((factor, idx) => (
                        <li key={idx}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {prediction.ai_insights.recommendations && prediction.ai_insights.recommendations.length > 0 && (
                  <div className="text-sm">
                    <h5 className="font-semibold mb-1">Recommendations</h5>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      {prediction.ai_insights.recommendations.map((rec, idx) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CollapsibleContent>
            </Collapsible>
          )}

          {prediction.model_version && (
            <div className="text-xs text-muted-foreground pt-2 border-t">Model: {prediction.model_version}</div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
