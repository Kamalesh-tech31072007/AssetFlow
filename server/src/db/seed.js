/**
 * AssetFlow — Database Seeder
 * ─────────────────────────────────────────────────────────────────
 * Automatically creates the default administrator account on first
 * application startup if the email does not already exist.
 *
 * Reads credentials from environment variables:
 *   ADMIN_EMAIL       — email address of the seeded admin
 *   ADMIN_PASSWORD    — plain-text password (bcrypt-hashed before storing)
 *
 * Run standalone: node src/db/seed.js
 * ─────────────────────────────────────────────────────────────────
 */

const bcrypt = require('bcryptjs');
const { query } = require('./pool');
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });

const ADMIN_FIRST_NAME = 'Abinav';
const ADMIN_LAST_NAME  = 'M';

async function seedCategories() {
  try {
    const existing = await query('SELECT id FROM asset_categories');
    if (existing.rows.length > 0) {
      console.log(`[Seed] Asset categories already exist — skipping category seed.`);
      return;
    }

    const defaultCats = [
      { name: 'Laptops', description: 'Portable workstations and computing devices' },
      { name: 'Tablets', description: 'Touchscreen devices and pads' },
      { name: 'Displays', description: 'Monitors, screens, and projectors' },
      { name: 'Furniture', description: 'Desks, chairs, and physical office structures' },
      { name: 'AV', description: 'Audio-visual hardware, speakers, and microphone equipment' }
    ];

    for (const cat of defaultCats) {
      await query(
        `INSERT INTO asset_categories (name, description)
         VALUES ($1, $2)`,
        [cat.name, cat.description]
      );
    }
    console.log(`[Seed] ✅ Default asset categories seeded successfully.`);
  } catch (err) {
    console.error('[Seed] ❌ Failed to seed default asset categories:', err.message);
  }
}

async function seedAdmin() {
  const adminEmail    = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  // Seed default categories
  await seedCategories();

  if (!adminEmail || !adminPassword) {
    console.warn(
      '[Seed] ADMIN_EMAIL or ADMIN_PASSWORD not set in .env — skipping admin seed.'
    );
    return;
  }

  try {
    // Check if admin already exists
    const existing = await query(
      'SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL',
      [adminEmail.toLowerCase()]
    );

    if (existing.rows.length > 0) {
      console.log(`[Seed] Admin account already exists for ${adminEmail} — no action taken.`);
      return;
    }

    // Hash the password before storing
    const saltRounds  = 12;
    const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

    // Insert the admin user
    const result = await query(
      `INSERT INTO users
         (first_name, last_name, email, password_hash, role, status, otp_verified)
       VALUES
         ($1, $2, $3, $4, 'ADMIN', 'ACTIVE', TRUE)
       RETURNING id, email, role`,
      [ADMIN_FIRST_NAME, ADMIN_LAST_NAME, adminEmail.toLowerCase(), passwordHash]
    );

    const admin = result.rows[0];
    console.log(`[Seed] ✅ Admin account seeded successfully.`);
    console.log(`       ID:    ${admin.id}`);
    console.log(`       Email: ${admin.email}`);
    console.log(`       Role:  ${admin.role}`);

    // Log the seed action
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details)
       VALUES ($1, $2, 'SYSTEM_SEED', 'Default administrator account created during startup.')`,
      [admin.id, admin.email]
    );

  } catch (err) {
    console.error('[Seed] ❌ Failed to seed admin account:', err.message);
    throw err;
  }
}

module.exports = { seedAdmin };

// Allow running directly
if (require.main === module) {
  seedAdmin()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
