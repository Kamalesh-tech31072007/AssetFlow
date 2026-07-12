/**
 * AssetFlow — Activity Log Routes
 */
const express = require('express');
const { query } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET activity logs — ADMIN only
router.get('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const limit  = parseInt(req.query.limit  || '100');
    const offset = parseInt(req.query.offset || '0');

    const result = await query(
      `SELECT al.*, u.first_name || ' ' || u.last_name AS user_display_name
       FROM activity_logs al
       LEFT JOIN users u ON u.id = al.user_id
       ORDER BY al.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch activity logs.' });
  }
});

module.exports = router;
