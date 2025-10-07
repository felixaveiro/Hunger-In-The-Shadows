import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const districtId = searchParams.get("district_id")

    let query = supabase.from("root_causes").select("*, districts(name, province)")

    if (districtId) {
      query = query.eq("district_id", districtId)
    }

    const { data, error } = await query.order("severity_score", { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching root causes:", error)
    return NextResponse.json({ error: "Failed to fetch root causes" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const { data, error } = await supabase.from("root_causes").insert(body).select().single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error creating root cause:", error)
    return NextResponse.json({ error: "Failed to create root cause" }, { status: 500 })
  }
}
