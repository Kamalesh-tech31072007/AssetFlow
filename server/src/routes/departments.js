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

// GET all departments
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT d.*, u.first_name || ' ' || u.last_name AS head_name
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

// POST — create department (Admin only)
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, headUserId } = req.body;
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
      `INSERT INTO departments (name, description, head_user_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [name, description || null, headUserId || null]
    );
    const dept = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'DEPARTMENT_CREATED', `Created department: ${name}`, req);
    return res.status(201).json(dept);
  } catch (err) {
    console.error('[POST /departments]', err.message);
    return res.status(500).json({ error: 'Failed to create department.' });
  }
});

// PATCH — update department (Admin only)
router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, headUserId } = req.body;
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
           updated_at = NOW()
       WHERE id = $4 AND deleted_at IS NULL RETURNING *`,
      [name, description, headUserId, req.params.id]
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

// DELETE — deactivate department (Admin only)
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
