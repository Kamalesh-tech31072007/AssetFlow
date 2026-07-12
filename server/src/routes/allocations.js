/**
 * AssetFlow ERP - Department Category Allocation Routes
 * GET    /api/allocations
 * POST   /api/allocations
 * POST   /api/allocations/return/:id
 * GET    /api/allocations/summary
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
      [userId, email, action, details, entityId || null, req?.ip || null]
    );
  } catch (_) {}
};

const recalculateCategoryUnits = async (client, categoryId) => {
  const result = await client.query(
    `UPDATE asset_categories ac
     SET allocated_units = COALESCE(alloc.units, 0),
         available_units = GREATEST(COALESCE(ac.total_units, 0) - COALESCE(alloc.units, 0), 0),
         updated_at = NOW()
     FROM (
       SELECT $1::uuid AS category_id,
              COALESCE(SUM(allocated_units), 0)::INT AS units
       FROM department_assets
       WHERE category_id = $1
     ) alloc
     WHERE ac.id = alloc.category_id
     RETURNING ac.*`,
    [categoryId]
  );

  return result.rows[0];
};

// GET /api/allocations/summary
router.get('/summary', authenticate, async (_req, res) => {
  try {
    const [totals, deptDist, catDist, monthlyTrend, deptCategory] = await Promise.all([
      query(
        `SELECT
           (SELECT COUNT(*) FROM departments WHERE deleted_at IS NULL) AS total_departments,
           (SELECT COUNT(*) FROM asset_categories WHERE deleted_at IS NULL) AS total_categories,
           (SELECT COUNT(*) FROM assets WHERE deleted_at IS NULL) AS total_assets,
           COALESCE(SUM(allocated_units), 0)::INT AS allocated_units,
           COALESCE(SUM(available_units), 0)::INT AS available_units
         FROM asset_categories
         WHERE deleted_at IS NULL`
      ),
      query(
        `SELECT d.name AS department_name,
                COALESCE(SUM(da.allocated_units), 0)::INT AS allocated_units,
                COALESCE(SUM(da.allocated_units), 0)::INT AS asset_count
         FROM departments d
         LEFT JOIN department_assets da ON da.department_id = d.id
         WHERE d.deleted_at IS NULL
         GROUP BY d.id, d.name
         ORDER BY allocated_units DESC, d.name ASC`
      ),
      query(
        `SELECT ac.name AS category_name,
                COALESCE(ac.total_units, 0)::INT AS total_units,
                COALESCE(ac.allocated_units, 0)::INT AS allocated_units,
                COALESCE(ac.available_units, 0)::INT AS available_units
         FROM asset_categories ac
         WHERE ac.deleted_at IS NULL
         ORDER BY allocated_units DESC, ac.name ASC`
      ),
      query(
        `SELECT TO_CHAR(date_trunc('month', updated_at), 'Mon') AS month,
                EXTRACT(MONTH FROM date_trunc('month', updated_at))::INT AS month_number,
                COALESCE(SUM(allocated_units), 0)::INT AS allocated_units
         FROM department_assets
         WHERE allocated_units > 0
           AND EXTRACT(YEAR FROM updated_at) = EXTRACT(YEAR FROM CURRENT_DATE)
         GROUP BY date_trunc('month', updated_at)
         ORDER BY date_trunc('month', updated_at)`
      ),
      query(
        `SELECT d.name AS department_name,
                ac.name AS category_name,
                da.allocated_units::INT AS allocated_units
         FROM department_assets da
         JOIN departments d ON d.id = da.department_id
         JOIN asset_categories ac ON ac.id = da.category_id
         WHERE d.deleted_at IS NULL
           AND ac.deleted_at IS NULL
           AND da.allocated_units > 0
         ORDER BY d.name ASC, ac.name ASC`
      ),
    ]);

    const row = totals.rows[0] || {};
    const totalAssets = Number(row.total_assets || 0);
    const allocatedUnits = Number(row.allocated_units || 0);
    const availableUnits = Number(row.available_units || 0);
    const utilizationPercent = totalAssets > 0 ? Number(((allocatedUnits / totalAssets) * 100).toFixed(1)) : 0;

    return res.json({
      totalDepartments: Number(row.total_departments || 0),
      totalCategories: Number(row.total_categories || 0),
      totalAssets,
      allocatedUnits,
      availableUnits,
      utilizationPercent,
      allocatedAssets: allocatedUnits,
      availableAssets: availableUnits,
      activeDepartments: deptDist.rows.filter((d) => Number(d.allocated_units) > 0).length,
      departmentDistribution: deptDist.rows,
      categoryDistribution: catDist.rows,
      monthlyAllocationTrend: monthlyTrend.rows,
      departmentCategoryAllocation: deptCategory.rows,
    });
  } catch (err) {
    console.error('[GET /allocations/summary]', err.message);
    return res.status(500).json({ error: 'Failed to fetch summary.' });
  }
});

// GET /api/allocations
router.get('/', authenticate, async (_req, res) => {
  try {
    const result = await query(
      `SELECT da.id,
              da.department_id,
              d.name AS department_name,
              da.category_id,
              ac.name AS category_name,
              ac.sku_prefix,
              ac.total_units::INT AS total_units,
              ac.allocated_units::INT AS category_allocated_units,
              ac.available_units::INT AS category_available_units,
              da.allocated_units::INT AS allocated_units,
              da.created_at,
              da.updated_at
       FROM department_assets da
       JOIN departments d ON d.id = da.department_id
       JOIN asset_categories ac ON ac.id = da.category_id
       WHERE d.deleted_at IS NULL
         AND ac.deleted_at IS NULL
         AND da.allocated_units > 0
       ORDER BY ac.name ASC, d.name ASC`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('[GET /allocations]', err.message);
    return res.status(500).json({ error: 'Failed to fetch allocations.' });
  }
});

// POST /api/allocations
router.post(
  '/',
  authenticate,
  requireRole('ADMIN', 'ASSET_MANAGER'),
  [
    body('categoryId').notEmpty().withMessage('Category ID is required.'),
    body('allocations').isArray().withMessage('Department allocations are required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { categoryId, allocations } = req.body;
    const client = await getClient();

    try {
      const normalized = new Map();
      for (const item of allocations) {
        const departmentId = item.departmentId || item.department_id;
        const units = Number(item.allocatedUnits ?? item.allocated_units ?? 0);
        if (!departmentId) throw new Error('Every allocation must include a department.');
        if (!Number.isInteger(units) || units < 0) throw new Error('Allocated units must be whole numbers greater than or equal to 0.');
        normalized.set(departmentId, units);
      }

      await client.query('BEGIN');

      const categoryRes = await client.query(
        `SELECT id, name, total_units::INT AS total_units
         FROM asset_categories
         WHERE id = $1 AND deleted_at IS NULL
         FOR UPDATE`,
        [categoryId]
      );
      if (!categoryRes.rows.length) throw new Error('Asset category not found.');

      const deptRes = await client.query(
        `SELECT id, name FROM departments WHERE deleted_at IS NULL`
      );
      const validDeptIds = new Set(deptRes.rows.map((dept) => dept.id));

      for (const departmentId of normalized.keys()) {
        if (!validDeptIds.has(departmentId)) throw new Error('One or more departments were not found.');
      }

      const requestedTotal = Array.from(normalized.values()).reduce((sum, units) => sum + units, 0);
      const totalUnits = Number(categoryRes.rows[0].total_units || 0);
      if (requestedTotal > totalUnits) {
        throw new Error(`Allocated units (${requestedTotal}) cannot exceed total units (${totalUnits}).`);
      }

      for (const dept of deptRes.rows) {
        const units = normalized.get(dept.id) || 0;
        await client.query(
          `INSERT INTO department_assets (department_id, category_id, allocated_units)
           VALUES ($1, $2, $3)
           ON CONFLICT (department_id, category_id)
           DO UPDATE SET allocated_units = EXCLUDED.allocated_units,
                         updated_at = NOW()`,
          [dept.id, categoryId, units]
        );
      }

      const category = await recalculateCategoryUnits(client, categoryId);

      await client.query('COMMIT');
      await logActivity(
        req.user.id,
        req.user.email,
        'DEPARTMENT_ASSETS_ALLOCATED',
        `Allocated ${requestedTotal} ${categoryRes.rows[0].name} units across departments`,
        categoryId,
        req
      );

      return res.status(201).json({ category, allocatedUnits: requestedTotal });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('[POST /allocations]', err.message);
      return res.status(400).json({ error: err.message });
    } finally {
      client.release();
    }
  }
);

// POST /api/allocations/return/:id
router.post('/return/:id', authenticate, requireRole('ADMIN', 'ASSET_MANAGER'), async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const allocRes = await client.query(
      `UPDATE department_assets
       SET allocated_units = 0, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [req.params.id]
    );
    if (!allocRes.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Allocation not found.' });
    }

    const category = await recalculateCategoryUnits(client, allocRes.rows[0].category_id);
    await client.query('COMMIT');

    await logActivity(req.user.id, req.user.email, 'DEPARTMENT_ASSETS_RETURNED', 'Cleared department allocation units', allocRes.rows[0].id, req);
    return res.json({ message: 'Allocation cleared successfully.', category });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[POST /allocations/return/:id]', err.message);
    return res.status(500).json({ error: 'Failed to process return.' });
  } finally {
    client.release();
  }
});

module.exports = router;
