"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface RiskDistributionChartProps {
  data: {
    province: string
    low: number
    medium: number
    high: number
    critical: number
  }[]
}

export function RiskDistributionChart({ data }: RiskDistributionChartProps) {
  const chartConfig = {
    low: {
      label: "Low Risk",
      color: "hsl(142, 76%, 36%)",
    },
    medium: {
      label: "Medium Risk",
      color: "hsl(38, 92%, 50%)",
    },
    high: {
      label: "High Risk",
      color: "hsl(0, 84%, 60%)",
    },
    critical: {
      label: "Critical Risk",
      color: "hsl(0, 63%, 31%)",
    },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk Distribution by Province</CardTitle>
        <CardDescription>Number of districts in each risk category</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="province" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar dataKey="low" fill="var(--color-low)" stackId="a" />
              <Bar dataKey="medium" fill="var(--color-medium)" stackId="a" />
              <Bar dataKey="high" fill="var(--color-high)" stackId="a" />
              <Bar dataKey="critical" fill="var(--color-critical)" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
