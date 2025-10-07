export async function apiGet(path: string) {
  const res = await fetch(path, { cache: 'no-store' })
  if (!res.ok) {
    const payload = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(payload?.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

export async function apiPost(path: string, body: any) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const payload = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(payload?.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

export async function apiPatch(path: string, body: any) {
  const res = await fetch(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const payload = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(payload?.error || `Request failed: ${res.status}`)
  }
  return res.json()
}
