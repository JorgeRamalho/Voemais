import { handleAuthRoute } from '../_lib/auth-handlers'
import { wrapVercel } from '../_lib/http'

export default wrapVercel(async (req, res, _path) => {
  await handleAuthRoute(req, res, '/api/auth/register')
})