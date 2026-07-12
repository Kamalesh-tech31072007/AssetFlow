/**
 * AssetFlow — Allocation & Transfer Routes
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
       VALUES ($1,$2,$3,$4,'allocation',$5,$6)`,
      [userId, email, action, details, entityId, req?.ip]
    );
  } catch (_) {}
};

// ─── GET /api/allocations ─────────────────────────────────────────
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT al.*, a.name AS asset_name, a.sku,
              u.first_name || ' ' || u.last_name AS user_name, u.email AS user_email
       FROM allocations al
       JOIN assets a ON a.id = al.asset_id
       JOIN users u ON u.id = al.user_id
       ORDER BY al.created_at DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch allocations.' });
  }
});

// ─── POST /api/allocations — Allocate asset to user ──────────────
router.post(
  '/',
  authenticate,
  requireRole('ADMIN', 'ASSET_MANAGER'),
  [
    body('assetId').notEmpty(),
    body('userId').notEmpty(),
    body('dueDate').optional().isISO8601(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { assetId, userId, dueDate, notes } = req.body;
    const client = await getClient();

    try {
      await client.query('BEGIN');

      // Check asset is available
      const assetRes = await client.query(
        `SELECT id, name, status FROM assets WHERE id = $1 AND deleted_at IS NULL`,
        [assetId]
      );
      if (!assetRes.rows.length) throw new Error('Asset not found.');
      if (assetRes.rows[0].status !== 'AVAILABLE') {
        throw new Error(`Asset is currently ${assetRes.rows[0].status}. Cannot allocate.`);
      }

      // Create allocation record
      const allocRes = await client.query(
        `INSERT INTO allocations (asset_id, user_id, allocated_by, due_date, notes)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [assetId, userId, req.user.id, dueDate || null, notes || null]
      );

      // Update asset status and assigned_to
      await client.query(
        `UPDATE assets SET status = 'ALLOCATED', assigned_to = $1, updated_at = NOW() WHERE id = $2`,
        [userId, assetId]
      );

      // Notify the user
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
         VALUES ($1, 'Asset Allocated to You', $2, 'ALLOCATION', $3, 'assets')`,
        [userId, `${assetRes.rows[0].name} has been allocated to you.`, assetId]
      );

      await client.query('COMMIT');
      await logActivity(req.user.id, req.user.email, 'ASSET_ALLOCATED',
        `Allocated ${assetRes.rows[0].name} to user ${userId}`, allocRes.rows[0].id, req);

      return res.status(201).json(allocRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('[POST /allocations]', err.message);
      return res.status(400).json({ error: err.message });
    } finally {
      client.release();
    }
  }
);

// ─── POST /api/allocations/return/:allocationId ──────────────────
router.post('/return/:id', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const allocRes = await client.query(
      `UPDATE allocations SET status = 'RETURNED', return_date = CURRENT_DATE, updated_at = NOW()
       WHERE id = $1 AND status = 'ACTIVE' RETURNING *`,
      [req.params.id]
    );
    if (!allocRes.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Active allocation not found.' });
    }

    const alloc = allocRes.rows[0];
    await client.query(
      `UPDATE assets SET status = 'AVAILABLE', assigned_to = NULL, updated_at = NOW() WHERE id = $1`,
      [alloc.asset_id]
    );

    await client.query('COMMIT');
    return res.json({ message: 'Asset returned successfully.', allocation: alloc });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to process return.' });
  } finally {
    client.release();
  }
});

// ─── GET /api/allocations/transfers ──────────────────────────────
router.get('/transfers', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT tr.*, a.name AS asset_name, a.sku,
              fu.first_name || ' ' || fu.last_name AS from_user_name,
              tu.first_name || ' ' || tu.last_name AS to_user_name
       FROM transfer_requests tr
       JOIN assets a ON a.id = tr.asset_id
       JOIN users fu ON fu.id = tr.from_user_id
       JOIN users tu ON tu.id = tr.to_user_id
       ORDER BY tr.created_at DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch transfers.' });
  }
});

// ─── POST /api/allocations/transfers — Request transfer ──────────
router.post('/transfers', authenticate, async (req, res) => {
  const { assetId, toUserId, reason } = req.body;
  try {
    const assetRes = await query('SELECT id, name, assigned_to FROM assets WHERE id = $1', [assetId]);
    if (!assetRes.rows.length) return res.status(404).json({ error: 'Asset not found.' });

    const result = await query(
      `INSERT INTO transfer_requests (asset_id, from_user_id, to_user_id, requested_by, reason)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [assetId, assetRes.rows[0].assigned_to, toUserId, req.user.id, reason || null]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create transfer request.' });
  }
});

// ─── PATCH /api/allocations/transfers/:id — Approve/Reject ───────
router.patch('/transfers/:id', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  const { status } = req.body; // 'APPROVED' | 'REJECTED'
  if (!['APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const trRes = await client.query(
      `UPDATE transfer_requests SET status = $1, approved_by = $2, reviewed_at = NOW()
       WHERE id = $3 AND status = 'PENDING' RETURNING *`,
      [status, req.user.id, req.params.id]
    );
    if (!trRes.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Pending transfer not found.' });
    }

    const tr = trRes.rows[0];

    if (status === 'APPROVED') {
      // Mark old allocation returned, create new one, update asset
      await client.query(
        `UPDATE allocations SET status = 'RETURNED', return_date = CURRENT_DATE
         WHERE asset_id = $1 AND user_id = $2 AND status = 'ACTIVE'`,
        [tr.asset_id, tr.from_user_id]
      );
      await client.query(
        `INSERT INTO allocations (asset_id, user_id, allocated_by)
         VALUES ($1, $2, $3)`,
        [tr.asset_id, tr.to_user_id, req.user.id]
      );
      await client.query(
        `UPDATE assets SET assigned_to = $1 WHERE id = $2`,
        [tr.to_user_id, tr.asset_id]
      );
    }

    await client.query('COMMIT');
    return res.json({ message: `Transfer ${status.toLowerCase()} successfully.`, transfer: tr });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Failed to process transfer.' });
  } finally {
    client.release();
  }
});

module.exports = router;
