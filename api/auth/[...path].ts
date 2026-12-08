import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleApi } from '../_lib/router.js'

/** Vercel (static + Hobby) encaminha /api/auth/* só com entry dedicado, não pelo catch-all raiz. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handleApi(req, res)
}