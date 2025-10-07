import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: districts, error } = await supabase.from("districts").select("*").order("name")

    if (error) throw error

    return NextResponse.json(districts)
  } catch (error) {
    console.error("[v0] Error fetching districts:", error)
    return NextResponse.json({ error: "Failed to fetch districts" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const { data, error } = await supabase.from("districts").insert(body).select().single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error creating district:", error)
    return NextResponse.json({ error: "Failed to create district" }, { status: 500 })
  }
}
