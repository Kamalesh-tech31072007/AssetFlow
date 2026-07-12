/**
 * AssetFlow — Maintenance Request Routes
 */
const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET all maintenance tickets
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT mr.*, a.name AS asset_name, a.sku,
              u.first_name || ' ' || u.last_name AS reported_by_name
       FROM maintenance_requests mr
       JOIN assets a ON a.id = mr.asset_id
       LEFT JOIN users u ON u.id = mr.reported_by
       WHERE mr.deleted_at IS NULL
       ORDER BY mr.created_at DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch maintenance tickets.' });
  }
});

// POST — create ticket
router.post(
  '/',
  authenticate,
  [
    body('assetId').notEmpty(),
    body('issue').trim().notEmpty(),
    body('priority').isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { assetId, issue, priority } = req.body;

    try {
      const result = await query(
        `INSERT INTO maintenance_requests (asset_id, reported_by, issue, priority)
         VALUES ($1,$2,$3,$4) RETURNING *`,
        [assetId, req.user.id, issue, priority]
      );

      // Update asset status to UNDER_MAINTENANCE
      await query(
        `UPDATE assets SET status = 'UNDER_MAINTENANCE', updated_at = NOW() WHERE id = $1`,
        [assetId]
      );

      return res.status(201).json(result.rows[0]);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create ticket.' });
    }
  }
);

// PATCH /:id/status
router.patch('/:id/status', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  const { status, resolutionNotes } = req.body;
  const validStatuses = ['PENDING', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  try {
    const resolvedDate = status === 'RESOLVED' ? 'CURRENT_DATE' : 'NULL';
    const result = await query(
      `UPDATE maintenance_requests
       SET status = $1, resolution_notes = COALESCE($2, resolution_notes),
           resolved_date = ${resolvedDate === 'NULL' ? 'NULL' : 'CURRENT_DATE'},
           updated_at = NOW()
       WHERE id = $3 AND deleted_at IS NULL RETURNING *`,
      [status, resolutionNotes || null, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Ticket not found.' });

    // If resolved, set asset back to AVAILABLE
    if (status === 'RESOLVED') {
      await query(
        `UPDATE assets SET status = 'AVAILABLE', updated_at = NOW() WHERE id = $1`,
        [result.rows[0].asset_id]
      );
    }

    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update ticket.' });
  }
});

module.exports = router;
