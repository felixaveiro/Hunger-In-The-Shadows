"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import type { District } from "@/lib/types"

interface PredictionGeneratorProps {
  districts: District[]
}

export function PredictionGenerator({ districts }: PredictionGeneratorProps) {
  const router = useRouter()
  const [districtId, setDistrictId] = useState<string>("")
  const [indicatorType, setIndicatorType] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!districtId || !indicatorType) {
      setError("Please select both district and indicator type")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/predictions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district_id: districtId,
          indicator_type: indicatorType,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to generate prediction")
      }

      // Refresh the page to show new prediction
      router.refresh()

      // Reset form
      setDistrictId("")
      setIndicatorType("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI-Powered Prediction Generator
        </CardTitle>
        <CardDescription>Generate predictions using advanced AI analysis</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="district">District</Label>
          <Select value={districtId} onValueChange={setDistrictId}>
            <SelectTrigger id="district">
              <SelectValue placeholder="Select district" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((district) => (
                <SelectItem key={district.id} value={district.id}>
                  {district.name} ({district.province})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="indicator">Indicator Type</Label>
          <Select value={indicatorType} onValueChange={setIndicatorType}>
            <SelectTrigger id="indicator">
              <SelectValue placeholder="Select indicator" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="stunting">Stunting</SelectItem>
              <SelectItem value="wasting">Wasting</SelectItem>
              <SelectItem value="underweight">Underweight</SelectItem>
              <SelectItem value="anemia">Anemia</SelectItem>
              <SelectItem value="vitamin_a_deficiency">Vitamin A Deficiency</SelectItem>
              <SelectItem value="iron_deficiency">Iron Deficiency</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating AI Prediction...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Prediction
            </>
          )}
        </Button>

        <div className="text-xs text-muted-foreground bg-muted p-3 rounded-md">
          <p className="font-semibold mb-1">AI Analysis includes:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Historical trend analysis</li>
            <li>Root cause consideration</li>
            <li>Intervention effectiveness assessment</li>
            <li>Risk level determination</li>
            <li>Actionable recommendations</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
