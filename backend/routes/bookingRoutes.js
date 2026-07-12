const express = require('express');
const { listBookings, create, cancel, reschedule } = require('../controllers/bookingController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE, USER_ROLES.ADMINISTRATOR, USER_ROLES.ASSET_MANAGER, USER_ROLES.DEPARTMENT_HEAD), listBookings);
router.post('/', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), create);
router.patch('/:id/cancel', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), cancel);
router.patch('/:id/reschedule', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), reschedule);

module.exports = router;
