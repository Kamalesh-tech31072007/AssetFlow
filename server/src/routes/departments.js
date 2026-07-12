/**
 * AssetFlow ERP — Departments Routes
 * GET    /api/departments           — list all departments
 * POST   /api/departments           — create (ADMIN)
 * PATCH  /api/departments/:id       — update (ADMIN)
 * DELETE /api/departments/:id       — soft-delete (ADMIN)
 * GET    /api/departments/:id/assets — list assets allocated to department
 */

const express = require('express');
const { query } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const logActivity = async (userId, email, action, details, req) => {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, email, action, details, req?.ip || null]
    );
  } catch (_) {}
};

// ─── GET /api/departments ─────────────────────────────────────────
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT d.*,
              u.first_name || ' ' || u.last_name AS head_name,
              (SELECT COUNT(*) FROM users WHERE department_id = d.id AND status = 'ACTIVE') AS staff_count,
              (SELECT COALESCE(SUM(allocated_units), 0)::INT FROM department_assets da WHERE da.department_id = d.id) AS asset_count
       FROM departments d
       LEFT JOIN users u ON u.id = d.head_user_id
       WHERE d.deleted_at IS NULL
       ORDER BY d.name ASC`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /departments]', err.message);
    return res.status(500).json({ error: 'Failed to fetch departments.' });
  }
});

// ─── GET /api/departments/:id/assets ─────────────────────────────
router.get('/:id/assets', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT da.*,
              ac.name AS category_name,
              ac.sku_prefix,
              ac.total_units,
              ac.available_units
       FROM department_assets da
       JOIN asset_categories ac ON ac.id = da.category_id
       WHERE da.department_id = $1
         AND da.allocated_units > 0
         AND ac.deleted_at IS NULL
       ORDER BY ac.name ASC`,
      [req.params.id]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /departments/:id/assets]', err.message);
    return res.status(500).json({ error: 'Failed to fetch department assets.' });
  }
});

// ─── POST /api/departments ────────────────────────────────────────
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, headUserId, email, phone } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Department name is required.' });
  }

  try {
    // Check duplication
    const dup = await query('SELECT id FROM departments WHERE name = $1 AND deleted_at IS NULL', [name]);
    if (dup.rows.length > 0) {
      return res.status(400).json({ error: 'A department with this name already exists.' });
    }

    const result = await query(
      `INSERT INTO departments (name, description, head_user_id, email, phone)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description || null, headUserId || null, email || null, phone || null]
    );
    const dept = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'DEPARTMENT_CREATED', `Created department: ${name}`, req);
    return res.status(201).json(dept);
  } catch (err) {
    console.error('[POST /departments]', err.message);
    return res.status(500).json({ error: 'Failed to create department.' });
  }
});

// ─── PATCH /api/departments/:id ───────────────────────────────────
router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, headUserId, email, phone } = req.body;
  try {
    // Check duplication if name changed
    if (name) {
      const dup = await query('SELECT id FROM departments WHERE name = $1 AND id <> $2 AND deleted_at IS NULL', [name, req.params.id]);
      if (dup.rows.length > 0) {
        return res.status(400).json({ error: 'A department with this name already exists.' });
      }
    }

    const result = await query(
      `UPDATE departments
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           head_user_id = COALESCE($3, head_user_id),
           email = COALESCE($4, email),
           phone = COALESCE($5, phone),
           updated_at = NOW()
       WHERE id = $6 AND deleted_at IS NULL RETURNING *`,
      [name, description, headUserId, email, phone, req.params.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Department not found.' });
    }
    const dept = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'DEPARTMENT_UPDATED', `Updated department: ${dept.name}`, req);
    return res.json(dept);
  } catch (err) {
    console.error('[PATCH /departments]', err.message);
    return res.status(500).json({ error: 'Failed to update department.' });
  }
});

// ─── DELETE /api/departments/:id ──────────────────────────────────
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const result = await query(
      `UPDATE departments SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING *`,
      [req.params.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Department not found.' });
    }
    const dept = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'DEPARTMENT_DEACTIVATED', `Deactivated department: ${dept.name}`, req);
    return res.json({ message: 'Department successfully deactivated.' });
  } catch (err) {
    console.error('[DELETE /departments]', err.message);
    return res.status(500).json({ error: 'Failed to deactivate department.' });
  }
});

module.exports = router;
