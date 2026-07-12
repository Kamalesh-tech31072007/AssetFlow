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

// GET all categories
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT ac.*, (SELECT COUNT(*) FROM assets WHERE category_id = ac.id AND deleted_at IS NULL) AS asset_count
       FROM asset_categories ac
       WHERE ac.deleted_at IS NULL
       ORDER BY ac.name ASC`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /categories]', err.message);
    return res.status(500).json({ error: 'Failed to fetch asset categories.' });
  }
});

// POST — create category (Admin only)
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  try {
    // Check duplication
    const dup = await query('SELECT id FROM asset_categories WHERE name = $1 AND deleted_at IS NULL', [name]);
    if (dup.rows.length > 0) {
      return res.status(400).json({ error: 'A category with this name already exists.' });
    }

    const result = await query(
      `INSERT INTO asset_categories (name, description)
       VALUES ($1, $2) RETURNING *`,
      [name, description || null]
    );
    const cat = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'CATEGORY_CREATED', `Created asset category: ${name}`, req);
    return res.status(201).json(cat);
  } catch (err) {
    console.error('[POST /categories]', err.message);
    return res.status(500).json({ error: 'Failed to create category.' });
  }
});

// PATCH — update category (Admin only)
router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description } = req.body;
  try {
    if (name) {
      const dup = await query('SELECT id FROM asset_categories WHERE name = $1 AND id <> $2 AND deleted_at IS NULL', [name, req.params.id]);
      if (dup.rows.length > 0) {
        return res.status(400).json({ error: 'A category with this name already exists.' });
      }
    }

    const result = await query(
      `UPDATE asset_categories
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           updated_at = NOW()
       WHERE id = $3 AND deleted_at IS NULL RETURNING *`,
      [name, description, req.params.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    const cat = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'CATEGORY_UPDATED', `Updated asset category: ${cat.name}`, req);
    return res.json(cat);
  } catch (err) {
    console.error('[PATCH /categories]', err.message);
    return res.status(500).json({ error: 'Failed to update category.' });
  }
});

// DELETE — delete category (Admin only)
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const result = await query(
      `UPDATE asset_categories SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING *`,
      [req.params.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    const cat = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'CATEGORY_DELETED', `Deleted asset category: ${cat.name}`, req);
    return res.json({ message: 'Category successfully deleted.' });
  } catch (err) {
    console.error('[DELETE /categories]', err.message);
    return res.status(500).json({ error: 'Failed to delete category.' });
  }
});

module.exports = router;
