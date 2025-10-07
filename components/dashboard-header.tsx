import type React from "react"
import { Activity, MapPin, TrendingUp, FileText } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface StatsCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: string
}

function StatsCard({ title, value, icon, trend }: StatsCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
          </div>
          <div className="text-primary">{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}

interface DashboardHeaderProps {
  totalDistricts: number
  highRiskDistricts: number
  activeInterventions: number
  policyBriefs: number
}

export function DashboardHeader({
  totalDistricts,
  highRiskDistricts,
  activeInterventions,
  policyBriefs,
}: DashboardHeaderProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard title="Total Districts" value={totalDistricts} icon={<MapPin className="h-8 w-8" />} />
      <StatsCard
        title="High Risk Areas"
        value={highRiskDistricts}
        icon={<Activity className="h-8 w-8" />}
        trend="Requires immediate attention"
      />
      <StatsCard
        title="Active Interventions"
        value={activeInterventions}
        icon={<TrendingUp className="h-8 w-8" />}
        trend="Ongoing programs"
      />
      <StatsCard title="Policy Briefs" value={policyBriefs} icon={<FileText className="h-8 w-8" />} />
    </div>
  )
}
