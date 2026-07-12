const { Pool } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'assetflow',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
  max: 20,                   // max pool connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool error:', err.message);
});

/**
 * Execute a parameterized query and return the result rows.
 * @param {string} text - SQL query
 * @param {any[]} [params] - Query parameters
 */
const query = (text, params) => pool.query(text, params);

/**
 * Get a pooled client for transactions.
 */
const getClient = () => pool.connect();

module.exports = { pool, query, getClient };
