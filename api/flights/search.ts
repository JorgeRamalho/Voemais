import { handleBookingRoute } from '../_lib/booking-handlers.js'
import { wrapVercel } from '../_lib/http.js'

export default wrapVercel(async (req, res, _path) => {
  await handleBookingRoute(req, res, '/api/flights/search')
})