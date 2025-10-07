import { createClient } from "@/lib/server"
import { PolicyBriefCard } from "@/components/policy-brief-card"
import { Button } from "@/components/ui/button"
import { Plus, FileText } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"

export default async function PolicyBriefsPage() {
  let policyBriefs: any[] | null = null

  // If GROQ is configured and endpoint is set, query GROQ proxy
  const groqEndpoint = process.env.GROQ_ENDPOINT || ""

  if (groqEndpoint) {
    try {
      // Simple GROQ query example; assumes documents with type "policyBrief"
      const groqQuery = `*[_type == "policyBrief"] | order(_createdAt desc){..., district->{name, province}}`

      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/api/groq/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: groqQuery }),
      })

      const json = await res.json()
      if (json?.ok && json.result) {
        // Sanitize mapping to same shape as existing policyBriefs
        policyBriefs = (json.result.result || json.result).map((d: any) => ({
          id: d._id || d._key || d.id,
          title: d.title,
          executive_summary: d.executive_summary || d.summary,
          status: d.status || "published",
          districts: d.district ? { name: d.district.name, province: d.district.province } : null,
        }))
      }
    } catch (err) {
      console.error("GROQ fetch failed, falling back to Supabase:", err)
      policyBriefs = null
    }
  }

  if (!policyBriefs) {
    const supabase = await createClient()

    // Fetch policy briefs with district information
    const { data } = await supabase
      .from("policy_briefs")
      .select("*, districts(name, province)")
      .order("created_at", { ascending: false })

    policyBriefs = data
  }

  // Group by status
  const drafts = policyBriefs?.filter((pb) => pb.status === "draft") || []
  const inReview = policyBriefs?.filter((pb) => pb.status === "review") || []
  const approved = policyBriefs?.filter((pb) => pb.status === "approved") || []
  const published = policyBriefs?.filter((pb) => pb.status === "published") || []

  return (
    <DatabaseSetupChecker>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Policy Briefs</h1>
            <p className="text-muted-foreground">Generate and manage evidence-based policy documents</p>
          </div>
          <Button asChild>
            <Link href="/dashboard/policy-briefs/new">
              <Plus className="h-4 w-4 mr-2" />
              New Policy Brief
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Drafts</CardDescription>
              <CardTitle className="text-3xl">{drafts.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>In Review</CardDescription>
              <CardTitle className="text-3xl">{inReview.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Approved</CardDescription>
              <CardTitle className="text-3xl">{approved.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Published</CardDescription>
              <CardTitle className="text-3xl">{published.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card className="bg-muted">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <CardTitle>About Policy Briefs</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Policy briefs are concise documents that present evidence-based recommendations to policymakers and
              stakeholders. They synthesize malnutrition data, root cause analysis, and intervention evidence to propose
              actionable solutions for local implementation.
            </p>
          </CardContent>
        </Card>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All ({policyBriefs?.length || 0})</TabsTrigger>
            <TabsTrigger value="draft">Drafts ({drafts.length})</TabsTrigger>
            <TabsTrigger value="review">In Review ({inReview.length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({approved.length})</TabsTrigger>
            <TabsTrigger value="published">Published ({published.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {policyBriefs && policyBriefs.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {policyBriefs.map((brief) => (
                  <PolicyBriefCard key={brief.id} brief={brief} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground mb-4">No policy briefs yet</p>
                  <Button asChild>
                    <Link href="/dashboard/policy-briefs/new">Create First Policy Brief</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="draft" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {drafts.map((brief) => (
                <PolicyBriefCard key={brief.id} brief={brief} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="review" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {inReview.map((brief) => (
                <PolicyBriefCard key={brief.id} brief={brief} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="approved" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {approved.map((brief) => (
                <PolicyBriefCard key={brief.id} brief={brief} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="published" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {published.map((brief) => (
                <PolicyBriefCard key={brief.id} brief={brief} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DatabaseSetupChecker>
  )
}
