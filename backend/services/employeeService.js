const { users, bookings, maintenanceRequests, transferRequests, returnRequests, notifications, allocations, assets, getUserById } = require('./mockStore');

const getDashboardSummary = async (userId) => {
  const activeAssets = allocations.filter((item) => item.user_id === Number(userId) && item.status === 'Active').length;
  const pendingTransfers = transferRequests.filter((item) => item.from_user_id === Number(userId) && item.status === 'Pending').length;
  const pendingMaintenance = maintenanceRequests.filter((item) => item.user_id === Number(userId) && item.status !== 'Resolved').length;
  const activeBookings = bookings.filter((item) => item.user_id === Number(userId) && item.status !== 'Cancelled').length;
  const unreadNotifications = notifications.filter((item) => item.user_id === Number(userId) && !item.is_read).length;
  const upcomingReturns = returnRequests.filter((item) => item.user_id === Number(userId) && item.status === 'Pending').length;

  return {
    myAssets: activeAssets,
    pendingTransfers,
    pendingMaintenance,
    activeBookings,
    unreadNotifications,
    upcomingReturns,
  };
};

const getMyAssets = async (userId) => {
  return allocations.filter((allocation) => allocation.user_id === Number(userId)).map((allocation) => ({
    ...allocation,
    asset: assets.find((asset) => asset.id === allocation.asset_id),
  }));
};

const getAssetById = async (assetId) => assets.find((asset) => asset.id === Number(assetId));

const getMaintenanceRequestById = async (requestId, userId) =>
  maintenanceRequests.find((request) => request.id === Number(requestId) && request.user_id === Number(userId));

const getTransferRequestById = async (requestId, userId) =>
  transferRequests.find((request) => request.id === Number(requestId) && request.from_user_id === Number(userId));

const getReturnRequestById = async (requestId, userId) =>
  returnRequests.find((request) => request.id === Number(requestId) && request.user_id === Number(userId));

const getMyBookings = async (userId) => bookings.filter((booking) => booking.user_id === Number(userId)).sort((a, b) => b.booking_date.localeCompare(a.booking_date));

const createBooking = async (bookingData) => {
  const booking = {
    id: bookings.length + 1,
    resource_id: bookingData.resourceId,
    resource_name: bookingData.resourceName,
    user_id: Number(bookingData.userId),
    booking_date: bookingData.bookingDate,
    start_time: bookingData.startTime,
    end_time: bookingData.endTime,
    purpose: bookingData.purpose,
    status: 'Upcoming',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  bookings.push(booking);
  return booking;
};

const updateBooking = async (bookingId, userId, updates) => {
  const booking = bookings.find((entry) => entry.id === Number(bookingId));
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }
  if (booking.user_id !== Number(userId)) {
    const error = new Error('Access denied');
    error.statusCode = 403;
    throw error;
  }
  Object.assign(booking, updates, { updated_at: new Date().toISOString() });
  return booking;
};

const getMyMaintenanceRequests = async (userId) => maintenanceRequests.filter((request) => request.user_id === Number(userId)).sort((a, b) => b.created_at.localeCompare(a.created_at));

const createMaintenanceRequest = async (requestData) => {
  const request = {
    id: maintenanceRequests.length + 1,
    asset_id: Number(requestData.assetId),
    asset_name: requestData.assetName,
    user_id: Number(requestData.userId),
    issue: requestData.issue,
    priority: requestData.priority,
    status: 'Pending',
    photo_url: requestData.photoUrl || null,
    reported_date: new Date().toISOString().slice(0, 10),
    resolved_date: null,
    created_at: new Date().toISOString(),
  };
  maintenanceRequests.push(request);
  return request;
};

const getMyTransferRequests = async (userId) => transferRequests.filter((request) => request.from_user_id === Number(userId)).sort((a, b) => b.created_at.localeCompare(a.created_at));

const createTransferRequest = async (requestData) => {
  const request = {
    id: transferRequests.length + 1,
    asset_id: Number(requestData.assetId),
    asset_name: requestData.assetName,
    from_user_id: Number(requestData.fromUserId),
    from_user_name: requestData.fromUserName,
    to_user_id: Number(requestData.toUserId),
    to_user_name: requestData.toUserName,
    request_date: new Date().toISOString().slice(0, 10),
    status: 'Pending',
    created_at: new Date().toISOString(),
  };
  transferRequests.push(request);
  return request;
};

const getMyReturnRequests = async (userId) => returnRequests.filter((request) => request.user_id === Number(userId)).sort((a, b) => b.created_at.localeCompare(a.created_at));

const createReturnRequest = async (requestData) => {
  const request = {
    id: returnRequests.length + 1,
    asset_id: Number(requestData.assetId),
    asset_name: requestData.assetName,
    user_id: Number(requestData.userId),
    reason: requestData.reason,
    condition_notes: requestData.conditionNotes,
    photo_url: requestData.photoUrl || null,
    request_date: new Date().toISOString().slice(0, 10),
    status: 'Pending',
    created_at: new Date().toISOString(),
  };
  returnRequests.push(request);
  return request;
};

const getNotifications = async (userId) => notifications.filter((notification) => notification.user_id === Number(userId)).sort((a, b) => b.created_at.localeCompare(a.created_at));

const markNotificationRead = async (notificationId, userId) => {
  const notification = notifications.find((entry) => entry.id === Number(notificationId) && entry.user_id === Number(userId));
  if (!notification) return null;
  notification.is_read = true;
  return notification;
};

const markAllNotificationsRead = async (userId) => {
  notifications.filter((item) => item.user_id === Number(userId)).forEach((item) => { item.is_read = true; });
  return true;
};

const getProfile = async (userId) => {
  const user = getUserById(userId);
  if (!user) return null;
  return { id: user.id, full_name: user.full_name, email: user.email, role: user.role, department_id: user.department_id, phone: user.phone, profile_photo: user.profile_photo, status: user.status, is_verified: user.is_verified };
};

const updateProfile = async (userId, updates) => {
  const user = getUserById(userId);
  if (!user) return null;
  Object.assign(user, updates);
  return { id: user.id, full_name: user.full_name, email: user.email, role: user.role, department_id: user.department_id, phone: user.phone, profile_photo: user.profile_photo, status: user.status, is_verified: user.is_verified };
};

const updatePassword = async (userId, passwordHash) => {
  const user = getUserById(userId);
  if (!user) return null;
  user.password_hash = passwordHash;
  return true;
};

module.exports = {
  getDashboardSummary,
  getMyAssets,
  getAssetById,
  getMyBookings,
  createBooking,
  updateBooking,
  getMyMaintenanceRequests,
  getMaintenanceRequestById,
  createMaintenanceRequest,
  getMyTransferRequests,
  getTransferRequestById,
  createTransferRequest,
  getMyReturnRequests,
  getReturnRequestById,
  createReturnRequest,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getProfile,
  updateProfile,
  updatePassword,
};
