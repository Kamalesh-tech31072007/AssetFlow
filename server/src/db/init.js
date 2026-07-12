const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');

async function initDb() {
  try {
    console.log('🔄 Checking database schema...');

    // Apply schema migrations for workflows
    await pool.query(`
      CREATE TABLE IF NOT EXISTS asset_requests (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
        user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status          VARCHAR(50) NOT NULL DEFAULT 'PENDING_DH',
        reason          TEXT,
        dh_approved_by  UUID REFERENCES users(id) ON DELETE SET NULL,
        am_approved_by  UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS return_requests (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        allocation_id   UUID NOT NULL REFERENCES allocations(id) ON DELETE CASCADE,
        asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
        user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status          VARCHAR(50) NOT NULL DEFAULT 'PENDING_AM',
        condition_notes TEXT,
        created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      ALTER TABLE transfer_requests ADD COLUMN IF NOT EXISTS dh_approved BOOLEAN DEFAULT FALSE;
    `);

    await pool.query(`
      ALTER TABLE transfer_requests ADD COLUMN IF NOT EXISTS am_approved BOOLEAN DEFAULT FALSE;
    `);
    
    // Check if users table already exists to avoid recreating it
    const checkTable = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);
    
    if (checkTable.rows[0].exists) {
      console.log('✅ Database schema already initialized.');
      return;
    }

    console.log('🔄 Initializing database schema (creating tables)...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute the SQL file containing all table creations and types
    await pool.query(sql);
    console.log('✅ Database schema initialized successfully.');
  } catch (err) {
    // If it's a minor error like type already exists, don't crash
    if (err.message.includes('already exists')) {
      console.log('ℹ️ Database types/tables already exist, skipping schema initialization.');
    } else {
      console.error('❌ Failed to initialize database schema:', err.message);
      throw err;
    }
  }
}

module.exports = { initDb };

if (require.main === module) {
  initDb()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
