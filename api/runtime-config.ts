import type { VercelRequest, VercelResponse } from '@vercel/node'

function googleClientIdFromEnv(): string {
  return process.env.GOOGLE_CLIENT_ID?.trim() || ''
}

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
  res.status(200).json({ googleClientId: googleClientIdFromEnv() })
}