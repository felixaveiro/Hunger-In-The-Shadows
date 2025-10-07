import { NextResponse } from 'next/server'
import { createClient } from '@/lib/server'

export async function GET() {
  // Only allow in development
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  try {
    const dbUrlPresent = !!process.env.DATABASE_URL
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || null
    const supaAnon = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const supabase = await createClient()

    const { data: districts } = await supabase.from('districts').select('id').limit(1)

    return NextResponse.json({
      env: { dbUrlPresent, supaUrl, supaAnon },
      db: { districtsExists: Array.isArray(districts) },
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
