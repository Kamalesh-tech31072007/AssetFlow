const express = require('express');
const { query, getClient } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const logActivity = async (userId, email, action, details, entityId, entityType, req) => {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details, entity_type, entity_id, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [userId, email, action, details, entityType, entityId, req?.ip]
    );
  } catch (_) {}
};

// ─── ASSET REQUESTS ──────────────────────────────────────────────────

// GET all asset requests
router.get('/assets', authenticate, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'EMPLOYEE') {
      result = await query(
        `SELECT ar.*, a.name AS asset_name, a.sku,
                u.first_name || ' ' || u.last_name AS user_name, u.email AS user_email
         FROM asset_requests ar
         JOIN assets a ON a.id = ar.asset_id
         JOIN users u ON u.id = ar.user_id
         WHERE ar.user_id = $1
         ORDER BY ar.created_at DESC`,
        [req.user.id]
      );
    } else if (req.user.role === 'DEPARTMENT_HEAD') {
      // Show requests from their department
      result = await query(
        `SELECT ar.*, a.name AS asset_name, a.sku,
                u.first_name || ' ' || u.last_name AS user_name, u.email AS user_email
         FROM asset_requests ar
         JOIN assets a ON a.id = ar.asset_id
         JOIN users u ON u.id = ar.user_id
         WHERE u.department_id = (SELECT department_id FROM users WHERE id = $1)
         ORDER BY ar.created_at DESC`,
        [req.user.id]
      );
    } else {
      // ADMIN or ASSET_MANAGER see all
      result = await query(
        `SELECT ar.*, a.name AS asset_name, a.sku,
                u.first_name || ' ' || u.last_name AS user_name, u.email AS user_email
         FROM asset_requests ar
         JOIN assets a ON a.id = ar.asset_id
         JOIN users u ON u.id = ar.user_id
         ORDER BY ar.created_at DESC`
      );
    }
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /requests/assets]', err.message);
    return res.status(500).json({ error: 'Failed to fetch asset requests.' });
  }
});

