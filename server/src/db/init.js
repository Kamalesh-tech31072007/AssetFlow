const fs = require("fs");
const path = require("path");
const { pool } = require("./pool");

async function initDb() {
  try {
    console.log("🔄 Checking database schema...");

    // Check whether the base schema already exists
    const checkTable = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'users'
      );
    `);

    // If not, create the base schema first
    if (!checkTable.rows[0].exists) {
      console.log("🔄 Initializing database schema...");

      const schemaPath = path.join(__dirname, "schema.sql");
      const sql = fs.readFileSync(schemaPath, "utf8");

      await pool.query(sql);

      console.log("✅ Base schema created successfully.");
    } else {
      console.log("✅ Base schema already exists.");
    }

    // -------------------------------------------------------
    // Additional workflow tables
    // -------------------------------------------------------

    await pool.query(`
      CREATE TABLE IF NOT EXISTS asset_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(50) NOT NULL DEFAULT 'PENDING_DH',
        reason TEXT,
        dh_approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
        am_approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS return_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        allocation_id UUID NOT NULL REFERENCES allocations(id) ON DELETE CASCADE,
        asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(50) NOT NULL DEFAULT 'PENDING_AM',
        condition_notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      ALTER TABLE transfer_requests
      ADD COLUMN IF NOT EXISTS dh_approved BOOLEAN DEFAULT FALSE;
    `);

    await pool.query(`
      ALTER TABLE transfer_requests
      ADD COLUMN IF NOT EXISTS am_approved BOOLEAN DEFAULT FALSE;
    `);

    // Add email/phone columns to departments
    await pool.query(`
      ALTER TABLE departments
      ADD COLUMN IF NOT EXISTS email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
    `);

    // Add sku_prefix and total_units to asset_categories
    await pool.query(`
      ALTER TABLE asset_categories
      ADD COLUMN IF NOT EXISTS sku_prefix VARCHAR(50),
      ADD COLUMN IF NOT EXISTS total_units INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS allocated_units INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS available_units INT DEFAULT 0;
    `);

    await pool.query(`
      UPDATE asset_categories ac
      SET allocated_units = COALESCE(alloc.units, 0),
          available_units = GREATEST(COALESCE(ac.total_units, 0) - COALESCE(alloc.units, 0), 0)
      FROM (
        SELECT category_id, SUM(allocated_units)::INT AS units
        FROM department_assets
        GROUP BY category_id
      ) alloc
      WHERE alloc.category_id = ac.id;
    `).catch(() => {});

    await pool.query(`
      UPDATE asset_categories
      SET allocated_units = COALESCE(allocated_units, 0),
          available_units = GREATEST(COALESCE(total_units, 0) - COALESCE(allocated_units, 0), 0)
      WHERE available_units IS NULL OR available_units = 0;
    `);

    // Add vendor/warranty to assets
    await pool.query(`
      ALTER TABLE assets
      ADD COLUMN IF NOT EXISTS vendor VARCHAR(255),
      ADD COLUMN IF NOT EXISTS warranty VARCHAR(255);
    `);

    // Create department_assets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS department_assets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
        category_id UUID NOT NULL REFERENCES asset_categories(id) ON DELETE CASCADE,
        allocated_units INT NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (department_id, category_id)
      );
    `);

    console.log("✅ Database initialization completed successfully.");
  } catch (err) {
    console.error("❌ Database initialization failed:", err);
    throw err;
  }
}

module.exports = { initDb };

if (require.main === module) {
  initDb()
    .then(() => {
      console.log("🎉 Database ready.");
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
