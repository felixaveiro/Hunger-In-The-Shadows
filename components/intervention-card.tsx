"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, DollarSign, Target, Users } from "lucide-react"
import type { Intervention } from "@/lib/types"

interface InterventionCardProps {
  intervention: Intervention & { districts?: { name: string; province: string } }
  onStatusChange?: (id: string, status: string) => void
}

export function InterventionCard({ intervention, onStatusChange }: InterventionCardProps) {
  const getStatusBadge = (status?: string) => {
    const variants = {
      proposed: "secondary" as const,
      approved: "default" as const,
      ongoing: "default" as const,
      completed: "secondary" as const,
    }

    return <Badge variant={variants[status as keyof typeof variants] || "secondary"}>{status}</Badge>
  }

  const getPriorityBadge = (priority?: string) => {
    const variants = {
      low: "secondary" as const,
      medium: "default" as const,
      high: "destructive" as const,
      critical: "destructive" as const,
    }

    return <Badge variant={variants[priority as keyof typeof variants] || "secondary"}>{priority} priority</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{intervention.title}</CardTitle>
            {intervention.districts && (
              <CardDescription>
                {intervention.districts.name}, {intervention.districts.province}
              </CardDescription>
            )}
          </div>
          <div className="flex gap-2">
            {intervention.status && getStatusBadge(intervention.status)}
            {intervention.priority && getPriorityBadge(intervention.priority)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {intervention.description && <p className="text-sm text-muted-foreground">{intervention.description}</p>}

        <div className="grid gap-3 text-sm">
          {intervention.intervention_type && (
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="capitalize">{intervention.intervention_type.replace(/_/g, " ")}</span>
            </div>
          )}

          {intervention.estimated_cost && (
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span>Estimated Cost: ${intervention.estimated_cost.toLocaleString()}</span>
            </div>
          )}

          {intervention.estimated_impact && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>Expected Impact: {intervention.estimated_impact}% improvement</span>
            </div>
          )}

          {(intervention.start_date || intervention.end_date) && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>
                {intervention.start_date && new Date(intervention.start_date).toLocaleDateString()}
                {intervention.end_date && ` - ${new Date(intervention.end_date).toLocaleDateString()}`}
              </span>
            </div>
          )}

          {intervention.sectors && intervention.sectors.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {intervention.sectors.map((sector) => (
                <Badge key={sector} variant="outline" className="text-xs">
                  {sector}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {onStatusChange && intervention.status !== "completed" && (
          <div className="flex gap-2 pt-2">
            {intervention.status === "proposed" && (
              <Button size="sm" onClick={() => onStatusChange(intervention.id, "approved")}>
                Approve
              </Button>
            )}
            {intervention.status === "approved" && (
              <Button size="sm" onClick={() => onStatusChange(intervention.id, "ongoing")}>
                Start Implementation
              </Button>
            )}
            {intervention.status === "ongoing" && (
              <Button size="sm" onClick={() => onStatusChange(intervention.id, "completed")}>
                Mark Complete
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
