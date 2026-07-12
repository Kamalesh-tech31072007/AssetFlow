/**
 * AssetFlow — Audit Routes
 */
const express = require('express');
const { query } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET all audit cycles
router.get('/', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  try {
    const result = await query(
      `SELECT ac.*, u.first_name || ' ' || u.last_name AS conducted_by_name
       FROM audit_cycles ac
       LEFT JOIN users u ON u.id = ac.conducted_by
       WHERE ac.deleted_at IS NULL
       ORDER BY ac.created_at DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch audits.' });
  }
});

// POST — create audit cycle
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { name, description, startDate, endDate } = req.body;
  try {
    const result = await query(
      `INSERT INTO audit_cycles (name, description, start_date, end_date, conducted_by)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name, description || null, startDate, endDate, req.user.id]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create audit cycle.' });
  }
});

// PATCH /:id — update status
router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { status, complianceRate, discrepanciesCount } = req.body;
  try {
    const result = await query(
      `UPDATE audit_cycles
       SET status = COALESCE($1, status),
           compliance_rate = COALESCE($2, compliance_rate),
           discrepancies_count = COALESCE($3, discrepancies_count),
           updated_at = NOW()
       WHERE id = $4 AND deleted_at IS NULL RETURNING *`,
      [status, complianceRate, discrepanciesCount, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Audit not found.' });
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update audit.' });
  }
});

// GET /:id/records
router.get('/:id/records', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  try {
    const result = await query(
      `SELECT ar.*, a.name AS asset_name, a.sku
       FROM audit_records ar
       JOIN assets a ON a.id = ar.asset_id
       WHERE ar.cycle_id = $1`,
      [req.params.id]
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch audit records.' });
  }
});

// POST /:id/records — submit audit record
router.post('/:id/records', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  const { assetId, isFound, conditionNotes, discrepancy } = req.body;
  try {
    const result = await query(
      `INSERT INTO audit_records (cycle_id, asset_id, checked_by, is_found, condition_notes, discrepancy)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.params.id, assetId, req.user.id, isFound ?? true, conditionNotes || null, discrepancy || null]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit audit record.' });
  }
});

module.exports = router;
