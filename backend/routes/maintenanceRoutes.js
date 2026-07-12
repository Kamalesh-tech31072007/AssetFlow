const express = require('express');
const { listMaintenance, create, getStatus } = require('../controllers/maintenanceController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE, USER_ROLES.ADMINISTRATOR, USER_ROLES.ASSET_MANAGER, USER_ROLES.DEPARTMENT_HEAD), listMaintenance);
router.post('/', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), create);
router.get('/:id/status', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), getStatus);

module.exports = router;
