const express = require('express');
const { listAssets, getAssetDetails, requestTransfer, requestReturn } = require('../controllers/assetController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE, USER_ROLES.ADMINISTRATOR, USER_ROLES.ASSET_MANAGER, USER_ROLES.DEPARTMENT_HEAD), listAssets);
router.get('/:id', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE, USER_ROLES.ADMINISTRATOR, USER_ROLES.ASSET_MANAGER, USER_ROLES.DEPARTMENT_HEAD), getAssetDetails);
router.post('/transfer', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), requestTransfer);
router.post('/return', authenticate, authorizeRoles(USER_ROLES.EMPLOYEE), requestReturn);

module.exports = router;
