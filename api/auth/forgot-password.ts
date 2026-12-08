import { handleAuthRoute } from '../_lib/auth-handlers.js'
import { wrapVercel } from '../_lib/http.js'

export default wrapVercel(async (req, res, _path) => {
  await handleAuthRoute(req, res, '/api/auth/forgot-password')
})