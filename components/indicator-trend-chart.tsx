"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface DataPoint {
  year: number
  quarter?: number
  value: number
  indicator_type: string
}

interface IndicatorTrendChartProps {
  data: DataPoint[]
  title: string
  description?: string
}

export function IndicatorTrendChart({ data, title, description }: IndicatorTrendChartProps) {
  // Group data by indicator type
  const groupedData = data.reduce(
    (acc, item) => {
      const key = `${item.year}-Q${item.quarter || 1}`
      if (!acc[key]) {
        acc[key] = { period: key, year: item.year }
      }
      acc[key][item.indicator_type] = item.value
      return acc
    },
    {} as Record<string, any>,
  )

  const chartData = Object.values(groupedData).sort((a, b) => a.year - b.year)

  const indicators = [...new Set(data.map((d) => d.indicator_type))]

  const chartConfig = {
    stunting: {
      label: "Stunting",
      color: "hsl(var(--chart-1))",
    },
    wasting: {
      label: "Wasting",
      color: "hsl(var(--chart-2))",
    },
    underweight: {
      label: "Underweight",
      color: "hsl(var(--chart-3))",
    },
    anemia: {
      label: "Anemia",
      color: "hsl(var(--chart-4))",
    },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              {indicators.map((indicator) => (
                <Line
                  key={indicator}
                  type="monotone"
                  dataKey={indicator}
                  stroke={chartConfig[indicator as keyof typeof chartConfig]?.color || "hsl(var(--chart-5))"}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
