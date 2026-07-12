const express = require('express');
const { register, login, verify, forgotPassword, reset, validationRules } = require('../controllers/authController');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.post('/register', validationRules.register, validate, register);
router.post('/login', validationRules.login, validate, login);
router.get('/verify/:token', verify);
router.post('/forgot-password', validationRules.forgotPassword, validate, forgotPassword);
router.post('/reset-password', validationRules.reset, validate, reset);

module.exports = router;
