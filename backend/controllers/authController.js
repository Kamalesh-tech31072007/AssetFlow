const { body } = require('express-validator');
const { registerUser, loginUser, verifyEmail, requestPasswordReset, resetPassword } = require('../services/authService');
const { successResponse, errorResponse, asyncHandler } = require('../utils/responses');

const register = asyncHandler(async (req, res) => {
  const user = await registerUser({
    fullName: req.body.fullName,
    email: req.body.email,
    password: req.body.password,
    departmentId: req.body.departmentId,
    phone: req.body.phone,
  });

  return successResponse(res, 'Registration successful. Please verify your email.', { user }, 201);
});

const login = asyncHandler(async (req, res) => {
  const result = await loginUser({ email: req.body.email, password: req.body.password });
  return successResponse(res, 'Login successful', result, 200);
});

const verify = asyncHandler(async (req, res) => {
  await verifyEmail(req.params.token);
  return successResponse(res, 'Email verified successfully', {}, 200);
});

const forgotPassword = asyncHandler(async (req, res) => {
  await requestPasswordReset(req.body.email);
  return successResponse(res, 'If an account exists, a reset token has been sent', {}, 200);
});

const reset = asyncHandler(async (req, res) => {
  await resetPassword({ token: req.body.token, newPassword: req.body.newPassword });
  return successResponse(res, 'Password reset successful', {}, 200);
});

const validationRules = {
  register: [
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  login: [
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  forgotPassword: [body('email').isEmail().withMessage('A valid email is required')],
  reset: [
    body('token').notEmpty().withMessage('Token is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ]
};

module.exports = { register, login, verify, forgotPassword, reset, validationRules };
