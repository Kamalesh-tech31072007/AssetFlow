const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getNotifications, markNotificationRead, markAllNotificationsRead } = require('../services/employeeService');

const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await getNotifications(req.user.id);
  return successResponse(res, 'Notifications retrieved successfully', notifications, 200);
});

const markRead = asyncHandler(async (req, res) => {
  const notification = await markNotificationRead(req.params.id, req.user.id);
  if (!notification) {
    return errorResponse(res, 'Notification not found', [], 404);
  }
  return successResponse(res, 'Notification marked as read', notification, 200);
});

const markAllRead = asyncHandler(async (req, res) => {
  await markAllNotificationsRead(req.user.id);
  return successResponse(res, 'All notifications marked as read', {}, 200);
});

const unreadCount = asyncHandler(async (req, res) => {
  const notifications = await getNotifications(req.user.id);
  const count = notifications.filter((n) => !n.is_read).length;
  return successResponse(res, 'Unread count retrieved', { count }, 200);
});

module.exports = { listNotifications, markRead, markAllRead, unreadCount };