// POST — Submit asset request (Employee)
router.post('/assets', authenticate, async (req, res) => {
  const { assetId, reason } = req.body;
  if (!assetId) return res.status(400).json({ error: 'Asset ID is required.' });

  try {
    const assetRes = await query('SELECT id, name, status FROM assets WHERE id = $1', [assetId]);
    if (!assetRes.rows.length) return res.status(404).json({ error: 'Asset not found.' });
    if (assetRes.rows[0].status !== 'AVAILABLE') {
      return res.status(400).json({ error: 'Asset is not available for request.' });
    }

    const result = await query(
      `INSERT INTO asset_requests (asset_id, user_id, reason, status)
       VALUES ($1, $2, $3, 'PENDING_DH') RETURNING *`,
      [assetId, req.user.id, reason || null]
    );
    const reqRow = result.rows[0];

    // Notify Department Head of user's department
    const deptHead = await query(
      `SELECT head_user_id FROM departments 
       WHERE id = (SELECT department_id FROM users WHERE id = $1)`,
      [req.user.id]
    );
    if (deptHead.rows.length > 0 && deptHead.rows[0].head_user_id) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
         VALUES ($1, 'New Asset Request', $2, 'ALLOCATION', $3, 'asset_requests')`,
        [
          deptHead.rows[0].head_user_id,
          `${req.user.first_name} has requested allocation of ${assetRes.rows[0].name}.`,
          reqRow.id,
        ]
      );
    }

    await logActivity(req.user.id, req.user.email, 'ASSET_REQUEST_SUBMITTED', `Requested asset: ${assetRes.rows[0].name}`, reqRow.id, 'asset_request', req);
    return res.status(201).json(reqRow);
  } catch (err) {
    console.error('[POST /requests/assets]', err.message);
    return res.status(500).json({ error: 'Failed to submit request.' });
  }
});

// PATCH — DH Approve asset request
router.patch('/assets/:id/dh-approve', authenticate, requireRole('DEPARTMENT_HEAD', 'ADMIN'), async (req, res) => {
  try {
    const checkReq = await query('SELECT ar.*, a.name AS asset_name FROM asset_requests ar JOIN assets a ON a.id = ar.asset_id WHERE ar.id = $1', [req.params.id]);
    if (!checkReq.rows.length) return res.status(404).json({ error: 'Request not found.' });
    if (checkReq.rows[0].status !== 'PENDING_DH') {
      return res.status(400).json({ error: 'Request is not pending Department Head review.' });
    }

    const result = await query(
      `UPDATE asset_requests 
       SET status = 'PENDING_AM', dh_approved_by = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [req.user.id, req.params.id]
    );

    // Notify Asset Managers
    const ams = await query(`SELECT id FROM users WHERE role = 'ASSET_MANAGER' OR role = 'ADMIN'`);
    for (let am of ams.rows) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
         VALUES ($1, 'Asset Request Pending AM Review', $2, 'ALLOCATION', $3, 'asset_requests')`,
        [
          am.id,
          `Asset request for "${checkReq.rows[0].asset_name}" approved by DH, needs final allocation confirmation.`,
          req.params.id,
        ]
      );
    }

    await logActivity(req.user.id, req.user.email, 'ASSET_REQUEST_DH_APPROVED', `Department Head approved request for ${checkReq.rows[0].asset_name}`, req.params.id, 'asset_request', req);
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('[PATCH /requests/assets/:id/dh-approve]', err.message);
    return res.status(500).json({ error: 'Failed to approve request.' });
  }
});

// PATCH — AM Approve asset request (creates allocation and assigns asset)
router.patch('/assets/:id/am-approve', authenticate, requireRole('ASSET_MANAGER', 'ADMIN'), async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const checkReq = await client.query('SELECT ar.*, a.name AS asset_name, a.status AS asset_status FROM asset_requests ar JOIN assets a ON a.id = ar.asset_id WHERE ar.id = $1', [req.params.id]);
    if (!checkReq.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found.' });
    }
    const reqRow = checkReq.rows[0];
    if (reqRow.status !== 'PENDING_AM') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Request is not pending Asset Manager review.' });
    }
    if (reqRow.asset_status !== 'AVAILABLE') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Asset is no longer available.' });
    }

    // 1. Update request status
    await client.query(
      `UPDATE asset_requests 
       SET status = 'APPROVED', am_approved_by = $1, updated_at = NOW()
       WHERE id = $2`,
      [req.user.id, req.params.id]
    );

    // 2. Create allocation
    await client.query(
      `INSERT INTO allocations (asset_id, user_id, allocated_by)
       VALUES ($1, $2, $3)`,
      [reqRow.asset_id, reqRow.user_id, req.user.id]
    );

    // 3. Update asset status
    await client.query(
      `UPDATE assets SET status = 'ALLOCATED', assigned_to = $1, updated_at = NOW() WHERE id = $2`,
      [reqRow.user_id, reqRow.asset_id]
    );

    // 4. Notify user
    await client.query(
      `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
       VALUES ($1, 'Asset Allocation Confirmed', $2, 'ALLOCATION', $3, 'assets')`,
      [reqRow.user_id, `Your request for "${reqRow.asset_name}" has been approved. The item is now allocated to you.`, reqRow.asset_id]
    );

    await client.query('COMMIT');
    await logActivity(req.user.id, req.user.email, 'ASSET_REQUEST_AM_APPROVED', `Asset Manager approved request for ${reqRow.asset_name}`, req.params.id, 'asset_request', req);
    return res.json({ message: 'Request approved and asset allocated successfully.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[PATCH /requests/assets/:id/am-approve]', err.message);
    return res.status(500).json({ error: 'Failed to confirm request.' });
  } finally {
    client.release();
  }
});

// PATCH — Reject asset request
router.patch('/assets/:id/reject', authenticate, async (req, res) => {
  try {
    const checkReq = await query('SELECT ar.*, a.name AS asset_name FROM asset_requests ar JOIN assets a ON a.id = ar.asset_id WHERE ar.id = $1', [req.params.id]);
    if (!checkReq.rows.length) return res.status(404).json({ error: 'Request not found.' });

    const result = await query(
      `UPDATE asset_requests SET status = 'REJECTED', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [req.params.id]
    );

    // Notify employee
    await query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES ($1, 'Asset Request Rejected', $2, 'ALLOCATION')`,
      [
        checkReq.rows[0].user_id,
        `Your request for asset "${checkReq.rows[0].asset_name}" has been declined.`,
      ]
    );

    await logActivity(req.user.id, req.user.email, 'ASSET_REQUEST_REJECTED', `Declined asset request for ${checkReq.rows[0].asset_name}`, req.params.id, 'asset_request', req);
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('[PATCH /requests/assets/:id/reject]', err.message);
    return res.status(500).json({ error: 'Failed to reject request.' });
  }
});

// ─── RETURN REQUESTS ─────────────────────────────────────────────────

// GET all return requests
router.get('/returns', authenticate, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'EMPLOYEE') {
      result = await query(
        `SELECT rr.*, a.name AS asset_name, a.sku
         FROM return_requests rr
         JOIN assets a ON a.id = rr.asset_id
         WHERE rr.user_id = $1
         ORDER BY rr.created_at DESC`,
        [req.user.id]
      );
    } else {
      result = await query(
        `SELECT rr.*, a.name AS asset_name, a.sku,
                u.first_name || ' ' || u.last_name AS user_name, u.email AS user_email
         FROM return_requests rr
         JOIN assets a ON a.id = rr.asset_id
         JOIN users u ON u.id = rr.user_id
         ORDER BY rr.created_at DESC`
      );
    }
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /requests/returns]', err.message);
    return res.status(500).json({ error: 'Failed to fetch return requests.' });
  }
});

// POST — Create return request (Employee)
router.post('/returns', authenticate, async (req, res) => {
  const { allocationId, conditionNotes } = req.body;
  if (!allocationId) return res.status(400).json({ error: 'Allocation ID is required.' });

  try {
    const allocRes = await query(
      `SELECT id, asset_id, user_id FROM allocations 
       WHERE id = $1 AND status = 'ACTIVE' AND user_id = $2`,
      [allocationId, req.user.id]
    );
    if (!allocRes.rows.length) return res.status(404).json({ error: 'Active allocation not found.' });

    const alloc = allocRes.rows[0];

    const result = await query(
      `INSERT INTO return_requests (allocation_id, asset_id, user_id, condition_notes, status)
       VALUES ($1, $2, $3, $4, 'PENDING_AM') RETURNING *`,
      [allocationId, alloc.asset_id, req.user.id, conditionNotes || null]
    );
    const retRow = result.rows[0];

    // Notify Asset Managers
    const ams = await query(`SELECT id FROM users WHERE role = 'ASSET_MANAGER' OR role = 'ADMIN'`);
    for (let am of ams.rows) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
         VALUES ($1, 'Asset Return Awaiting Inspection', $2, 'ALLOCATION', $3, 'return_requests')`,
        [am.id, `User is returning an allocated asset, pending inspection.`, retRow.id]
      );
    }

    await logActivity(req.user.id, req.user.email, 'ASSET_RETURN_REQUESTED', `Requested asset return for allocation ${allocationId}`, retRow.id, 'return_request', req);
    return res.status(201).json(retRow);
  } catch (err) {
    console.error('[POST /requests/returns]', err.message);
    return res.status(500).json({ error: 'Failed to submit return request.' });
  }
});

