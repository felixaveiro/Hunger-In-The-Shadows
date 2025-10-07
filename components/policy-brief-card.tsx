import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, Download, Eye } from "lucide-react"
import Link from "next/link"
import type { PolicyBrief } from "@/lib/types"

interface PolicyBriefCardProps {
  brief: PolicyBrief & { districts?: { name: string; province: string } }
}

export function PolicyBriefCard({ brief }: PolicyBriefCardProps) {
  const getStatusBadge = (status?: string) => {
    const variants = {
      draft: "secondary" as const,
      review: "default" as const,
      approved: "default" as const,
      published: "secondary" as const,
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

    return <Badge variant={variants[priority as keyof typeof variants] || "secondary"}>{priority}</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">{brief.title}</CardTitle>
            </div>
            {brief.districts && (
              <CardDescription>
                {brief.districts.name}, {brief.districts.province}
              </CardDescription>
            )}
          </div>
          <div className="flex gap-2">
            {brief.status && getStatusBadge(brief.status)}
            {brief.priority_level && getPriorityBadge(brief.priority_level)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {brief.executive_summary && (
          <p className="text-sm text-muted-foreground line-clamp-3">{brief.executive_summary}</p>
        )}

        {brief.target_sectors && brief.target_sectors.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {brief.target_sectors.map((sector) => (
              <Badge key={sector} variant="outline" className="text-xs">
                {sector}
              </Badge>
            ))}
          </div>
        )}

        {brief.budget_estimate && (
          <div className="text-sm">
            <span className="text-muted-foreground">Budget: </span>
            <span className="font-semibold">${brief.budget_estimate.toLocaleString()}</span>
          </div>
        )}

        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild className="flex-1 bg-transparent">
            <Link href={`/dashboard/policy-briefs/${brief.id}`}>
              <Eye className="h-4 w-4 mr-2" />
              View
            </Link>
          </Button>
          <Button size="sm" variant="outline" className="flex-1 bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
