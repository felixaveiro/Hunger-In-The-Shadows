import { NextResponse } from "next/server"
import { createClient } from "@/lib/server"

// This route runs on the server and checks if core tables exist.
export async function GET() {
  try {
    const supabase = await createClient()

    // Try a lightweight query against the districts table
    const { data, error } = await supabase.from("districts").select("id").limit(1)

    if (error) {
      // If table not found, indicate setup required
      const message = (error as any).message || String(error)
      const tablesNotFound = message.includes("Could not find the table") || (error as any).code === "PGRST205"

      return NextResponse.json({ ok: false, tablesNotFound })
    }

    return NextResponse.json({ ok: true, tablesNotFound: false })
  } catch (err) {
    console.error("Error checking DB status:", err)
    return NextResponse.json({ ok: false, tablesNotFound: true })
  }
}