// PATCH — Approve return (Asset Manager inspects and returns asset to inventory)
router.patch('/returns/:id/approve', authenticate, requireRole('ASSET_MANAGER', 'ADMIN'), async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const retRes = await client.query('SELECT * FROM return_requests WHERE id = $1', [req.params.id]);
    if (!retRes.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Return request not found.' });
    }
    const retRow = retRes.rows[0];
    if (retRow.status !== 'PENDING_AM') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Return request is already reviewed.' });
    }

    // 1. Update return request status
    await client.query(
      `UPDATE return_requests SET status = 'APPROVED', updated_at = NOW() WHERE id = $1`,
      [req.params.id]
    );

    // 2. Close allocation
    await client.query(
      `UPDATE allocations SET status = 'RETURNED', return_date = CURRENT_DATE, updated_at = NOW()
       WHERE id = $1`,
      [retRow.allocation_id]
    );

    // 3. Make asset available
    await client.query(
      `UPDATE assets SET status = 'AVAILABLE', assigned_to = NULL, updated_at = NOW()
       WHERE id = $1`,
      [retRow.asset_id]
    );

    // 4. Notify employee
    await client.query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES ($1, 'Asset Return Approved', 'Your asset return request has been inspected and approved. The item is returned to inventory.', 'ALLOCATION')`,
      [retRow.user_id]
    );

    await client.query('COMMIT');
    await logActivity(req.user.id, req.user.email, 'ASSET_RETURN_APPROVED', `Approved return for asset ${retRow.asset_id}`, req.params.id, 'return_request', req);
    return res.json({ message: 'Return approved and asset returned to stock successfully.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[PATCH /requests/returns/:id/approve]', err.message);
    return res.status(500).json({ error: 'Failed to approve return.' });
  } finally {
    client.release();
  }
});

// PATCH — Reject return request
router.patch('/returns/:id/reject', authenticate, requireRole('ASSET_MANAGER', 'ADMIN'), async (req, res) => {
  try {
    const checkRet = await query('SELECT * FROM return_requests WHERE id = $1', [req.params.id]);
    if (!checkRet.rows.length) return res.status(404).json({ error: 'Return request not found.' });

    const result = await query(
      `UPDATE return_requests SET status = 'REJECTED', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [req.params.id]
    );

    // Notify employee
    await query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES ($1, 'Asset Return Request Rejected', 'Your asset return check-in request has been declined. Please contact the Asset Manager.', 'ALLOCATION')`,
      [checkRet.rows[0].user_id]
    );

    await logActivity(req.user.id, req.user.email, 'ASSET_RETURN_REJECTED', `Declined return check-in request for asset ${checkRet.rows[0].asset_id}`, req.params.id, 'return_request', req);
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('[PATCH /requests/returns/:id/reject]', err.message);
    return res.status(500).json({ error: 'Failed to reject return.' });
  }
});

module.exports = router;
