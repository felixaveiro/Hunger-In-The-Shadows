"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PolicyBriefForm } from "@/components/policy-brief-form"
import type { District } from "@/lib/types"

export default function NewPolicyBriefPage() {
  const router = useRouter()
  const [districts, setDistricts] = useState<District[]>([])

  // Fetch districts on mount
  useState(() => {
    fetch("/api/districts")
      .then((res) => res.json())
      .then((data) => setDistricts(data))
  })

  async function createPolicyBrief(formData: any) {
    const response = await fetch("/api/policy-briefs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        status: "draft",
      }),
    })

    if (!response.ok) {
      throw new Error("Failed to create policy brief")
    }

    router.push("/dashboard/policy-briefs")
  }

  async function generatePolicyBrief(districtId: string) {
    const response = await fetch("/api/policy-briefs/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ district_id: districtId }),
    })

    if (!response.ok) {
      throw new Error("Failed to generate policy brief")
    }

    return response.json()
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">New Policy Brief</h1>
        <p className="text-muted-foreground">Create a new evidence-based policy document</p>
      </div>

      <PolicyBriefForm districts={districts} onSubmit={createPolicyBrief} onGenerate={generatePolicyBrief} />
    </div>
  )
}
