const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');

async function initDb() {
  try {
    console.log('🔄 Checking database schema...');
    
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
