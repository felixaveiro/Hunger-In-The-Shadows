import { createClient } from "@/lib/server"
import { InterventionCard } from "@/components/intervention-card"
import { Button } from "@/components/ui/button"
import { Plus, Sparkles } from "lucide-react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"

export default async function InterventionsPage() {
  const supabase = await createClient()

  // Fetch interventions with district information
  const { data: interventions } = await supabase
    .from("interventions")
    .select("*, districts(name, province)")
    .order("created_at", { ascending: false })

  // Group by status
  const proposed = interventions?.filter((i) => i.status === "proposed") || []
  const approved = interventions?.filter((i) => i.status === "approved") || []
  const ongoing = interventions?.filter((i) => i.status === "ongoing") || []
  const completed = interventions?.filter((i) => i.status === "completed") || []

  return (
    <DatabaseSetupChecker>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Interventions</h1>
            <p className="text-muted-foreground">Manage and track malnutrition interventions</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/interventions/recommendations">
                <Sparkles className="h-4 w-4 mr-2" />
                Get Recommendations
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/interventions/new">
                <Plus className="h-4 w-4 mr-2" />
                New Intervention
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Proposed</CardDescription>
              <CardTitle className="text-3xl">{proposed.length}</CardTitle>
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
              <CardDescription>Ongoing</CardDescription>
              <CardTitle className="text-3xl">{ongoing.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl">{completed.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All ({interventions?.length || 0})</TabsTrigger>
            <TabsTrigger value="proposed">Proposed ({proposed.length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({approved.length})</TabsTrigger>
            <TabsTrigger value="ongoing">Ongoing ({ongoing.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {interventions && interventions.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {interventions.map((intervention) => (
                  <InterventionCard key={intervention.id} intervention={intervention} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground mb-4">No interventions yet</p>
                  <Button asChild>
                    <Link href="/dashboard/interventions/new">Create First Intervention</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="proposed" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {proposed.map((intervention) => (
                <InterventionCard key={intervention.id} intervention={intervention} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="approved" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {approved.map((intervention) => (
                <InterventionCard key={intervention.id} intervention={intervention} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="ongoing" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {ongoing.map((intervention) => (
                <InterventionCard key={intervention.id} intervention={intervention} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {completed.map((intervention) => (
                <InterventionCard key={intervention.id} intervention={intervention} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DatabaseSetupChecker>
  )
}
