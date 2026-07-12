import api from './api';

export const getBookings = () => api.get('/bookings');
export const createBooking = (payload: { resourceId: string; resourceName: string; date: string; startTime: string; endTime: string; purpose: string }) => api.post('/bookings', payload);
export const updateBooking = (id: string | number, payload: { date?: string; startTime?: string; endTime?: string; purpose?: string }) => api.patch(`/bookings/${id}/reschedule`, payload);
export const cancelBooking = (id: string | number) => api.patch(`/bookings/${id}/cancel`);
