/**
 * AssetFlow — Authentication Middleware
 * JWT verification and role-based access control.
 */

const jwt = require('jsonwebtoken');
const { query } = require('../db/pool');

/**
 * Verifies the JWT Bearer token attached to the request.
 * On success, attaches req.user = { id, email, role, firstName, lastName }
 */
const authenticate = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user record to verify they're still active
    const result = await query(
      `SELECT id, first_name, last_name, email, role, status
       FROM users
       WHERE id = $1 AND deleted_at IS NULL`,
      [decoded.id]
    );

    if (!result.rows.length) {
      return res.status(401).json({ error: 'User account not found or deleted.' });
    }

    const user = result.rows[0];

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Account is inactive or suspended.' });
    }

    req.user = {
      id:        user.id,
      firstName: user.first_name,
      lastName:  user.last_name,
      email:     user.email,
      role:      user.role,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
};

/**
 * Role-based access control middleware factory.
 * Usage: requireRole('ADMIN', 'ASSET_MANAGER')
 *
 * @param {...string} roles - Allowed roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}.`,
      });
    }
    next();
  };
};

module.exports = { authenticate, requireRole };
