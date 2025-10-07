import { createClient } from "@/lib/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const districtId = searchParams.get("district_id")
    const indicatorType = searchParams.get("indicator_type")
    const year = searchParams.get("year")

    let query = supabase.from("malnutrition_indicators").select("*, districts(name, province)")

    if (districtId) {
      query = query.eq("district_id", districtId)
    }
    if (indicatorType) {
      query = query.eq("indicator_type", indicatorType)
    }
    if (year) {
      query = query.eq("year", Number.parseInt(year))
    }

    const { data, error } = await query.order("year", { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching indicators:", error)
    return NextResponse.json({ error: "Failed to fetch indicators" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const { data, error } = await supabase.from("malnutrition_indicators").insert(body).select().single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error creating indicator:", error)
    return NextResponse.json({ error: "Failed to create indicator" }, { status: 500 })
  }
}
