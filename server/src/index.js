/**
 * AssetFlow Enterprise ERP — Express Server
 * ─────────────────────────────────────────────────────────────────
 * Entry point: starts Express, connects to PostgreSQL, seeds admin.
 *
 * Local development:
 *   npm run dev      (with nodemon, auto-reloads)
 *   npm start        (production)
 *
 * Port: process.env.PORT || 5000
 * ─────────────────────────────────────────────────────────────────
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const { pool }      = require('./db/pool');
const { seedAdmin } = require('./db/seed');
const { initDb }    = require('./db/init');

// Route modules
const authRoutes         = require('./routes/auth');
const userRoutes         = require('./routes/users');
const assetRoutes        = require('./routes/assets');
const allocationRoutes   = require('./routes/allocations');
const bookingRoutes      = require('./routes/bookings');
const maintenanceRoutes  = require('./routes/maintenance');
const auditRoutes        = require('./routes/audit');
const notificationRoutes = require('./routes/notifications');
const activityRoutes     = require('./routes/activity');
const departmentRoutes   = require('./routes/departments');
const categoryRoutes     = require('./routes/categories');
const requestRoutes      = require('./routes/requests');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────

app.use(cors({
  origin: [
    'http://localhost:5173',  // Vite dev server
    'http://localhost:4173',  // Vite preview
    'http://127.0.0.1:5173',
  ],
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev-friendly)
app.use((req, _res, next) => {
  const ts = new Date().toISOString().replace('T', ' ').substring(0, 19);
  console.log(`[${ts}] ${req.method} ${req.path}`);
  next();
});

// ─── API Routes ───────────────────────────────────────────────────

app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/assets',        assetRoutes);
app.use('/api/allocations',   allocationRoutes);
app.use('/api/bookings',      bookingRoutes);
app.use('/api/maintenance',   maintenanceRoutes);
app.use('/api/audit',         auditRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activity-logs', activityRoutes);
app.use('/api/departments',   departmentRoutes);
app.use('/api/categories',    categoryRoutes);
app.use('/api/requests',      requestRoutes);

// ─── Health Check ─────────────────────────────────────────────────

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    return res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

// ─── 404 Handler ──────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.stack || err.message);
  res.status(500).json({ error: 'Internal server error.' });
});

// ─── Startup ──────────────────────────────────────────────────────

async function startServer() {
  // 1. Verify database connection
  try {
    await pool.query('SELECT 1');
    console.log('✅ PostgreSQL connected successfully.');
  } catch (err) {
    console.error('❌ Cannot connect to PostgreSQL:', err.message);
    console.error('   Make sure PostgreSQL is running and your .env DB_* variables are correct.');
    process.exit(1);
  }

  // 2. Initialize schema if needed
  try {
    await initDb();
  } catch (err) {
    console.warn('[Startup] Schema initialization failed (non-fatal):', err.message);
  }

  // 3. Seed the default admin account (idempotent — safe to run every time)
  try {
    await seedAdmin();
  } catch (err) {
    console.warn('[Startup] Admin seed failed (non-fatal):', err.message);
  }

  // 3. Start listening
  app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║          AssetFlow ERP Backend               ║');
    console.log(`║  🚀 Server running on  http://localhost:${PORT}  ║`);
    console.log('║  📋 Health check: /api/health               ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
  });
}

startServer();
