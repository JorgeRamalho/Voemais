import type { VercelRequest, VercelResponse } from '@vercel/node'
import type { IncomingMessage, ServerResponse } from 'node:http'

export type JsonBody = Record<string, unknown>

type ReqWithBody = IncomingMessage & { body?: unknown }

export async function readJsonBody(req: ReqWithBody): Promise<JsonBody> {
  if (req.body != null && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as JsonBody
  }
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  if (!chunks.length) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as JsonBody
  } catch {
    return {}
  }
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  }
  res.writeHead(status, headers)
  res.end(JSON.stringify(body))
}

export function jsonError(res: ServerResponse, status: number, message: string, code?: string) {
  sendJson(res, status, { message, code })
}

export function corsPreflight(req: IncomingMessage, res: ServerResponse): boolean {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return true
  }
  return false
}

export function wrapVercel(
  handler: (req: IncomingMessage, res: ServerResponse, url: string) => Promise<void>,
) {
  return async (req: VercelRequest, res: VercelResponse) => {
    const path = (req.url ?? '/').split('?')[0] ?? '/'
    await handler(req, res, path)
  }
}