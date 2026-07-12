/**
 * AssetFlow — Auth Routes
 * POST /api/auth/register   — register new user → send OTP
 * POST /api/auth/verify-otp — verify OTP → create account → return to login
 * POST /api/auth/login      — email + password → JWT (NO OTP for login)
 * GET  /api/auth/me         — return current user from JWT
 */

const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const crypto   = require('crypto');

const { query }         = require('../db/pool');
const { sendOtpEmail }  = require('../services/emailService');
const { authenticate }  = require('../middleware/auth');

const router = express.Router();

// ─── Helper: Generate 6-digit OTP ────────────────────────────────
const generateOtp = () =>
  crypto.randomInt(100000, 999999).toString();

// ─── Helper: Sign JWT ─────────────────────────────────────────────
const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// ─── Helper: Log activity ─────────────────────────────────────────
const logActivity = async (userId, email, action, details, req) => {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId || null,
        email,
        action,
        details,
        req.ip || null,
        req.headers['user-agent'] || null,
      ]
    );
  } catch (_) {
    // Non-fatal: don't block auth flow if logging fails
  }
};

// ─── POST /api/auth/register ─────────────────────────────────────
// Validates input, sends OTP. Does NOT create the user yet.
// User is created after OTP is verified.
router.post(
  '/register',
  [
    body('firstName').trim().notEmpty().withMessage('First name is required.'),
    body('lastName').trim().notEmpty().withMessage('Last name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters.'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match.');
      return true;
    }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { firstName, lastName, email, password } = req.body;

    try {
      // Check if email already registered
      const existing = await query(
        'SELECT id, otp_verified FROM users WHERE email = $1 AND deleted_at IS NULL',
        [email]
      );

      if (existing.rows.length > 0 && existing.rows[0].otp_verified) {
        return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
      }

      const otpCode      = generateOtp();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      const passwordHash = await bcrypt.hash(password, 12);

      if (existing.rows.length > 0 && !existing.rows[0].otp_verified) {
        // Update the pending (unverified) registration with a fresh OTP
        await query(
          `UPDATE users
           SET first_name = $1, last_name = $2, password_hash = $3,
               otp_code = $4, otp_expires_at = $5, updated_at = NOW()
           WHERE email = $6`,
          [firstName, lastName, passwordHash, otpCode, otpExpiresAt, email]
        );
      } else {
        // Create new unverified user record
        await query(
          `INSERT INTO users
             (first_name, last_name, email, password_hash, role, status, otp_code, otp_expires_at, otp_verified)
           VALUES
             ($1, $2, $3, $4, 'EMPLOYEE', 'ACTIVE', $5, $6, FALSE)`,
          [firstName, lastName, email, passwordHash, otpCode, otpExpiresAt]
        );
      }

      // Send OTP email via Brevo SMTP
      await sendOtpEmail(email, firstName, otpCode);

      return res.status(200).json({
        message: `Verification code sent to ${email}. Please check your inbox.`,
        email,
      });

    } catch (err) {
      console.error('[Register]', err.message);
      if (err.message.includes('verification email')) {
        return res.status(503).json({ error: err.message });
      }
      return res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
  }
);

// ─── POST /api/auth/verify-otp ───────────────────────────────────
// Verifies OTP → marks user as verified → redirects user to login.
// Returns a success message (NOT a JWT — user must login separately).
router.post(
  '/verify-otp',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('otp').isLength({ min: 6, max: 6 }).isNumeric().withMessage('6-digit OTP required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { email, otp } = req.body;

    try {
      const result = await query(
        `SELECT id, first_name, last_name, email, otp_code, otp_expires_at, otp_verified
         FROM users
         WHERE email = $1 AND deleted_at IS NULL`,
        [email]
      );

      if (!result.rows.length) {
        return res.status(404).json({ error: 'No registration found for this email.' });
      }

      const user = result.rows[0];

      if (user.otp_verified) {
        return res.status(409).json({ error: 'Account is already verified. Please log in.' });
      }

      if (!user.otp_code || user.otp_code !== otp) {
        return res.status(400).json({ error: 'Invalid verification code.' });
      }

      if (new Date() > new Date(user.otp_expires_at)) {
        return res.status(400).json({ error: 'Verification code has expired. Please register again to get a new code.' });
      }

      // Mark user as verified and clear OTP
      await query(
        `UPDATE users
         SET otp_verified = TRUE, otp_code = NULL, otp_expires_at = NULL, updated_at = NOW()
         WHERE id = $1`,
        [user.id]
      );

      await logActivity(user.id, email, 'REGISTRATION_COMPLETE', 'Account verified via OTP.', req);

      return res.status(200).json({
        message: 'Email verified successfully! You can now log in.',
        email,
      });

    } catch (err) {
      console.error('[VerifyOTP]', err.message);
      return res.status(500).json({ error: 'Verification failed. Please try again.' });
    }
  }
);

// ─── POST /api/auth/login ─────────────────────────────────────────
// Email + password → bcrypt compare → JWT.
// NO OTP for login — ever.
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const result = await query(
        `SELECT id, first_name, last_name, email, password_hash,
                role, status, otp_verified, department_id
         FROM users
         WHERE email = $1 AND deleted_at IS NULL`,
        [email]
      );

      if (!result.rows.length) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const user = result.rows[0];

      // Check account status
      if (user.status === 'INACTIVE' || user.status === 'SUSPENDED') {
        return res.status(403).json({ error: 'Account is inactive or suspended. Contact your administrator.' });
      }

      // Employees must verify OTP before they can log in
      // Admins are seeded with otp_verified = TRUE, so they bypass this check
      if (!user.otp_verified) {
        return res.status(403).json({
          error: 'Account not verified. Please complete email verification first.',
          requiresVerification: true,
          email,
        });
      }

      // Compare password with bcrypt hash
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      // Update last login time
      await query(
        'UPDATE users SET last_login_at = NOW() WHERE id = $1',
        [user.id]
      );

      // Sign JWT
      const token = signToken(user);

      await logActivity(
        user.id,
        email,
        'LOGIN',
        `${user.first_name} ${user.last_name} logged in as ${user.role}.`,
        req
      );

      return res.status(200).json({
        token,
        user: {
          id:          user.id,
          firstName:   user.first_name,
          lastName:    user.last_name,
          email:       user.email,
          role:        user.role,
          status:      user.status,
          departmentId: user.department_id,
        },
      });

    } catch (err) {
      console.error('[Login]', err.message);
      return res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  }
);

// ─── GET /api/auth/me ─────────────────────────────────────────────
// Returns current user info from JWT — used to restore session on page load.
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.status,
              u.department_id, d.name AS department_name, u.last_login_at
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.id = $1 AND u.deleted_at IS NULL`,
      [req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const u = result.rows[0];
    return res.json({
      id:             u.id,
      firstName:      u.first_name,
      lastName:       u.last_name,
      email:          u.email,
      role:           u.role,
      status:         u.status,
      departmentId:   u.department_id,
      departmentName: u.department_name,
      lastLoginAt:    u.last_login_at,
    });

  } catch (err) {
    console.error('[Me]', err.message);
    return res.status(500).json({ error: 'Failed to fetch user.' });
  }
});

module.exports = router;
