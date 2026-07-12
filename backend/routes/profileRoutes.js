const express = require('express');
const { getProfileData, updateProfileData, updatePasswordData } = require('../controllers/profileController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticate, getProfileData);
router.put('/', authenticate, updateProfileData);
router.put('/password', authenticate, updatePasswordData);

module.exports = router;
