import { handleReservationsRoute } from './_lib/reservations-handlers.js'
import { wrapVercel } from './_lib/http.js'

export default wrapVercel(async (req, res, _path) => {
  await handleReservationsRoute(req, res, '/api/reservations')
})