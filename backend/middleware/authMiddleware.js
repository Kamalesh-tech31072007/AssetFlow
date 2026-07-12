const jwt = require('jsonwebtoken');
const { getUserById } = require('../services/mockStore');
const { errorResponse } = require('../utils/responses');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return errorResponse(res, 'Authentication token is required', [], 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = getUserById(decoded.id);

    if (!user) {
      return errorResponse(res, 'User not found', [], 401);
    }

    req.user = user;
    next();
  } catch (error) {
    return errorResponse(res, 'Invalid or expired token', [], 401);
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 'Authentication required', [], 401);
  }

  if (!roles.includes(req.user.role)) {
    return errorResponse(res, 'Access denied', [], 403);
  }

  next();
};

module.exports = { authenticate, authorizeRoles };
