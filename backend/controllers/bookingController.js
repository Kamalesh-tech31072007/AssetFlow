const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getMyBookings, createBooking, updateBooking } = require('../services/employeeService');

const listBookings = asyncHandler(async (req, res) => {
  const bookings = await getMyBookings(req.user.id);
  return successResponse(res, 'Bookings retrieved successfully', bookings, 200);
});

const create = asyncHandler(async (req, res) => {
  const booking = await createBooking({
    resourceId: req.body.resourceId,
    resourceName: req.body.resourceName,
    userId: req.user.id,
    bookingDate: req.body.date,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    purpose: req.body.purpose,
  });
  return successResponse(res, 'Booking created successfully', booking, 201);
});

const cancel = asyncHandler(async (req, res) => {
  const booking = await updateBooking(req.params.id, req.user.id, { status: 'Cancelled' });
  return successResponse(res, 'Booking cancelled successfully', booking, 200);
});

const reschedule = asyncHandler(async (req, res) => {
  const booking = await updateBooking(req.params.id, req.user.id, {
    booking_date: req.body.date,
    start_time: req.body.startTime,
    end_time: req.body.endTime,
    purpose: req.body.purpose,
  });
  return successResponse(res, 'Booking rescheduled successfully', booking, 200);
});

module.exports = { listBookings, create, cancel, reschedule };
