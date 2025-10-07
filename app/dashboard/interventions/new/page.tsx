"use client"

import { createClient } from "@/lib/server"
import { InterventionForm } from "@/components/intervention-form"
import { redirect } from "next/navigation"

export default async function NewInterventionPage() {
  const supabase = await createClient()

  const { data: districts } = await supabase.from("districts").select("*").order("name")

  async function createIntervention(formData: any) {
    "use server"

    const supabase = await createClient()

    const { error } = await supabase.from("interventions").insert({
      ...formData,
      status: "proposed",
    })

    if (error) {
      console.error("[v0] Error creating intervention:", error)
      throw error
    }

    redirect("/dashboard/interventions")
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">New Intervention</h1>
        <p className="text-muted-foreground">Create a new intervention proposal</p>
      </div>

      <InterventionForm districts={districts || []} onSubmit={createIntervention} />
    </div>
  )
}
