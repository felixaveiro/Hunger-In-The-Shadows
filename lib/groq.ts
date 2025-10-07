export async function runGroqQuery(query: string, params?: Record<string, any>) {
  const endpoint = (process.env.GROQ_ENDPOINT || "").trim()
  const key = (process.env.GROQ_API_KEY || "").trim()

  if (!endpoint) throw new Error("GROQ_ENDPOINT is not configured in .env.local")
  if (!key) throw new Error("GROQ_API_KEY is not configured in .env.local")

  const body = { query, params: params || {} }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`GROQ request failed: ${res.status} ${text}`)
  }

  const json = await res.json()
  return json
}
