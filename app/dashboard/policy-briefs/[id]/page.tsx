import { createClient } from "@/lib/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Edit, Share2 } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function PolicyBriefDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: brief } = await supabase
    .from("policy_briefs")
    .select("*, districts(name, province)")
    .eq("id", id)
    .single()

  if (!brief) {
    notFound()
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{brief.title}</h1>
          {brief.districts && (
            <p className="text-muted-foreground">
              {brief.districts.name}, {brief.districts.province}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Badge>{brief.status}</Badge>
        {brief.priority_level && <Badge variant="outline">{brief.priority_level} priority</Badge>}
      </div>

      {brief.executive_summary && (
        <Card>
          <CardHeader>
            <CardTitle>Executive Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{brief.executive_summary}</p>
          </CardContent>
        </Card>
      )}

      {brief.problem_statement && (
        <Card>
          <CardHeader>
            <CardTitle>Problem Statement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{brief.problem_statement}</p>
          </CardContent>
        </Card>
      )}

      {brief.data_analysis && (
        <Card>
          <CardHeader>
            <CardTitle>Data Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{brief.data_analysis}</p>
          </CardContent>
        </Card>
      )}

      {brief.recommendations && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{brief.recommendations}</p>
          </CardContent>
        </Card>
      )}

      {brief.implementation_plan && (
        <Card>
          <CardHeader>
            <CardTitle>Implementation Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{brief.implementation_plan}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Budget & Sectors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {brief.budget_estimate && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Estimated Budget</p>
              <p className="text-2xl font-bold">${brief.budget_estimate.toLocaleString()}</p>
            </div>
          )}

          {brief.target_sectors && brief.target_sectors.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Target Sectors</p>
              <div className="flex flex-wrap gap-2">
                {brief.target_sectors.map((sector) => (
                  <Badge key={sector} variant="outline">
                    {sector}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button asChild variant="outline" className="flex-1 bg-transparent">
          <Link href="/dashboard/policy-briefs">Back to Policy Briefs</Link>
        </Button>
        <Button className="flex-1">
          <Download className="h-4 w-4 mr-2" />
          Download as PDF
        </Button>
      </div>
    </div>
  )
}
