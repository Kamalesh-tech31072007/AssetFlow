/**
 * AssetFlow ERP — Asset Routes
 * GET    /api/assets                    — list all assets (with dept allocation info)
 * POST   /api/assets                    — register single asset (ADMIN, ASSET_MANAGER)
 * POST   /api/assets/bulk              — bulk register assets from a category (ADMIN, ASSET_MANAGER)
 * GET    /api/assets/:id               — get single asset
 * PATCH  /api/assets/:id               — update asset (ADMIN, ASSET_MANAGER)
 * DELETE /api/assets/:id               — soft delete (ADMIN)
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const { query, getClient } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const logActivity = async (userId, email, action, details, entityId, req) => {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details, entity_type, entity_id, ip_address)
       VALUES ($1, $2, $3, $4, 'asset', $5, $6)`,
      [userId, email, action, details, entityId, req?.ip]
    );
  } catch (_) {}
};

// ─── GET /api/assets ──────────────────────────────────────────────
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT a.id, a.name, a.sku, a.description, a.status, a.location,
              a.purchase_date, a.purchase_cost, a.serial_number, a.qr_code,
              a.image_url, a.warranty_expiry, a.vendor, a.created_at,
              ac.name AS category_name, ac.id AS category_id,
              dept_alloc.department_ids AS allocated_dept_id,
              dept_alloc.department_names AS allocated_dept_name
       FROM assets a
       LEFT JOIN asset_categories ac ON ac.id = a.category_id
       LEFT JOIN (
         SELECT da.category_id,
                STRING_AGG(da.department_id::text, ', ') AS department_ids,
                STRING_AGG(d.name, ', ' ORDER BY d.name) AS department_names
         FROM department_assets da
         JOIN departments d ON d.id = da.department_id
         WHERE da.allocated_units > 0
           AND d.deleted_at IS NULL
         GROUP BY da.category_id
       ) dept_alloc ON dept_alloc.category_id = a.category_id
       WHERE a.deleted_at IS NULL
       ORDER BY a.created_at DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /assets]', err.message);
    return res.status(500).json({ error: 'Failed to fetch assets.' });
  }
});

// ─── GET /api/assets/:id ──────────────────────────────────────────
router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT a.*, ac.name AS category_name,
              dept_alloc.department_ids AS allocated_dept_id,
              dept_alloc.department_names AS allocated_dept_name
       FROM assets a
       LEFT JOIN asset_categories ac ON ac.id = a.category_id
       LEFT JOIN (
         SELECT da.category_id,
                STRING_AGG(da.department_id::text, ', ') AS department_ids,
                STRING_AGG(d.name, ', ' ORDER BY d.name) AS department_names
         FROM department_assets da
         JOIN departments d ON d.id = da.department_id
         WHERE da.allocated_units > 0
           AND d.deleted_at IS NULL
         GROUP BY da.category_id
       ) dept_alloc ON dept_alloc.category_id = a.category_id
       WHERE a.id = $1 AND a.deleted_at IS NULL`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Asset not found.' });
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch asset.' });
  }
});

// ─── POST /api/assets — single asset ──────────────────────────────
router.post(
  '/',
  authenticate,
  requireRole('ADMIN', 'ASSET_MANAGER'),
  [
    body('name').trim().notEmpty().withMessage('Asset name is required.'),
    body('sku').trim().notEmpty().withMessage('SKU is required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const {
      name, sku, description, categoryId, purchaseDate, purchaseCost,
      location, serialNumber, warrantyExpiry, imageUrl, vendor
    } = req.body;

    try {
      const result = await query(
        `INSERT INTO assets
           (name, sku, description, category_id, purchase_date, purchase_cost,
            location, serial_number, warranty_expiry, image_url, vendor, qr_code, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'AVAILABLE')
         RETURNING *`,
        [name, sku, description || null, categoryId || null, purchaseDate || null,
         purchaseCost || null, location || null, serialNumber || null,
         warrantyExpiry || null, imageUrl || null, vendor || null, `QR_${sku}`]
      );
      const asset = result.rows[0];
      await logActivity(req.user.id, req.user.email, 'ASSET_REGISTERED', `Registered asset: ${name}`, asset.id, req);
      return res.status(201).json(asset);
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ error: 'An asset with this SKU already exists.' });
      console.error('[POST /assets]', err.message);
      return res.status(500).json({ error: 'Failed to register asset.' });
    }
  }
);

// ─── POST /api/assets/bulk — bulk asset generation ────────────────
router.post(
  '/bulk',
  authenticate,
  requireRole('ADMIN', 'ASSET_MANAGER'),
  [
    body('categoryId').notEmpty().withMessage('Category is required.'),
    body('quantity').isInt({ min: 1, max: 500 }).withMessage('Quantity must be between 1 and 500.'),
    body('baseName').trim().notEmpty().withMessage('Base name is required.'),
    body('skuPrefix').trim().notEmpty().withMessage('SKU prefix is required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const {
      categoryId, quantity, baseName, skuPrefix,
      purchaseDate, purchaseCost, location, warrantyExpiry, vendor, description
    } = req.body;

    const client = await getClient();
    try {
      await client.query('BEGIN');

      // Find current max sequence for this sku prefix to avoid collisions
      const seqRes = await client.query(
        `SELECT sku FROM assets WHERE sku LIKE $1 ORDER BY sku DESC LIMIT 1`,
        [`${skuPrefix}-%`]
      );
      let startSeq = 1;
      if (seqRes.rows.length > 0) {
        const lastSku = seqRes.rows[0].sku;
        const lastNum = parseInt(lastSku.split('-').pop(), 10);
        if (!isNaN(lastNum)) startSeq = lastNum + 1;
      }

      const created = [];
      for (let i = 0; i < quantity; i++) {
        const seq = String(startSeq + i).padStart(3, '0');
        const sku = `${skuPrefix}-${seq}`;
        const name = `${baseName} #${seq}`;
        const qrCode = `QR_${sku}`;

        const assetRes = await client.query(
          `INSERT INTO assets
             (name, sku, description, category_id, purchase_date, purchase_cost,
              location, warranty_expiry, vendor, qr_code, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'AVAILABLE')
           RETURNING id, name, sku`,
          [name, sku, description || null, categoryId, purchaseDate || null,
           purchaseCost || null, location || null, warrantyExpiry || null,
           vendor || null, qrCode]
        );
        created.push(assetRes.rows[0]);
      }

      await client.query('COMMIT');
      await logActivity(req.user.id, req.user.email, 'ASSETS_BULK_REGISTERED',
        `Bulk registered ${quantity} assets with prefix ${skuPrefix}`, null, req);

      return res.status(201).json({ created: created.length, assets: created });
    } catch (err) {
      await client.query('ROLLBACK');
      if (err.code === '23505') return res.status(409).json({ error: 'SKU collision detected. Try a different prefix or starting sequence.' });
      console.error('[POST /assets/bulk]', err.message);
      return res.status(500).json({ error: 'Failed to bulk register assets.' });
    } finally {
      client.release();
    }
  }
);

// ─── PATCH /api/assets/:id ────────────────────────────────────────
router.patch('/:id', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  const { name, description, location, status, warrantyExpiry, imageUrl, vendor } = req.body;
  try {
    const result = await query(
      `UPDATE assets SET
         name = COALESCE($1, name),
         description = COALESCE($2, description),
         location = COALESCE($3, location),
         status = COALESCE($4, status),
         warranty_expiry = COALESCE($5, warranty_expiry),
         image_url = COALESCE($6, image_url),
         vendor = COALESCE($7, vendor),
         updated_at = NOW()
       WHERE id = $8 AND deleted_at IS NULL
       RETURNING *`,
      [name, description, location, status, warrantyExpiry, imageUrl, vendor, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Asset not found.' });
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update asset.' });
  }
});

// ─── DELETE /api/assets/:id (soft delete) ─────────────────────────
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE assets SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id, name`,
      [req.params.id]
    );
    if (!result.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Asset not found.' });
    }

    await client.query('COMMIT');
    await logActivity(req.user.id, req.user.email, 'ASSET_DELETED',
      `Deleted asset: ${result.rows[0].name}`, result.rows[0].id, req);
    return res.json({ message: 'Asset deleted successfully.' });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to delete asset.' });
  } finally {
    client.release();
  }
});

module.exports = router;
