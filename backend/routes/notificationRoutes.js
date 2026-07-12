const express = require('express');
const { listNotifications, markRead, markAllRead, unreadCount } = require('../controllers/notificationController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE, USER_ROLES.ADMINISTRATOR, USER_ROLES.ASSET_MANAGER, USER_ROLES.DEPARTMENT_HEAD), listNotifications);
router.patch('/:id/read', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), markRead);
router.patch('/read-all', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), markAllRead);
router.get('/unread-count', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), unreadCount);

module.exports = router;
