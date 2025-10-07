import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const districtId = searchParams.get("district_id")

    let query = supabase.from("policy_briefs").select("*, districts(name, province)")

    if (districtId) {
      query = query.eq("district_id", districtId)
    }

    const { data, error } = await query.order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching policy briefs:", error)
    return NextResponse.json({ error: "Failed to fetch policy briefs" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const { data, error } = await supabase.from("policy_briefs").insert(body).select().single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error creating policy brief:", error)
    return NextResponse.json({ error: "Failed to create policy brief" }, { status: 500 })
  }
}
