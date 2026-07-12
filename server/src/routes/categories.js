/**
 * AssetFlow ERP — Asset Categories Routes
 * GET    /api/categories         — list all categories
 * POST   /api/categories         — create (ADMIN)
 * PATCH  /api/categories/:id     — update (ADMIN)
 * DELETE /api/categories/:id     — soft-delete (ADMIN)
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

// ─── GET /api/categories ──────────────────────────────────────────
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT ac.*,
              (SELECT COUNT(*) FROM assets WHERE category_id = ac.id AND deleted_at IS NULL) AS asset_count,
              COALESCE(ac.available_units, 0) AS available_count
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

// ─── POST /api/categories ─────────────────────────────────────────
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, skuPrefix, totalUnits } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  const normalizedTotalUnits = Number(totalUnits || 0);
  if (!Number.isInteger(normalizedTotalUnits) || normalizedTotalUnits < 0) {
    return res.status(400).json({ error: 'Total units must be a whole number greater than or equal to 0.' });
  }

  try {
    // Check duplication
    const dup = await query('SELECT id FROM asset_categories WHERE name = $1 AND deleted_at IS NULL', [name]);
    if (dup.rows.length > 0) {
      return res.status(400).json({ error: 'A category with this name already exists.' });
    }

    const result = await query(
      `INSERT INTO asset_categories (name, description, sku_prefix, total_units, allocated_units, available_units)
       VALUES ($1, $2, $3, $4, 0, $4) RETURNING *`,
      [name, description || null, skuPrefix || null, normalizedTotalUnits]
    );
    const cat = result.rows[0];
    await logActivity(req.user.id, req.user.email, 'CATEGORY_CREATED', `Created asset category: ${name}`, req);
    return res.status(201).json(cat);
  } catch (err) {
    console.error('[POST /categories]', err.message);
    return res.status(500).json({ error: 'Failed to create category.' });
  }
});

// ─── PATCH /api/categories/:id ────────────────────────────────────
router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, skuPrefix, totalUnits } = req.body;
  try {
    const normalizedTotalUnits = totalUnits === undefined ? undefined : Number(totalUnits);
    if (normalizedTotalUnits !== undefined && (!Number.isInteger(normalizedTotalUnits) || normalizedTotalUnits < 0)) {
      return res.status(400).json({ error: 'Total units must be a whole number greater than or equal to 0.' });
    }

    if (name) {
      const dup = await query('SELECT id FROM asset_categories WHERE name = $1 AND id <> $2 AND deleted_at IS NULL', [name, req.params.id]);
      if (dup.rows.length > 0) {
        return res.status(400).json({ error: 'A category with this name already exists.' });
      }
    }

    if (normalizedTotalUnits !== undefined) {
      const current = await query(
        `SELECT COALESCE(allocated_units, 0)::INT AS allocated_units
         FROM asset_categories
         WHERE id = $1 AND deleted_at IS NULL`,
        [req.params.id]
      );
      if (!current.rows.length) return res.status(404).json({ error: 'Category not found.' });
      if (normalizedTotalUnits < Number(current.rows[0].allocated_units)) {
        return res.status(400).json({ error: 'Total units cannot be less than currently allocated units.' });
      }
    }

    const result = await query(
      `UPDATE asset_categories
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           sku_prefix = COALESCE($3, sku_prefix),
           total_units = COALESCE($4, total_units),
           available_units = GREATEST(COALESCE($4, total_units) - COALESCE(allocated_units, 0), 0),
           updated_at = NOW()
       WHERE id = $5 AND deleted_at IS NULL RETURNING *`,
      [name, description, skuPrefix, normalizedTotalUnits, req.params.id]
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

// ─── DELETE /api/categories/:id ───────────────────────────────────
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
