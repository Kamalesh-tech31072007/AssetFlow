/**
 * AssetFlow — User Management Routes
 * GET   /api/users         — list all users (ADMIN, ASSET_MANAGER)
 * GET   /api/users/:id     — get single user
 * PATCH /api/users/:id/role — promote/demote role (ADMIN only)
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const { query }       = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const VALID_ROLES = ['ADMIN', 'EMPLOYEE', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'];

// ─── Helper: Log activity ─────────────────────────────────────────
const logActivity = async (userId, email, action, details, req) => {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId || null, email, action, details, req?.ip || null]
    );
  } catch (_) {}
};

// ─── GET /api/users ───────────────────────────────────────────────
router.get('/', authenticate, requireRole('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.status,
              u.last_login_at, u.created_at, u.department_id,
              d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.deleted_at IS NULL
       ORDER BY u.created_at DESC`
    );

    return res.json(result.rows.map(u => ({
      id:             u.id,
      firstName:      u.first_name,
      lastName:       u.last_name,
      email:          u.email,
      role:           u.role,
      status:         u.status,
      departmentId:   u.department_id,
      departmentName: u.department_name,
      lastLoginAt:    u.last_login_at,
      createdAt:      u.created_at,
    })));
  } catch (err) {
    console.error('[GET /users]', err.message);
    return res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// ─── GET /api/users/:id ───────────────────────────────────────────
router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.status,
              u.last_login_at, u.created_at, u.department_id, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.id = $1 AND u.deleted_at IS NULL`,
      [req.params.id]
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
      createdAt:      u.created_at,
    });
  } catch (err) {
    console.error('[GET /users/:id]', err.message);
    return res.status(500).json({ error: 'Failed to fetch user.' });
  }
});

// ─── PATCH /api/users/:id/role ────────────────────────────────────
// Only ADMIN can promote/demote roles.
router.patch(
  '/:id/role',
  authenticate,
  requireRole('ADMIN'),
  [body('role').isIn(VALID_ROLES).withMessage(`Role must be one of: ${VALID_ROLES.join(', ')}`)],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { id }   = req.params;
    const { role } = req.body;

    try {
      // Prevent demoting yourself
      if (id === req.user.id && role !== 'ADMIN') {
        return res.status(400).json({ error: 'You cannot change your own role.' });
      }

      const result = await query(
        `UPDATE users SET role = $1, updated_at = NOW()
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, first_name, last_name, email, role`,
        [role, id]
      );

      if (!result.rows.length) {
        return res.status(404).json({ error: 'User not found.' });
      }

      const updated = result.rows[0];

      // Log role change
      await logActivity(
        req.user.id,
        req.user.email,
        'ROLE_CHANGE',
        `Promoted ${updated.first_name} ${updated.last_name} (${updated.email}) to ${role}.`,
        req
      );

      // Create notification for the affected user
      await query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, $2, $3, 'ROLE_CHANGE')`,
        [
          id,
          'Your Role Has Been Updated',
          `Your account role has been changed to ${role} by an Administrator. Please log in again to apply changes.`,
        ]
      );

      return res.json({
        message: `Role updated to ${role} successfully.`,
        user: {
          id:        updated.id,
          firstName: updated.first_name,
          lastName:  updated.last_name,
          email:     updated.email,
          role:      updated.role,
        },
      });

    } catch (err) {
      console.error('[PATCH /users/:id/role]', err.message);
      return res.status(500).json({ error: 'Failed to update role.' });
    }
  }
);

// ─── PATCH /api/users/:id/status ─────────────────────────────────
// ADMIN can activate or suspend users
router.patch(
  '/:id/status',
  authenticate,
  requireRole('ADMIN'),
  [body('status').isIn(['ACTIVE', 'INACTIVE', 'SUSPENDED'])],
  async (req, res) => {
    const { id }     = req.params;
    const { status } = req.body;

    try {
      const result = await query(
        `UPDATE users SET status = $1, updated_at = NOW()
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, first_name, last_name, email, status`,
        [status, id]
      );

      if (!result.rows.length) {
        return res.status(404).json({ error: 'User not found.' });
      }

      return res.json({ message: `User status set to ${status}.`, user: result.rows[0] });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update status.' });
    }
  }
);

// ─── PATCH /api/users/:id/department ─────────────────────────────
// ADMIN can assign department
router.patch(
  '/:id/department',
  authenticate,
  requireRole('ADMIN'),
  async (req, res) => {
    const { id }           = req.params;
    const { departmentId } = req.body;

    try {
      const result = await query(
        `UPDATE users SET department_id = $1, updated_at = NOW()
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, first_name, last_name, email, department_id`,
        [departmentId || null, id]
      );

      if (!result.rows.length) {
        return res.status(404).json({ error: 'User not found.' });
      }

      const updated = result.rows[0];
      await logActivity(
        req.user.id,
        req.user.email,
        'USER_DEPARTMENT_UPDATED',
        `Assigned ${updated.first_name} ${updated.last_name} to department: ${departmentId || 'None'}.`,
        req
      );

      return res.json({
        message: 'Department assigned successfully.',
        user: {
          id:           updated.id,
          firstName:    updated.first_name,
          lastName:     updated.last_name,
          email:        updated.email,
          departmentId: updated.department_id,
        },
      });
    } catch (err) {
      console.error('[PATCH /users/:id/department]', err.message);
      return res.status(500).json({ error: 'Failed to update user department.' });
    }
  }
);

module.exports = router;
